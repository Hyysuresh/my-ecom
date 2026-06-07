// ============================================================
// db.ts - Surmuk API PostgreSQL Database Layer
// ============================================================

import { Pool, PoolClient, QueryResultRow } from 'pg';
import { v4 as uuidv4 } from 'uuid';

type QueryParam = string | number | boolean | null | undefined;

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL || DATABASE_URL === 'database.sqlite') {
  throw new Error('DATABASE_URL must be a PostgreSQL connection string, e.g. postgresql://user:pass@localhost:5432/surmuk');
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX || 20),
  idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS || 30_000),
  connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || 5_000),
});

function toPostgresPlaceholders(sql: string) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

class PgStatement {
  constructor(private sql: string, private client?: Pool | PoolClient) {}

  private async query(params: QueryParam[] = []) {
    const runner = this.client || pool;
    return runner.query(toPostgresPlaceholders(this.sql), params);
  }

  async get<T extends QueryResultRow = Record<string, unknown>>(...params: QueryParam[]): Promise<T | undefined> {
    const result = await this.query(params);
    return result.rows[0] as T | undefined;
  }

  async all<T extends QueryResultRow = Record<string, unknown>>(...params: QueryParam[]): Promise<T[]> {
    const result = await this.query(params);
    return result.rows as T[];
  }

  async run(...params: QueryParam[]): Promise<void> {
    await this.query(params);
  }
}

export class PgDB {
  constructor(private client?: Pool | PoolClient) {}

  async exec(sql: string): Promise<void> {
    const runner = this.client || pool;
    await runner.query(sql);
  }

  prepare(sql: string) {
    return new PgStatement(sql, this.client);
  }

