'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchDashboardStats, type DashboardStats } from '@/lib/api';

const cardStyle = {
  background: '#fff',
  border: '1px solid #e0e6ef',
  borderRadius: 8,
  boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
};

function EmptyChart() {
  return (
    <div style={{ height: 230, display: 'grid', gridTemplateColumns: '44px 1fr', gap: 10, alignItems: 'stretch' }}>
      <div style={{ display: 'grid', alignContent: 'space-between', color: '#5f6875', fontSize: 11, textAlign: 'right', padding: '8px 0 22px' }}>
        <span>40k</span><span>30k</span><span>20k</span><span>10k</span><span>0</span>
      </div>
      <div style={{ position: 'relative', borderBottom: '1px solid #dbe3ee' }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: `${i * 25}%`, borderTop: '1px solid #e7edf5' }} />
        ))}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: -28, display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', color: '#384152', fontSize: 11, textAlign: 'center' }}>
          {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'].map((d) => <span key={d}>{d}</span>)}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetchDashboardStats().then(setStats).catch(() => undefined);
  }, []);

  const pending = stats?.pendingOrders ?? 0;
  const products = stats?.totalProducts ?? 0;
  const lowStock = Math.max(0, Math.min(products, 3));

  return (
    <div style={{ padding: '0 0 48px' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #e1e7f0', padding: '18px 24px' }}>
        <h1 style={{ color: '#1f2937', fontSize: 22, fontWeight: 900 }}>Welcome back, SurMuk</h1>
        <p style={{ marginTop: 4, color: '#667085', fontSize: 14 }}>Run orders, catalog, pricing and storefront growth from one seller studio.</p>
      </header>

      <div style={{ padding: 24, display: 'grid', gap: 16 }}>
        <section style={{ ...cardStyle, borderColor: '#ffc9c9', background: '#fff0f0', padding: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ color: '#ff4d4f', fontSize: 26 }}>▲</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ color: '#202631', fontSize: 16, fontWeight: 900 }}>Seller profile needs attention</h2>
            <p style={{ marginTop: 5, color: '#5b6472', fontSize: 13, lineHeight: 1.5 }}>Add GSTIN, pickup address and payout details to keep catalog approval and order processing smooth.</p>
          </div>
          <Link href="/profile" style={{ background: '#0f766e', color: '#fff', textDecoration: 'none', borderRadius: 5, padding: '12px 20px', fontSize: 14, fontWeight: 900 }}>Complete Profile</Link>
        </section>

        <section style={{ ...cardStyle, maxWidth: 790, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#eef2f8', display: 'grid', placeItems: 'center' }}>☷</div>
            <h2 style={{ color: '#202631', fontSize: 19, fontWeight: 900 }}>To do list</h2>
          </div>
          <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
            {[
              ['PO', 'Pending Orders', pending],
              ['SL', 'Shipping Labels', 0],
              ['OS', 'Out of Stock', 0],
              ['LS', 'Low Stock', lowStock],
            ].map(([icon, title, value]) => (
              <Link key={String(title)} href="/orders" style={{ border: '1px solid #e0e6ef', borderRadius: 7, padding: 14, display: 'flex', gap: 12, textDecoration: 'none', color: '#202631', background: '#fff' }}>
                <span style={{ width: 34, height: 34, borderRadius: 8, background: '#eef7ff', color: '#0f766e', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 900 }}>{icon}</span>
                <span>
                  <p style={{ color: '#687385', fontSize: 13 }}>{title}</p>
                  <p style={{ marginTop: 6, color: '#0f766e', fontSize: 17, fontWeight: 900 }}>{value} {'>'}</p>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section style={{ ...cardStyle, maxWidth: 790, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#eef2f8', display: 'grid', placeItems: 'center' }}>⌘</div>
            <h2 style={{ color: '#202631', fontSize: 19, fontWeight: 900 }}>Business Insights</h2>
          </div>
          <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: '1fr 164px', gap: 26 }}>
            <div>
              <p style={{ textAlign: 'center', color: '#0f766e', fontSize: 13, fontWeight: 900 }}>Daily</p>
              <EmptyChart />
              <p style={{ textAlign: 'center', color: '#667085', fontSize: 12, marginTop: 22 }}>Jun '26</p>
              <Link href="/orders" style={{ marginTop: 18, display: 'inline-flex', height: 38, alignItems: 'center', border: '1px solid #0f766e', color: '#0f766e', borderRadius: 4, padding: '0 16px', textDecoration: 'none', fontWeight: 900 }}>Open Analytics</Link>
            </div>
            <div style={{ display: 'grid', gap: 10, alignContent: 'start', marginTop: 36 }}>
              <div style={{ border: '1px solid #e0e6ef', borderRadius: 8, padding: 16 }}>
                <p style={{ color: '#667085', fontSize: 13 }}>Views (Today)</p>
                <p style={{ marginTop: 10, color: '#202631', fontSize: 18, fontWeight: 900 }}>12 <span style={{ color: '#28a745', fontSize: 12 }}>▲ 71.43%</span></p>
              </div>
              <div style={{ border: '1px solid #e0e6ef', borderRadius: 8, padding: 16 }}>
                <p style={{ color: '#667085', fontSize: 13 }}>Orders (Today)</p>
                <p style={{ marginTop: 10, color: '#202631', fontSize: 18, fontWeight: 900 }}>{stats?.ordersToday ?? 0}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
