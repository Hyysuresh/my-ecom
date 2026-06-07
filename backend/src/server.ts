// ============================================================
// server.ts  —  Surmuk API  —  Entry Point
// ============================================================

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { getDb, initializeDatabase } from './db';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler';
import productRoutes from './routes/products.routes';
import orderRoutes  from './routes/orders.routes';
import statsRoutes  from './routes/stats.routes';
import tryonRoutes from './routes/tryon.routes';
import authRoutes from './routes/auth.routes';
import uploadRoutes from './routes/uploads.routes';
const PORT     = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV     || 'development';

const ALLOWED_ORIGINS = [
  'http://localhost:3000',  // Storefront
  'http://localhost:3001',  // Admin Dashboard
];

async function bootstrap(): Promise<void> {
  // Initialise PostgreSQL schema, indexes, and seed data before routes boot.
  await initializeDatabase();

  const app = express();

  // ── Security ───────────────────────────────────────────────────────────
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // ── CORS ───────────────────────────────────────────────────────────────
  app.use(cors({
    origin: (origin, callback) => {
      // In development, allow all origins (handles localhost, network IPs, etc.)
      if (NODE_ENV === 'development' || !origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin "${origin}" not allowed`));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));

  // ── Rate limiting ──────────────────────────────────────────────────────
  app.use('/api', rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Try again later.' },
  }));

  // ── Body parsing & compression ─────────────────────────────────────────
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ── Logging ────────────────────────────────────────────────────────────
  if (NODE_ENV !== 'test') {
    app.use(morgan(NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // ── Health check ───────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({ success: true, service: 'Surmuk API', version: '1.0.0', uptime: process.uptime() });
  });

  app.get('/ready', async (_req, res, next) => {
    try {
      await getDb().prepare('SELECT 1 as ok').get();
      res.json({ success: true, database: 'ready' });
    } catch (error) {
      next(error);
    }
  });

  // ── Routes ─────────────────────────────────────────────────────────────
  app.use('/api/products', productRoutes);
  app.use('/api/orders',   orderRoutes);
  app.use('/api/stats',    statsRoutes);
  app.use('/api/auth',     authRoutes);
  app.use('/api/uploads',  uploadRoutes);
  app.use('/api/products/tryon', tryonRoutes); 
  // ── Error handlers (must be last) ──────────────────────────────────────
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  // ── Start ──────────────────────────────────────────────────────────────
  app.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════╗');
    console.log('  ║       🛍️  Surmuk API Server v1.0         ║');
    console.log('  ╠══════════════════════════════════════════╣');
    console.log(`  ║  Port    : ${PORT}                           ║`);
    console.log(`  ║  Mode    : ${NODE_ENV.padEnd(12)}             ║`);
    console.log('  ║  Health  : http://localhost:5000/health   ║');
    console.log('  ║  Contact : 7665964295                     ║');
    console.log('  ╚══════════════════════════════════════════╝');
    console.log('');
  });
}

bootstrap().catch((err) => {
  console.error('Fatal error during server startup:', err);
  process.exit(1);
});
