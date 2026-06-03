// ============================================================
// controllers/stats.controller.ts  —  Surmuk API
// ============================================================

import { Request, Response, NextFunction } from 'express';
import { getDb } from '../db';
import { ApiResponse, DashboardStats } from '../types';

export async function getDashboardStats(
  _req: Request,
  res: Response<ApiResponse<DashboardStats>>,
  next: NextFunction
): Promise<void> {
  try {
    const db = getDb();

    const { totalRevenue } = (db.prepare(
      `SELECT COALESCE(SUM(total), 0) AS totalRevenue FROM orders WHERE payment_status = 'paid'`
    ).get() as { totalRevenue: number } | undefined) ?? { totalRevenue: 0 };

    const { totalOrders } = (db.prepare(`SELECT COUNT(*) AS totalOrders FROM orders`).get() as { totalOrders: number } | undefined) ?? { totalOrders: 0 };
    const { pendingOrders } = (db.prepare(`SELECT COUNT(*) AS pendingOrders FROM orders WHERE order_status = 'pending'`).get() as { pendingOrders: number } | undefined) ?? { pendingOrders: 0 };
    const { totalProducts } = (db.prepare(`SELECT COUNT(*) AS totalProducts FROM products WHERE is_active = 1`).get() as { totalProducts: number } | undefined) ?? { totalProducts: 0 };

    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const { revenueToday } = (db.prepare(
      `SELECT COALESCE(SUM(total), 0) AS revenueToday FROM orders WHERE payment_status = 'paid' AND created_at LIKE ?`
    ).get(`${today}%`) as { revenueToday: number } | undefined) ?? { revenueToday: 0 };

    const { ordersToday } = (db.prepare(
      `SELECT COUNT(*) AS ordersToday FROM orders WHERE created_at LIKE ?`
    ).get(`${today}%`) as { ordersToday: number } | undefined) ?? { ordersToday: 0 };

    const recentOrders = db.prepare(
      `SELECT * FROM orders ORDER BY created_at DESC LIMIT 10`
    ).all() as unknown as DashboardStats['recentOrders'];

    // Revenue by month — last 6 months
    const revenueByMonth: DashboardStats['revenueByMonth'] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.toISOString().slice(0, 7); // YYYY-MM
      const row = db.prepare(
        `SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE payment_status = 'paid' AND created_at LIKE ?`
      ).get(`${month}%`) as { revenue: number } | undefined;
      revenueByMonth.push({ month, revenue: row?.revenue ?? 0 });
    }

    // Orders by category
    const categoryCounts: Record<string, number> = { jewelry: 0, clothing: 0, makeup: 0 };
    const allItems = db.prepare(`SELECT items FROM orders`).all() as { items: string }[];
    for (const row of allItems) {
      try {
        const parsed = JSON.parse(row.items) as Array<{ product_id: string }>;
        for (const item of parsed) {
          const p = db.prepare('SELECT category FROM products WHERE id = ?').get(item.product_id) as { category: string } | undefined;
          if (p?.category) categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
        }
      } catch { /* skip malformed */ }
    }

    const ordersByCategory = Object.entries(categoryCounts).map(([category, count]) => ({ category, count }));

    res.json({
      success: true,
      data: { totalRevenue, totalOrders, pendingOrders, totalProducts, revenueToday, ordersToday, recentOrders, revenueByMonth, ordersByCategory },
    });
  } catch (error) {
    next(error);
  }
}
