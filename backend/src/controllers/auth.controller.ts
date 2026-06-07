import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db';
import { createError } from '../middleware/errorHandler';
import { Account, AccountRole, ApiResponse, AuthProvider } from '../types';

interface AccountRow extends Account {
  password_hash: string | null;
}

const VALID_ROLES: AccountRole[] = ['customer', 'admin'];

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function publicAccount(row: AccountRow): Account {
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatar: row.avatar,
    provider: row.provider,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function readRole(req: Request): AccountRole {
  const role = (req.query.role || req.body?.role || 'customer') as AccountRole;
  if (!VALID_ROLES.includes(role)) {
    throw createError('role must be customer or admin', 400);
  }
  return role;
}

async function issueSession(account: AccountRow): Promise<{ token: string; account: Account }> {
  const db = getDb();
  const token = createToken();
  await db.prepare('INSERT INTO auth_sessions (token, account_id, role, created_at) VALUES (?, ?, ?, ?)')
    .run(token, account.id, account.role, new Date().toISOString());
  return { token, account: publicAccount(account) };
}

async function findAccountByEmail(email: string, role: AccountRole): Promise<AccountRow | undefined> {
  return getDb()
    .prepare('SELECT * FROM accounts WHERE email = ? AND role = ?')
    .get<AccountRow>(email, role);
}

export async function signUp(
  req: Request,
  res: Response<ApiResponse<{ token: string; account: Account }>>,
  next: NextFunction
): Promise<void> {
  try {
    const role = readRole(req);
    const { name, email, phone, password } = req.body as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
    };

    if (!name || !email || !password) {
      return next(createError('Name, email, and password are required', 400));
    }
    if (password.length < 6) {
      return next(createError('Password must be at least 6 characters', 400));
    }

    const cleanEmail = normalizeEmail(email);
    if (await findAccountByEmail(cleanEmail, role)) {
      return next(createError('An account already exists for this email', 409));
    }

    const now = new Date().toISOString();
    const id = uuidv4();
    await getDb().prepare(`
      INSERT INTO accounts (id, role, name, email, phone, avatar, password_hash, provider, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      role,
      name.trim(),
      cleanEmail,
      phone?.trim() || null,
      null,
      hashPassword(password),
      'manual',
      now,
      now
    );

    const account = await findAccountByEmail(cleanEmail, role);
    if (!account) return next(createError('Account creation failed', 500));
    res.status(201).json({ success: true, message: 'Account created', data: await issueSession(account) });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response<ApiResponse<{ token: string; account: Account }>>,
  next: NextFunction
): Promise<void> {
  try {
    const role = readRole(req);
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) return next(createError('Email and password are required', 400));

    const account = await findAccountByEmail(normalizeEmail(email), role);
    if (!account || !account.password_hash || account.password_hash !== hashPassword(password)) {
      return next(createError('Invalid email or password', 401));
    }

    res.json({ success: true, message: 'Signed in', data: await issueSession(account) });
  } catch (error) {
    next(error);
  }
}

export async function googleLogin(
  req: Request,
  res: Response<ApiResponse<{ token: string; account: Account }>>,
  next: NextFunction
): Promise<void> {
  try {
    const role = readRole(req);
    const { name, email, avatar } = req.body as { name?: string; email?: string; avatar?: string };
    if (!name || !email) return next(createError('Google name and email are required', 400));

    const cleanEmail = normalizeEmail(email);
    let account = await findAccountByEmail(cleanEmail, role);
    if (!account) {
      const now = new Date().toISOString();
      await getDb().prepare(`
        INSERT INTO accounts (id, role, name, email, phone, avatar, password_hash, provider, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(uuidv4(), role, name.trim(), cleanEmail, null, avatar || null, null, 'google' as AuthProvider, now, now);
      account = await findAccountByEmail(cleanEmail, role);
    }

    if (!account) return next(createError('Google sign in failed', 500));
    res.json({ success: true, message: 'Signed in with Google', data: await issueSession(account) });
  } catch (error) {
    next(error);
  }
}

export async function me(
  req: Request,
  res: Response<ApiResponse<Account>>,
  next: NextFunction
): Promise<void> {
  try {
    const auth = req.header('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!token) return next(createError('Missing auth token', 401));

    const row = await getDb().prepare(`
      SELECT a.* FROM auth_sessions s
      JOIN accounts a ON a.id = s.account_id
      WHERE s.token = ?
    `).get<AccountRow>(token);

    if (!row) return next(createError('Invalid auth token', 401));
    res.json({ success: true, data: publicAccount(row) });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response<ApiResponse<null>>,
  next: NextFunction
): Promise<void> {
  try {
    const auth = req.header('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (token) await getDb().prepare('DELETE FROM auth_sessions WHERE token = ?').run(token);
    res.json({ success: true, message: 'Signed out', data: null });
  } catch (error) {
    next(error);
  }
}
