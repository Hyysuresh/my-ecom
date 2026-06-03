// ============================================================
// middleware/errorHandler.ts  —  Surmuk API
//
// Centralised Express error handler. Catches all errors
// thrown / passed via next(err) and returns a consistent
// JSON response so clients never receive HTML stack traces.
// ============================================================

import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

/**
 * Creates a typed operational error with an HTTP status code.
 */
export function createError(message: string, statusCode: number = 500): AppError {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
}

/**
 * 404 handler — mounted before the global error handler.
 * Called when no route matched the incoming request.
 */
export function notFoundHandler(req: Request, res: Response, next: NextFunction): void {
  const error = createError(`Route not found: ${req.method} ${req.originalUrl}`, 404);
  next(error);
}

/**
 * Global error handler — must be the last middleware registered.
 * Signature (err, req, res, next) is required by Express.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function globalErrorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  const isDev = process.env.NODE_ENV !== 'production';

  console.error(`[ERROR] ${statusCode} — ${err.message}${isDev ? `\n${err.stack}` : ''}`);

  res.status(statusCode).json({
    success: false,
    error: err.message ?? 'Internal Server Error',
    ...(isDev && { stack: err.stack }),
  });
}
