// ============================================================
// controllers/orders.controller.ts  —  Surmuk API
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db';
import { createError } from '../middleware/errorHandler';
import { Order, OrderItem, PaymentMethod, ApiResponse, PaginatedResponse } from '../types';

// Mock payment processor (95% success rate for card/UPI, 100% for COD)
function mockProcessPayment(method: PaymentMethod, amount: number): { success: boolean; transactionRef: string | null } {
  if (method === 'cod') return { success: true, transactionRef: null };
  const succeeded = Math.random() > 0.05;
  const transactionRef = succeeded
    ? `SURMUK-${method.toUpperCase()}-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`
    : null;
  console.log(`[Payment] ${method.toUpperCase()} ₹${amount} → ${succeeded ? 'SUCCESS' : 'FAILED'} | Ref: ${transactionRef ?? 'N/A'}`);
  return { success: succeeded, transactionRef };
}

// ---------------------------------------------------------------------------
// POST /api/orders — Place order
// ---------------------------------------------------------------------------
export async function placeOrder(
  req: Request,
  res: Response<ApiResponse<{ orderId: string; paymentStatus: string; transactionRef: string | null }>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const {
      customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode,
      items, payment_method,
    } = req.body as Partial<Order & { items: OrderItem[] }>;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city || !state || !pincode) {
      return next(createError('All customer and shipping fields are required', 400));
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return next(createError('Order must contain at least one item', 400));
    }
    if (!payment_method || !['card', 'upi', 'cod'].includes(payment_method)) {
      return next(createError('payment_method must be: card, upi, or cod', 400));
    }

    // Validate stock
    for (const item of items) {
      const product = db
        .prepare('SELECT stock, name FROM products WHERE id = ? AND is_active = 1')
        .get(item.product_id) as { stock: number; name: string } | undefined;
      if (!product) return next(createError(`Product "${item.product_name}" is unavailable`, 400));
      if (product.stock < item.quantity) {
        return next(createError(`Only ${product.stock} units left for "${product.name}"`, 400));
      }
    }

    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shipping_charge = subtotal >= 999 ? 0 : 99;
    const total = subtotal + shipping_charge;

    const { success: paymentSuccess, transactionRef } = mockProcessPayment(payment_method, total);

    const id = uuidv4();
    const now = new Date().toISOString();
    const paymentStatus = paymentSuccess ? 'paid' : 'failed';
    const orderStatus = (paymentSuccess || payment_method === 'cod') ? 'confirmed' : 'pending';

    db.prepare(`
      INSERT INTO orders (id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, items, subtotal, shipping_charge, total,
        payment_method, payment_status, order_status, transaction_ref, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode,
      JSON.stringify(items), subtotal, shipping_charge, total,
      payment_method, paymentStatus, orderStatus, transactionRef, now, now
    );

    if (paymentSuccess || payment_method === 'cod') {
      for (const item of items) {
        db.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?')
          .run(item.quantity, now, item.product_id);
      }
    }

    res.status(201).json({
      success: paymentSuccess || payment_method === 'cod',
      message: paymentSuccess || payment_method === 'cod' ? 'Order placed successfully!' : 'Payment failed. Please try again.',
      data: { orderId: id, paymentStatus, transactionRef },
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /api/orders  (Admin)
// ---------------------------------------------------------------------------
export async function getAllOrders(
  req: Request,
  res: Response<PaginatedResponse<Order[]>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const page   = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit  = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const offset = (page - 1) * limit;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const conditions: string[] = [];
    const params: (string | number | null)[] = [];

    if (status && ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      conditions.push('order_status = ?');
      params.push(status);
    }
    if (search) {
      conditions.push('(customer_name LIKE ? OR customer_email LIKE ? OR id LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRow = db.prepare(`SELECT COUNT(*) as total FROM orders ${where}`).get(...params) as { total: number } | undefined;
    const rows = db.prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as unknown as Order[];

    res.json({
      success: true, data: rows,
      total: countRow?.total ?? 0, page, limit,
      totalPages: Math.ceil((countRow?.total ?? 0) / limit),
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /api/orders/:id  (Admin)
// ---------------------------------------------------------------------------
export async function getOrderById(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<Order>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as Order | undefined;
    if (!row) return next(createError('Order not found', 404));
    res.json({ success: true, data: row });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PATCH /api/orders/:id/status  (Admin)
// ---------------------------------------------------------------------------
export async function updateOrderStatus(
  req: Request<{ id: string }>,
  res: Response<ApiResponse<Order>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();
    const { order_status } = req.body as { order_status: string };
    const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

    if (!order_status || !allowed.includes(order_status)) {
      return next(createError(`order_status must be one of: ${allowed.join(', ')}`, 400));
    }
    const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Order not found', 404));

    db.prepare('UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?')
      .run(order_status, new Date().toISOString(), req.params.id);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as unknown as Order;
    res.json({ success: true, message: 'Order status updated', data: updated });
  } catch (error) {
    next(error);
  }
}
