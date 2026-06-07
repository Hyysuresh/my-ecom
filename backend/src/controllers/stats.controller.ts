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

    const { totalrevenue: totalRevenue } = (await db.prepare(
      `SELECT COALESCE(SUM(total), 0)::float AS totalRevenue FROM orders WHERE payment_status = 'paid'`
    ).get<{ totalrevenue: number }>()) ?? { totalrevenue: 0 };

    const { totalorders: totalOrders } = (await db.prepare(`SELECT COUNT(*)::int AS totalOrders FROM orders`).get<{ totalorders: number }>()) ?? { totalorders: 0 };
    const { pendingorders: pendingOrders } = (await db.prepare(`SELECT COUNT(*)::int AS pendingOrders FROM orders WHERE order_status = 'pending'`).get<{ pendingorders: number }>()) ?? { pendingorders: 0 };
    const { totalproducts: totalProducts } = (await db.prepare(`SELECT COUNT(*)::int AS totalProducts FROM products WHERE is_active = 1`).get<{ totalproducts: number }>()) ?? { totalproducts: 0 };

    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const { revenuetoday: revenueToday } = (await db.prepare(
      `SELECT COALESCE(SUM(total), 0)::float AS revenueToday FROM orders WHERE payment_status = 'paid' AND created_at LIKE ?`
    ).get<{ revenuetoday: number }>(`${today}%`)) ?? { revenuetoday: 0 };

    const { orderstoday: ordersToday } = (await db.prepare(
      `SELECT COUNT(*)::int AS ordersToday FROM orders WHERE created_at LIKE ?`
    ).get<{ orderstoday: number }>(`${today}%`)) ?? { orderstoday: 0 };

    const recentOrders = await db.prepare(
      `SELECT * FROM orders ORDER BY created_at DESC LIMIT 10`
    ).all<DashboardStats['recentOrders'][number]>();

    // Revenue by month — last 6 months
    const revenueByMonth: DashboardStats['revenueByMonth'] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.toISOString().slice(0, 7); // YYYY-MM
      const row = await db.prepare(
        `SELECT COALESCE(SUM(total), 0)::float AS revenue FROM orders WHERE payment_status = 'paid' AND created_at LIKE ?`
      ).get<{ revenue: number }>(`${month}%`);
      revenueByMonth.push({ month, revenue: row?.revenue ?? 0 });
    }

    // Orders by category
    const categoryCounts: Record<string, number> = { jewelry: 0, clothing: 0, makeup: 0 };
    const allItems = await db.prepare(`SELECT items FROM orders`).all<{ items: string }>();
    for (const row of allItems) {
      try {
        const parsed = JSON.parse(row.items) as Array<{ product_id: string }>;
        for (const item of parsed) {
          const p = await db.prepare('SELECT category FROM products WHERE id = ?').get<{ category: string }>(item.product_id);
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
