// ============================================================
// db.ts  —  Surmuk API — SQL.js Database Layer
//
// Uses sql.js (WASM-based SQLite) — no native compilation needed.
// Data is persisted to a .sqlite file on disk using Node.js fs.
//
// Pattern: Module Singleton — initialised once at boot,
//   shared across all controllers.
// ============================================================

import initSqlJs, { Database as SqlJsDB } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// ---------------------------------------------------------------------------
// 1. Database file path
// ---------------------------------------------------------------------------
const DB_PATH = path.resolve(__dirname, '../../database.sqlite');

// Module-level database instance (populated by initializeDatabase)
let db: SqlJsDB;

// ---------------------------------------------------------------------------
// 2. Persistence helpers
// ---------------------------------------------------------------------------

/**
 * Saves the current in-memory database state to disk.
 * Called after every write operation to ensure durability.
 */
function persistToDisk(): void {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// ---------------------------------------------------------------------------
// 3. Thin wrapper that mimics better-sqlite3's synchronous API
//    so controllers need no changes.
// ---------------------------------------------------------------------------

class SyncDB {
  constructor(private _db: SqlJsDB) {}

  /** Execute a DDL statement (no rows returned). */
  exec(sql: string): void {
    this._db.exec(sql);
    persistToDisk();
  }

  /** Prepare a statement and return a statement-like object. */
  prepare(sql: string) {
    return {
      /** Execute and return a single row as a plain object, or undefined. */
      get: (...params: (string | number | null | undefined)[]): Record<string, unknown> | undefined => {
        const stmt = this._db.prepare(sql);
        stmt.bind(params as (string | number | null)[]);
        if (stmt.step()) {
          const row = stmt.getAsObject();
          stmt.free();
          return row as Record<string, unknown>;
        }
        stmt.free();
        return undefined;
      },

      /** Execute and return all matching rows as plain objects. */
      all: (...params: (string | number | null | undefined)[]): Record<string, unknown>[] => {
        const stmt = this._db.prepare(sql);
        stmt.bind(params as (string | number | null)[]);
        const rows: Record<string, unknown>[] = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        stmt.free();
        return rows;
      },

      /** Execute a write statement (INSERT/UPDATE/DELETE). */
      run: (...params: (string | number | null | undefined)[]): void => {
        const stmt = this._db.prepare(sql);
        stmt.bind(params as (string | number | null)[]);
        stmt.step();
        stmt.free();
        persistToDisk();
      },
    };
  }

  /** Run multiple write operations in a transaction. */
  transaction<T>(fn: (arg: T) => void) {
    return (arg: T) => {
      this._db.exec('BEGIN TRANSACTION');
      try {
        fn(arg);
        this._db.exec('COMMIT');
        persistToDisk();
      } catch (err) {
        this._db.exec('ROLLBACK');
        throw err;
      }
    };
  }
}

// Module-level sync wrapper instance
let syncDb: SyncDB;

// ---------------------------------------------------------------------------
// 4. Table creation SQL
// ---------------------------------------------------------------------------

const DDL = `
  CREATE TABLE IF NOT EXISTS products (
    id          TEXT    PRIMARY KEY NOT NULL,
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL,
    price       REAL    NOT NULL,
    old_price   REAL,
    category    TEXT    NOT NULL,
    image       TEXT    NOT NULL,
    alt_image   TEXT    NOT NULL,
    badge       TEXT,
    sizes       TEXT,
    shades      TEXT,
    stock       INTEGER NOT NULL DEFAULT 0,
    is_active   INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT    NOT NULL,
    updated_at  TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id                TEXT    PRIMARY KEY NOT NULL,
    customer_name     TEXT    NOT NULL,
    customer_email    TEXT    NOT NULL,
    customer_phone    TEXT    NOT NULL,
    shipping_address  TEXT    NOT NULL,
    city              TEXT    NOT NULL,
    state             TEXT    NOT NULL,
    pincode           TEXT    NOT NULL,
    items             TEXT    NOT NULL,
    subtotal          REAL    NOT NULL,
    shipping_charge   REAL    NOT NULL DEFAULT 0,
    total             REAL    NOT NULL,
    payment_method    TEXT    NOT NULL,
    payment_status    TEXT    NOT NULL DEFAULT 'pending',
    order_status      TEXT    NOT NULL DEFAULT 'pending',
    transaction_ref   TEXT,
    created_at        TEXT    NOT NULL,
    updated_at        TEXT    NOT NULL
  );
`;

// ---------------------------------------------------------------------------
// 5. Seed data — INR pricing
// ---------------------------------------------------------------------------
const SEED_PRODUCTS = [
  {
    id: uuidv4(), name: 'Aura Gold Hoop Earrings',
    description: 'Handcrafted in 18k gold vermeil, these chunky hoop earrings are the perfect statement piece for any occasion. Light, durable, and polished to a mirror shine.',
    price: 12500, old_price: 16500, category: 'jewelry',
    image: '/assets/product_jewelry_1.png', alt_image: '/assets/product_jewelry_2.png',
    badge: 'Best Seller', sizes: JSON.stringify(['Standard', 'Mini', 'Oversized']), shades: null, stock: 48,
  },
  {
    id: uuidv4(), name: 'Moonlight Pearl Necklace',
    description: 'A single freshwater pearl suspended on a delicate 18k gold chain. Lightweight and timeless — the cornerstone of a refined jewellery wardrobe.',
    price: 8900, old_price: 11500, category: 'jewelry',
    image: '/assets/product_jewelry_1.png', alt_image: '/assets/product_jewelry_2.png',
    badge: 'New Arrival', sizes: JSON.stringify(['16 inch', '18 inch', '20 inch']), shades: null, stock: 30,
  },
  {
    id: uuidv4(), name: 'Surmuk Gold Bangles Set',
    description: 'A stunning set of 6 thin gold bangles in polished 22k gold finish. Stack them or wear individually for versatile everyday elegance.',
    price: 18999, old_price: 24000, category: 'jewelry',
    image: '/assets/product_jewelry_2.png', alt_image: '/assets/product_jewelry_1.png',
    badge: 'Trending', sizes: JSON.stringify(['2.4', '2.6', '2.8', '3.0']), shades: null, stock: 25,
  },
  {
    id: uuidv4(), name: 'Satin Luminary Slip Dress',
    description: 'Made from premium double-faced Japanese satin, featuring an elegant low cowl back and adjustable spaghetti straps. Drapes beautifully to fit all body silhouettes.',
    price: 24500, old_price: 30999, category: 'clothing',
    image: '/assets/product_clothing_1.png', alt_image: '/assets/product_clothing_2.png',
    badge: 'New Season', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 22,
  },
  {
    id: uuidv4(), name: 'Champagne Linen Co-ord Set',
    description: 'Breezy wide-leg trousers and a relaxed blazer crafted from 100% Belgian linen. Effortlessly chic for brunch, travel, or a casual business meeting.',
    price: 18999, old_price: 24000, category: 'clothing',
    image: '/assets/product_clothing_2.png', alt_image: '/assets/product_clothing_1.png',
    badge: 'Trending', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL', 'XXL']), shades: null, stock: 15,
  },
  {
    id: uuidv4(), name: 'Floral Printed Kurta Set',
    description: 'Soft Rayon kurta with matching palazzo pants. Elegant floral print, perfect for festivals, casual outings, and family occasions.',
    price: 3499, old_price: 4999, category: 'clothing',
    image: '/assets/product_clothing_1.png', alt_image: '/assets/product_clothing_2.png',
    badge: 'Popular', sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL', '3XL']), shades: null, stock: 60,
  },
  {
    id: uuidv4(), name: 'Velvet Crimson Liquid Lipstick',
    description: 'A weightless velvet matte liquid lipstick offering intense colour payoff with a moisturising feel. Infused with rosehip oil to keep lips hydrated for 12 hours.',
    price: 3200, old_price: 4100, category: 'makeup',
    image: '/assets/product_makeup_1.png', alt_image: '/assets/product_makeup_2.png',
    badge: 'Trending', sizes: null,
    shades: JSON.stringify([
      { name: 'Crimson Silk', hex: '#9E1E22' }, { name: 'Blush Nude', hex: '#C58B82' },
      { name: 'Tease Mauve', hex: '#8A586A' }, { name: 'Rose Berry', hex: '#7B2D42' },
    ]), stock: 120,
  },
  {
    id: uuidv4(), name: 'Golden Hour Highlighter',
    description: 'A finely-milled luminous highlighter that captures warm candlelight tones. Buildable coverage, long-lasting formula, suitable for all skin tones.',
    price: 2800, old_price: 3500, category: 'makeup',
    image: '/assets/product_makeup_2.png', alt_image: '/assets/product_makeup_1.png',
    badge: "Editor's Pick", sizes: null,
    shades: JSON.stringify([
      { name: 'Solar Gold', hex: '#D4AF37' }, { name: 'Rose Pearl', hex: '#F5C9C9' },
      { name: 'Champagne', hex: '#F5E6D3' },
    ]), stock: 85,
  },
  {
    id: uuidv4(), name: 'Nude Perfection Foundation',
    description: 'Buildable medium-to-full coverage foundation with SPF 30. Dermatologist-tested formula, 36-hour wear, available in 40 shades.',
    price: 4500, old_price: 5800, category: 'makeup',
    image: '/assets/product_makeup_1.png', alt_image: '/assets/product_makeup_2.png',
    badge: 'New Launch', sizes: null,
    shades: JSON.stringify([
      { name: 'Ivory N10', hex: '#FAEBD7' }, { name: 'Beige W20', hex: '#DEB887' },
      { name: 'Tan C30', hex: '#C68642' }, { name: 'Espresso N40', hex: '#7B4F2E' },
    ]), stock: 70,
  },
  {
    id: uuidv4(), name: 'Delicate Lace Bralette',
    description: 'A beautiful lace bralette crafted from ultra-soft stretch lace. Features delicate adjustable straps, a floral pattern, and scalloped edges. Provides light support with a natural silhouette.',
    price: 1899, old_price: 2499, category: 'clothing',
    image: '/cat-lingerie.png', alt_image: '/cat-innerwear.png',
    badge: 'Lingerie Edit', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 45,
  },
  {
    id: uuidv4(), name: 'Seamless Comfort Underwire Bra',
    description: 'Designed for daily comfort, this seamless bra features soft molded cups, supportive underwire, and breathable fabric. Smooth look under any outfit.',
    price: 1599, old_price: 2199, category: 'clothing',
    image: '/cat-innerwear.png', alt_image: '/cat-lingerie.png',
    badge: 'Essentials', sizes: JSON.stringify(['32B', '34B', '36C', '38C', '40D']), shades: null, stock: 50,
  },
  {
    id: uuidv4(), name: 'Emerald Banarasi Silk Saree',
    description: 'A magnificent handwoven pure Banarasi silk saree featuring intricate zari work and classic motifs. Perfect for weddings and formal celebrations.',
    price: 14999, old_price: 18500, category: 'clothing',
    image: '/cat-saree.png', alt_image: '/luxe-bridesmaid.png',
    badge: 'Heritage Silk', sizes: JSON.stringify(['Standard']), shades: null, stock: 12,
  },
  {
    id: uuidv4(), name: 'Peach Blossom Kurta Set',
    description: 'An elegant hand-block printed kurta set in premium organic cotton. Features subtle thread work and comes with matching pants and a soft dupatta.',
    price: 4500, old_price: 5999, category: 'clothing',
    image: '/cat-kurta.png', alt_image: '/cat-westernwear.png',
    badge: 'Best Seller', sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']), shades: null, stock: 35,
  },
  {
    id: uuidv4(), name: 'Golden Hour Sequin Gown',
    description: 'Make a statement at your next evening soirée in this fully sequined floor-length gown. Features a flattering bodycon fit and an elegant leg slit.',
    price: 28999, old_price: 35000, category: 'clothing',
    image: '/luxe-sequin.png', alt_image: '/luxe-under20k.png',
    badge: 'Luxe Wear', sizes: JSON.stringify(['XS', 'S', 'M', 'L']), shades: null, stock: 18,
  },
  {
    id: uuidv4(), name: 'Blossom Pink Bridesmaid Lehenga',
    description: 'A beautiful bridesmaid lehenga in pastel pink georgette, embellished with floral sequins and zari embroidery. Includes a matching blouse and net dupatta.',
    price: 32000, old_price: 38000, category: 'clothing',
    image: '/luxe-bridesmaid.png', alt_image: '/luxe-hero.png',
    badge: 'Bridesmaid Edit', sizes: JSON.stringify(['S', 'M', 'L', 'XL']), shades: null, stock: 8,
  },
  {
    id: uuidv4(), name: 'Sunkissed Resort Maxi Dress',
    description: 'A breezy, lightweight satin slip dress in a vibrant resort-inspired print. Perfect for summer getaways and beachside dinners.',
    price: 12500, old_price: 15000, category: 'clothing',
    image: '/luxe-resort.png', alt_image: '/luxe-under20k.png',
    badge: 'Resort Edit', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 20,
  },
  {
    id: uuidv4(), name: 'Breezy Linen Summer Coord Set',
    description: 'A modern, relaxed coord set featuring a button-down linen crop top and matching high-waisted wide-leg trousers. Pure comfort and style.',
    price: 6999, old_price: 8500, category: 'clothing',
    image: '/cat-westernwear.png', alt_image: '/luxe-resort.png',
    badge: 'New Launch', sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), shades: null, stock: 30,
  }
];

