// ============================================================
// controllers/products.controller.ts  —  Surmuk API
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db';
import { createError } from '../middleware/errorHandler';
import { Product, ApiResponse, PaginatedResponse } from '../types';

// ---------------------------------------------------------------------------
// GET /api/products
// ---------------------------------------------------------------------------
export async function getAllProducts(
  req: Request,
  res: Response<PaginatedResponse<Product[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const db        = getDb();
    const page      = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit     = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 12));
    const offset    = (page - 1) * limit;
    const category  = req.query.category as string | undefined;
    const search    = req.query.search as string | undefined;
    const sortBy    = (req.query.sortBy as string) || 'created_at';
    const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';
    const activeOnly = req.query.active !== 'false';

    const conditions: string[] = [];
    const params: (string | number | null)[] = [];

    if (activeOnly) conditions.push('is_active = 1');
    if (category && ['jewelry', 'clothing', 'makeup'].includes(category)) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSortCols = ['created_at', 'price', 'name', 'stock'];
    const safeSortBy = allowedSortCols.includes(sortBy) ? sortBy : 'created_at';

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM products ${where}`)
      .get(...params) as { total: number } | undefined;
    const total = countRow?.total ?? 0;

    const rows = db.prepare(
      `SELECT * FROM products ${where} ORDER BY ${safeSortBy} ${sortOrder} LIMIT ? OFFSET ?`
    ).all(...params, limit, offset) as unknown as Product[];

    res.json({ success: true, data: rows, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /api/products/:id
// ---------------------------------------------------------------------------
export async function getProductById(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<Product>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Product | undefined;
    if (!row) return next(createError('Product not found', 404));
    res.json({ success: true, data: row });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /api/products  (Admin)
// ---------------------------------------------------------------------------
export async function createProduct(
  req: Request,
  res: Response<ApiResponse<Product>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const { name, description, price, old_price, category, image, alt_image, badge, sizes, shades, stock } =
      req.body as Partial<Product>;

    if (!name || !description || !price || !category || !image || !alt_image) {
      return next(createError('Missing required fields: name, description, price, category, image, alt_image', 400));
    }
    if (!['jewelry', 'clothing', 'makeup'].includes(category)) {
      return next(createError('category must be: jewelry, clothing, or makeup', 400));
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO products (id, name, description, price, old_price, category, image, alt_image,
        badge, sizes, shades, stock, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id, name, description, price, old_price ?? null, category, image, alt_image,
      badge ?? null,
      sizes ? (typeof sizes === 'string' ? sizes : JSON.stringify(sizes)) : null,
      shades ? (typeof shades === 'string' ? shades : JSON.stringify(shades)) : null,
      stock ?? 0, now, now
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as Product;
    res.status(201).json({ success: true, message: 'Product created successfully', data: created });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /api/products/:id  (Admin)
// ---------------------------------------------------------------------------
export async function updateProduct(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<Product>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Product not found', 404));

    const fields = req.body as Partial<Product>;
    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    const mappable: (keyof Product)[] = [
      'name', 'description', 'price', 'old_price', 'category',
      'image', 'alt_image', 'badge', 'stock', 'is_active',
    ];
    for (const key of mappable) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(fields[key] as string | number | null);
      }
    }
    if (fields.sizes !== undefined) {
      updates.push('sizes = ?');
      values.push(typeof fields.sizes === 'string' ? fields.sizes : JSON.stringify(fields.sizes));
    }
    if (fields.shades !== undefined) {
      updates.push('shades = ?');
      values.push(typeof fields.shades === 'string' ? fields.shades : JSON.stringify(fields.shades));
    }

    if (updates.length === 0) return next(createError('No valid fields to update', 400));

    updates.push('updated_at = ?');
    values.push(new Date().toISOString(), req.params.id);

    db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as unknown as Product;
    res.json({ success: true, message: 'Product updated', data: updated });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/products/:id  (Admin — soft delete)
// ---------------------------------------------------------------------------
export async function deleteProduct(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<null>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Product not found', 404));

    db.prepare('UPDATE products SET is_active = 0, updated_at = ? WHERE id = ?')
      .run(new Date().toISOString(), req.params.id);

    res.json({ success: true, message: 'Product deactivated', data: null });
  } catch (error) {
    next(error);
  }
}
