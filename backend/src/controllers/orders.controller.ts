// ============================================================
// controllers/orders.controller.ts  —  Surmuk API
// ============================================================

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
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
      items, payment_method, transaction_ref, payment_status
    } = req.body as Partial<Order & { items: OrderItem[] } & { transaction_ref?: string; payment_status?: string }>;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city || !state || !pincode) {
      return next(createError('All customer and shipping fields are required', 400));
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return next(createError('Order must contain at least one item', 400));
    }
    if (!payment_method || !['card', 'upi', 'cod'].includes(payment_method)) {
      return next(createError('payment_method must be: card, upi, or cod', 400));
    }

    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shipping_charge = subtotal >= 999 ? 0 : 99;
    const total = subtotal + shipping_charge;

    let paymentSuccess = true;
    let transactionRef = transaction_ref || null;

    if (!transactionRef) {
      const paymentRes = mockProcessPayment(payment_method, total);
      paymentSuccess = paymentRes.success;
      transactionRef = paymentRes.transactionRef;
    } else {
      paymentSuccess = payment_status === 'paid';
    }

    const id = uuidv4();
    const now = new Date().toISOString();
    const paymentStatus = paymentSuccess ? 'paid' : 'failed';
    const orderStatus = (paymentSuccess || payment_method === 'cod') ? 'confirmed' : 'pending';

    await db.transaction(async (tx) => {
      for (const item of items) {
        if (item.product_id.startsWith('m-')) continue;
        const product = await tx
          .prepare('SELECT stock, name FROM products WHERE id = ? AND is_active = 1 FOR UPDATE')
          .get<{ stock: number; name: string }>(item.product_id);

        if (!product) throw createError(`Product "${item.product_name}" is unavailable`, 400);
        if (product.stock < item.quantity) {
          throw createError(`Only ${product.stock} units left for "${product.name}"`, 400);
        }
      }

      await tx.prepare(`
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

      if (!(paymentSuccess || payment_method === 'cod')) return;

      for (const item of items) {
        if (item.product_id.startsWith('m-')) continue;
        await tx.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?')
          .run(item.quantity, now, item.product_id);
      }
    });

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
    const countRow = await db.prepare(`SELECT COUNT(*)::int as total FROM orders ${where}`).get<{ total: number }>(...params);
    const rows = await db.prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all<Order>(...params, limit, offset);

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
    const row = await db.prepare('SELECT * FROM orders WHERE id = ?').get<Order>(req.params.id);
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
    const existing = await db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
    if (!existing) return next(createError('Order not found', 404));

    await db.prepare('UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?')
      .run(order_status, new Date().toISOString(), req.params.id);

    const updated = await db.prepare('SELECT * FROM orders WHERE id = ?').get<Order>(req.params.id);
    res.json({ success: true, message: 'Order status updated', data: updated });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /api/orders/razorpay-qr — Generate dynamic UPI QR Code via Razorpay
// ---------------------------------------------------------------------------
export async function createRazorpayQr(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { amount } = req.body as { amount: number };
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      res.json({ success: false, mode: 'mock', message: 'Razorpay keys are not configured.' });
      return;
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/qr_codes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify({
        type: 'upi_qr',
        name: 'Surmuk Storefront',
        usage: 'single_use',
        fixed_amount: true,
        amount: Math.round(amount * 100), // amount in paise
        description: 'Payment for Surmuk Order'
      })
    });

    const data = await response.json() as any;
    if (!response.ok) {
      console.error('Razorpay QR Error:', data);
      res.status(response.status).json({ success: false, error: data.error?.description || 'Failed to create QR code' });
      return;
    }

    res.json({
      success: true,
      qrCodeId: data.id,
      imageUrl: data.image_url,
      paymentStatus: 'pending'
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /api/orders/razorpay-qr/:qrCodeId/verify — Verify Razorpay QR Code payment
// ---------------------------------------------------------------------------
export async function verifyRazorpayQr(
  req: Request<{ qrCodeId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { qrCodeId } = req.params;
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      res.json({ success: false, mode: 'mock', message: 'Razorpay keys not configured' });
      return;
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch(`https://api.razorpay.com/v1/qr_codes/${qrCodeId}/payments`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`
      }
    });

    const data = await response.json() as any;
    if (!response.ok) {
      console.error('Razorpay QR Verification Error:', data);
      res.status(response.status).json({ success: false, error: data.error?.description || 'Failed to verify QR payments' });
      return;
    }

    const payments = data.items || [];
    const successfulPayment = payments.find((p: any) => p.status === 'captured' || p.status === 'authorized');

    if (successfulPayment) {
      res.json({
        success: true,
        paymentStatus: 'paid',
        transactionRef: successfulPayment.id
      });
      return;
    }

    res.json({
      success: false,
      paymentStatus: 'pending'
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /api/orders/razorpay-order — Create order for standard checkout modal
// ---------------------------------------------------------------------------
export async function createRazorpayOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { amount } = req.body as { amount: number };
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      res.json({ success: false, mode: 'mock', message: 'Razorpay keys not configured' });
      return;
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt: `receipt_${Date.now()}`
      })
    });

    const data = await response.json() as any;
    if (!response.ok) {
      console.error('Razorpay Order Error:', data);
      res.status(response.status).json({ success: false, error: data.error?.description || 'Failed to create order' });
      return;
    }

    res.json({
      success: true,
      razorpayOrderId: data.id,
      amount: data.amount,
      keyId
    });
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /api/orders/razorpay-verify — Verify signature and place paid order
// ---------------------------------------------------------------------------
export async function verifyRazorpaySignature(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderPayload
    } = req.body as {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
      orderPayload: any;
    };

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      res.status(500).json({ success: false, message: 'Razorpay secret key not configured' });
      return;
    }

    const hmac = crypto.createHmac('sha256', keySecret);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature !== razorpay_signature) {
      res.status(400).json({ success: false, message: 'Payment signature verification failed' });
      return;
    }

    const db = getDb();
    const {
      customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode,
      items, payment_method
    } = orderPayload;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city || !state || !pincode) {
      res.status(400).json({ success: false, message: 'All customer and shipping fields are required' });
      return;
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, message: 'Order must contain at least one item' });
      return;
    }

    const subtotal = items.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0);
    const shipping_charge = subtotal >= 999 ? 0 : 99;
    const total = subtotal + shipping_charge;

    const id = uuidv4();
    const now = new Date().toISOString();

    await db.transaction(async (tx) => {
      for (const item of items) {
        if (item.product_id.startsWith('m-')) continue;
        const product = await tx
          .prepare('SELECT stock, name FROM products WHERE id = ? AND is_active = 1 FOR UPDATE')
          .get<{ stock: number; name: string }>(item.product_id);

        if (!product) throw createError(`Product "${item.product_name}" is unavailable`, 400);
        if (product.stock < item.quantity) {
          throw createError(`Only ${product.stock} units left for "${product.name}"`, 400);
        }
      }

      await tx.prepare(`
        INSERT INTO orders (id, customer_name, customer_email, customer_phone,
          shipping_address, city, state, pincode, items, subtotal, shipping_charge, total,
          payment_method, payment_status, order_status, transaction_ref, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode,
        JSON.stringify(items), subtotal, shipping_charge, total,
        payment_method, 'paid', 'confirmed', razorpay_payment_id, now, now
      );

      for (const item of items) {
        if (item.product_id.startsWith('m-')) continue;
        await tx.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?')
          .run(item.quantity, now, item.product_id);
      }
    });

    res.status(201).json({
      success: true,
      message: 'Order verified and placed successfully!',
      data: { orderId: id, paymentStatus: 'paid', transactionRef: razorpay_payment_id }
    });
  } catch (error) {
    next(error);
  }
}