  async transaction<T>(fn: (tx: PgDB) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(new PgDB(client));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

let db: PgDB;

const DDL = `
  CREATE TABLE IF NOT EXISTS products (
    id              TEXT PRIMARY KEY,
    name            TEXT NOT NULL,
    description     TEXT NOT NULL,
    price           DOUBLE PRECISION NOT NULL,
    old_price       DOUBLE PRECISION,
    category        TEXT NOT NULL CHECK(category IN ('jewelry', 'clothing', 'makeup')),
    image           TEXT NOT NULL,
    alt_image       TEXT NOT NULL,
    gallery_images  TEXT,
    badge           TEXT,
    sizes           TEXT,
    shades          TEXT,
    stock           INTEGER NOT NULL DEFAULT 0,
    is_active       INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id                TEXT PRIMARY KEY,
    customer_name     TEXT NOT NULL,
    customer_email    TEXT NOT NULL,
    customer_phone    TEXT NOT NULL,
    shipping_address  TEXT NOT NULL,
    city              TEXT NOT NULL,
    state             TEXT NOT NULL,
    pincode           TEXT NOT NULL,
    items             TEXT NOT NULL,
    subtotal          DOUBLE PRECISION NOT NULL,
    shipping_charge   DOUBLE PRECISION NOT NULL DEFAULT 0,
    total             DOUBLE PRECISION NOT NULL,
    payment_method    TEXT NOT NULL CHECK(payment_method IN ('card', 'upi', 'cod')),
    payment_status    TEXT NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending', 'paid', 'failed')),
    order_status      TEXT NOT NULL DEFAULT 'pending' CHECK(order_status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
    transaction_ref   TEXT,
    created_at        TEXT NOT NULL,
    updated_at        TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS accounts (
    id            TEXT PRIMARY KEY,
    role          TEXT NOT NULL CHECK(role IN ('customer', 'admin')),
    name          TEXT NOT NULL,
    email         TEXT NOT NULL,
    phone         TEXT,
    avatar        TEXT,
    password_hash TEXT,
    provider      TEXT NOT NULL DEFAULT 'manual',
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL,
    UNIQUE(email, role)
  );

  CREATE TABLE IF NOT EXISTS auth_sessions (
    token       TEXT PRIMARY KEY,
    account_id  TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    role        TEXT NOT NULL CHECK(role IN ('customer', 'admin')),
    created_at  TEXT NOT NULL
  );
`;

const INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_products_active_category_created ON products(is_active, category, created_at);
  CREATE INDEX IF NOT EXISTS idx_products_active_price ON products(is_active, price);
  CREATE INDEX IF NOT EXISTS idx_products_active_stock ON products(is_active, stock);
  CREATE INDEX IF NOT EXISTS idx_products_name_trgm_like ON products(name);
  CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(order_status, created_at);
  CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
  CREATE INDEX IF NOT EXISTS idx_orders_pincode ON orders(pincode);
  CREATE INDEX IF NOT EXISTS idx_auth_sessions_account_id ON auth_sessions(account_id);
`;

const SEED_PRODUCTS = [
  {
    id: uuidv4(),
    name: 'Aura Gold Hoop Earrings',
    description: 'Premium gold-tone hoop earrings for everyday and occasion styling.',
    price: 12500,
    old_price: 16500,
    category: 'jewelry',
    image: '/assets/product_jewelry_1.png',
    alt_image: '/assets/product_jewelry_2.png',
    badge: 'Best Seller',
    sizes: JSON.stringify(['Standard', 'Mini', 'Oversized']),
    shades: null,
    stock: 48,
  },
  {
    id: uuidv4(),
    name: 'Peach Blossom Kurta Set',
    description: 'Hand-block printed kurta set with matching pants and dupatta.',
    price: 4500,
    old_price: 5999,
    category: 'clothing',
    image: '/cat-kurta.png',
    alt_image: '/cat-westernwear.png',
    badge: 'Best Seller',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL', 'XXL']),
    shades: null,
    stock: 35,
  },
  {
    id: uuidv4(),
    name: 'Delicate Lace Bralette',
    description: 'Soft stretch lace bralette with adjustable straps and light support.',
    price: 1899,
    old_price: 2499,
    category: 'clothing',
    image: '/cat-lingerie.png',
    alt_image: '/cat-innerwear.png',
    badge: 'Lingerie Edit',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
    shades: null,
    stock: 45,
  },
  {
    id: uuidv4(),
    name: 'Velvet Crimson Liquid Lipstick',
    description: 'Long-wear velvet matte lipstick with intense colour payoff.',
    price: 3200,
    old_price: 4100,
    category: 'makeup',
    image: '/assets/product_makeup_1.png',
    alt_image: '/assets/product_makeup_2.png',
    badge: 'Trending',
    sizes: null,
    shades: JSON.stringify([{ name: 'Crimson Silk', hex: '#9E1E22' }, { name: 'Blush Nude', hex: '#C58B82' }]),
    stock: 120,
  },
];

async function seedProductsIfNeeded(database: PgDB) {
  const row = await database.prepare('SELECT COUNT(*)::int as cnt FROM products').get<{ cnt: number }>();
  if ((row?.cnt ?? 0) > 0) return;

  const now = new Date().toISOString();
  for (const product of SEED_PRODUCTS) {
    await database.prepare(`
      INSERT INTO products
        (id, name, description, price, old_price, category, image, alt_image, gallery_images,
         badge, sizes, shades, stock, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      product.id,
      product.name,
      product.description,
      product.price,
      product.old_price,
      product.category,
      product.image,
      product.alt_image,
      JSON.stringify([product.image, product.alt_image]),
      product.badge,
      product.sizes,
      product.shades,
      product.stock,
      now,
      now
    );
  }
  console.log(`Database seeded with ${SEED_PRODUCTS.length} products`);
}

export async function initializeDatabase(): Promise<PgDB> {
  db = new PgDB();
  await db.exec(DDL);
  await db.exec(INDEXES);
  await seedProductsIfNeeded(db);
  console.log('Database initialised (PostgreSQL)');
  return db;
}

export function getDb(): PgDB {
  if (!db) throw new Error('Database not initialised. Call initializeDatabase() first.');
  return db;
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
