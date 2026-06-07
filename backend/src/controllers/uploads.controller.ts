import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { createError } from '../middleware/errorHandler';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function uploadProductImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { fileName, dataUrl } = req.body as { fileName?: string; dataUrl?: string };
    if (!dataUrl) return next(createError('Image data is required', 400));

    const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!match) return next(createError('Only JPG, PNG, and WEBP images are supported', 400));

    const mimeType = match[1];
    const base64 = match[2];
    const ext = ALLOWED_TYPES[mimeType];
    const buffer = Buffer.from(base64, 'base64');

    if (buffer.length > 5 * 1024 * 1024) {
      return next(createError('Image must be smaller than 5MB', 400));
    }

    const safeBase = (fileName || 'product')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'product';
    const finalName = `${safeBase}-${uuidv4().slice(0, 8)}.${ext}`;
    const uploadDir = path.resolve(process.cwd(), '../frontend/public/uploads/products');

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, finalName), buffer);

    res.status(201).json({
      success: true,
      data: {
        url: `/uploads/products/${finalName}`,
        fileName: finalName,
        mimeType,
        size: buffer.length,
      },
    });
  } catch (error) {
    next(error);
  }
}
