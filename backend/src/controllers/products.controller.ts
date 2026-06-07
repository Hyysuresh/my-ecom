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

    const countRow = await db.prepare(`SELECT COUNT(*)::int as total FROM products ${where}`)
      .get<{ total: number }>(...params);
    const total = countRow?.total ?? 0;

    const rows = await db.prepare(
      `SELECT * FROM products ${where} ORDER BY ${safeSortBy} ${sortOrder} LIMIT ? OFFSET ?`
    ).all<Product>(...params, limit, offset);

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
    const row = await db.prepare('SELECT * FROM products WHERE id = ?').get<Product>(req.params.id);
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
    const { name, description, price, old_price, category, image, alt_image, gallery_images, badge, sizes, shades, stock } =
      req.body as Partial<Product> & { gallery_images?: string | string[] };

    if (!name || !description || !price || !category || !image || !alt_image) {
      return next(createError('Missing required fields: name, description, price, category, image, alt_image', 400));
    }
    if (!['jewelry', 'clothing', 'makeup'].includes(category)) {
      return next(createError('category must be: jewelry, clothing, or makeup', 400));
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    const galleryImages = gallery_images
      ? (typeof gallery_images === 'string' ? gallery_images : JSON.stringify(gallery_images))
      : JSON.stringify([image, alt_image].filter(Boolean));

    await db.prepare(`
      INSERT INTO products (id, name, description, price, old_price, category, image, alt_image, gallery_images,
        badge, sizes, shades, stock, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id, name, description, price, old_price ?? null, category, image, alt_image, galleryImages,
      badge ?? null,
      sizes ? (typeof sizes === 'string' ? sizes : JSON.stringify(sizes)) : null,
      shades ? (typeof shades === 'string' ? shades : JSON.stringify(shades)) : null,
      stock ?? 0, now, now
    );

    const created = await db.prepare('SELECT * FROM products WHERE id = ?').get<Product>(id);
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
    const existing = await db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Product not found', 404));

    const fields = req.body as Partial<Product> & { gallery_images?: string | string[] };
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
    if (fields.gallery_images !== undefined) {
      updates.push('gallery_images = ?');
      values.push(typeof fields.gallery_images === 'string' ? fields.gallery_images : JSON.stringify(fields.gallery_images));
    }

    if (updates.length === 0) return next(createError('No valid fields to update', 400));

    updates.push('updated_at = ?');
    values.push(new Date().toISOString(), req.params.id);

    await db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    const updated = await db.prepare('SELECT * FROM products WHERE id = ?').get<Product>(req.params.id);
    res.json({ success: true, message: 'Product updated', data: updated });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// DELETE /api/products/:id  (Admin — soft delete)
// ---------------------------------------------------------------------------
export async function deleteProduct(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<null>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const existing = await db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Product not found', 404));

    await db.prepare('UPDATE products SET is_active = 0, updated_at = ? WHERE id = ?')
      .run(new Date().toISOString(), req.params.id);

    res.json({ success: true, message: 'Product deactivated', data: null });
  } catch (error) {
    next(error);
  }
}

import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// POST /api/products/tryon
// ---------------------------------------------------------------------------
export async function tryOnProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { userPhoto, garmentImage, garmentName } = req.body as {
      userPhoto?: string;
      garmentImage?: string;
      garmentName?: string;
    };

    if (!userPhoto || !garmentImage) {
      return next(createError('Missing userPhoto or garmentImage', 400));
    }

    // Decode user base64 photo
    const base64Data = userPhoto.replace(/^data:image\/\w+;base64,/, "");
    const humanBuffer = Buffer.from(base64Data, 'base64');

    // Read garment image buffer
    let garmentBuffer: Buffer;
    if (garmentImage.startsWith('http://') || garmentImage.startsWith('https://')) {
      const gRes = await fetch(garmentImage);
      garmentBuffer = Buffer.from(await gRes.arrayBuffer());
    } else {
      const localPath = path.join(process.cwd(), '..', 'frontend', 'public', garmentImage);
      if (fs.existsSync(localPath)) {
        garmentBuffer = fs.readFileSync(localPath);
      } else {
        // Fallback to fetch from local storefront
        const gRes = await fetch(`http://localhost:3000${garmentImage}`);
        garmentBuffer = Buffer.from(await gRes.arrayBuffer());
      }
    }

    const HF_TOKEN = process.env.HF_TOKEN;
    if (!HF_TOKEN) {
      return next(createError('HF_TOKEN is not configured for AI try-on uploads', 500));
    }

    // Step 1: Upload human image
    const formHuman = new FormData();
    formHuman.append('files', new Blob([humanBuffer]), 'human.png');
    const uploadHumanRes = await fetch('https://yisol-idm-vton.hf.space/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${HF_TOKEN}` },
      body: formHuman
    });

    if (!uploadHumanRes.ok) {
      throw new Error(`Failed to upload human photo: ${uploadHumanRes.statusText}`);
    }
    const humanPaths = await uploadHumanRes.json() as string[];
    const humanPathUrl = humanPaths[0];

    // Step 2: Upload garment image
    const formGarment = new FormData();
    formGarment.append('files', new Blob([garmentBuffer]), 'garment.png');
    const uploadGarmentRes = await fetch('https://yisol-idm-vton.hf.space/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${HF_TOKEN}` },
      body: formGarment
    });

    if (!uploadGarmentRes.ok) {
      throw new Error(`Failed to upload garment image: ${uploadGarmentRes.statusText}`);
    }
    const garmentPaths = await uploadGarmentRes.json() as string[];
    const garmentPathUrl = garmentPaths[0];

    // Step 3: Trigger predict job
    const payload = {
      data: [
        {
          background: {
            path: humanPathUrl,
            meta: { _type: "gradio.FileData" }
          },
          layers: [],
          composite: null
        },
        {
          path: garmentPathUrl,
          meta: { _type: "gradio.FileData" }
        },
        garmentName || "a high quality photo of a dress",
        true,
        false,
        30,
        42
      ]
    };

    const predictRes = await fetch('https://yisol-idm-vton.hf.space/call/tryon', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${HF_TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    if (!predictRes.ok) {
      throw new Error(`Failed to start Try-On job: ${predictRes.statusText}`);
    }

    const predictData = await predictRes.json() as { event_id: string };
    const eventId = predictData.event_id;

    // Step 4: Poll status
    let done = false;
    let attempts = 0;
    let resultImageUrl = '';

    while (!done && attempts < 40) {
      attempts++;
      const statusRes = await fetch(`https://yisol-idm-vton.hf.space/call/tryon/${eventId}`, {
        headers: { 'Authorization': `Bearer ${HF_TOKEN}` }
      });
      const statusText = await statusRes.text();

      if (statusText.includes('event: complete')) {
        done = true;
        const lines = statusText.split('\n');
        const dataLine = lines.find(l => l.startsWith('data: [') || l.startsWith('data: {'));
        if (dataLine) {
          const jsonData = JSON.parse(dataLine.replace('data: ', ''));
          resultImageUrl = jsonData?.[0]?.url || '';
        }
      } else if (statusText.includes('event: error') || statusText.includes('Internal Server Error')) {
        done = true;
        throw new Error('AI tryon model failed during execution.');
      } else {
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    if (!resultImageUrl) {
      throw new Error('Model finished but no output image URL was received.');
    }

    res.json({ success: true, imageUrl: resultImageUrl });
  } catch (error: any) {
    next(error);
  }
}