// ---------------------------------------------------------------------------
// 6. Public initialiser — called once from server.ts
// ---------------------------------------------------------------------------

/**
 * Asynchronously initialises the sql.js WASM engine,
 * loads or creates the database file, creates tables,
 * and seeds initial data if needed.
 *
 * Returns the SyncDB wrapper for use across the application.
 */
export async function initializeDatabase(): Promise<SyncDB> {
  const SQL = await initSqlJs();

  // Load existing database from disk or create a new one
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  syncDb = new SyncDB(db);

  // Create tables
  syncDb.exec(DDL);

  // Seed data if products table is empty or has fewer items than SEED_PRODUCTS
  const countRow = syncDb.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number } | undefined;
  const count = countRow?.cnt ?? 0;

  if (count < SEED_PRODUCTS.length) {
    // If the database has fewer items, clear it and re-seed
    if (count > 0) {
      console.log('🔄 Re-seeding database to include new premium products...');
      syncDb.exec('DELETE FROM products');
    }
    const now = new Date().toISOString();
    for (const p of SEED_PRODUCTS) {
      syncDb.prepare(`
        INSERT INTO products
          (id, name, description, price, old_price, category, image, alt_image,
           badge, sizes, shades, stock, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      `).run(
        p.id, p.name, p.description, p.price, p.old_price ?? null, p.category,
        p.image, p.alt_image, p.badge ?? null, p.sizes ?? null, p.shades ?? null,
        p.stock, now, now
      );
    }
    console.log(`✅  Database seeded with ${SEED_PRODUCTS.length} products`);
  }

  console.log('✅  Database initialised (sql.js WASM SQLite)');
  return syncDb;
}

/**
 * Returns the shared database instance.
 * Must be called only after initializeDatabase() completes.
 */
export function getDb(): SyncDB {
  if (!syncDb) throw new Error('Database not initialised. Call initializeDatabase() first.');
  return syncDb;
}
