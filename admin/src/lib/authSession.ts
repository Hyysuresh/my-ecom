import type { AdminAccount, AdminAuthResponse } from './api';

const STORAGE_KEY = 'surmuk-admin-auth';

export interface AdminSession {
  token: string;
  account: AdminAccount;
}

export function saveAdminSession(auth: AdminAuthResponse): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export function readAdminSession(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.token && parsed?.account?.role === 'admin' ? parsed : null;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}
