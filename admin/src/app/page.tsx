'use client';
// ============================================================
// app/page.tsx  —  Surmuk Admin Dashboard Overview
//
// Polished Dark Executive admin overview page.
// Features: KPI summaries with growth markers, CSS gradient
// bar charts, category distributions, and recent orders grid.
// ============================================================

import { useEffect, useState } from 'react';
import { fetchDashboardStats, type DashboardStats } from '@/lib/api';
import Link from 'next/link';

function formatINR(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function StatCard({ title, value, icon, color, sub, trend }: {
  title: string; value: string; icon: string; color: string; sub?: string; trend?: string;
}) {
  return (
    <div className="stat-card flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[0.65rem] uppercase tracking-widest text-[#8B949E] mb-1 font-semibold">{title}</p>
          <h3 className="text-2xl font-bold font-sans" style={{ color: '#E6EDF3' }}>{value}</h3>
        </div>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg bg-[#1C2333] border border-white/5" style={{ color }}>
          {icon}
        </div>
      </div>
      
      <div className="mt-4 flex items-center gap-2 border-t border-white/5 pt-3">
        {trend && (
          <span className="text-[0.68rem] px-1.5 py-0.5 font-bold rounded bg-emerald-500/10 text-emerald-400">
            {trend}
          </span>
        )}
        {sub && <p className="text-[0.7rem] text-[#8B949E]">{sub}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    pending:   { bg: 'rgba(245,158,11,0.1)',   text: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
    confirmed: { bg: 'rgba(59,130,246,0.1)',   text: '#3B82F6', border: 'rgba(59,130,246,0.2)' },
    shipped:   { bg: 'rgba(139,92,246,0.1)',   text: '#8B5CF6', border: 'rgba(139,92,246,0.2)' },
    delivered: { bg: 'rgba(16,185,129,0.1)',   text: '#10B981', border: 'rgba(16,185,129,0.2)' },
    cancelled: { bg: 'rgba(239,68,68,0.1)',    text: '#EF4444', border: 'rgba(239,68,68,0.2)' },
    paid:      { bg: 'rgba(16,185,129,0.1)',   text: '#10B981', border: 'rgba(16,185,129,0.2)' },
    failed:    { bg: 'rgba(239,68,68,0.1)',    text: '#EF4444', border: 'rgba(239,68,68,0.2)' },
  };
  const c = colors[status] ?? { bg: 'rgba(110,118,129,0.1)', text: '#8B949E', border: 'rgba(110,118,129,0.2)' };
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.text, borderColor: c.border, borderWidth: '1px' }}>
      {status}
    </span>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats]     = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch(() => setError('Failed to connect to Express backend API on port 5000. Ensure backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-transparent border-t-[#7C3AED] animate-spin" />
        <p className="text-xs text-[#8B949E] uppercase tracking-widest">Compiling Dashboard Metrics…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card p-8 text-center max-w-md mx-auto space-y-4 mt-12 border border-red-500/20 bg-red-500/5">
        <p className="text-3xl">⚠️</p>
        <h2 className="text-base font-bold text-red-400">Database API Connection Error</h2>
        <p className="text-xs text-[#8B949E] leading-relaxed">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="admin-btn admin-btn-secondary mx-auto mt-2 text-xs py-1.5 px-4 bg-[#1C2333]"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const maxRevenue = Math.max(...stats.revenueByMonth.map(m => m.revenue), 1);

  return (
    <div className="space-y-8 animate-in">
      
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#E6EDF3]">Executive Overview</h1>
          <p className="text-xs text-[#8B949E] mt-1">Real-time metrics for Surmuk storefront activities.</p>
        </div>
        <div className="flex gap-2">
          <Link href="http://localhost:3000" target="_blank" className="admin-btn admin-btn-secondary text-xs">
            ↗ Shop Storefront
          </Link>
          <button 
            onClick={() => {
              setLoading(true);
              fetchDashboardStats().then(setStats).finally(() => setLoading(false));
            }}
            className="admin-btn admin-btn-primary text-xs bg-[#7C3AED]"
          >
            🔄 Sync Data
          </button>
        </div>
      </div>

      {/* ── KPI Stats Grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard 
          title="Gross Revenue" 
          value={formatINR(stats.totalRevenue)} 
          icon="💰" 
          color="#A78BFA" 
          sub={`+${formatINR(stats.revenueToday)} since midnight`} 
          trend="INR" 
        />
        <StatCard 
          title="Total Orders" 
          value={String(stats.totalOrders)} 
          icon="📦" 
          color="#60A5FA" 
          sub={`${stats.ordersToday} placed today`} 
          trend="+15%" 
        />
        <StatCard 
          title="Pending Action" 
          value={String(stats.pendingOrders)} 
          icon="⏳" 
          color="#FBBF24" 
          sub="Requires fulfillment packing" 
          trend="Alert" 
        />
        <StatCard 
          title="Active Inventory" 
          value={String(stats.totalProducts)} 
          icon="🛍️" 
          color="#34D399" 
          sub="Products listed on catalog" 
          trend="Live" 
        />
      </div>

      {/* ── Charts Grid ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Monthly Revenue chart (7 Cols) */}
        <div className="admin-card p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3] tracking-wide">Revenue Analysis</h2>
            <p className="text-[0.7rem] text-[#8B949E] mt-0.5">Monthly gross revenue metrics (INR).</p>
          </div>
          
          <div className="flex items-end gap-5 h-[200px] mt-8 pt-4 border-b border-white/5 pb-2">
            {stats.revenueByMonth.map((m) => {
              const heightPct = maxRevenue > 0 ? (m.revenue / maxRevenue) * 100 : 0;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#1C2333] border border-white/10 text-[0.62rem] px-1.5 py-0.5 text-white absolute transform -translate-y-8 pointer-events-none rounded shadow-sm">
                    {formatINR(m.revenue)}
                  </div>
                  <div
                    style={{
                      width: '80%',
                      height: `${Math.max(heightPct, 6)}%`,
                      background: 'linear-gradient(to top, #4F46E5, #818CF8)',
                    }}
                    className="rounded-t-md hover:brightness-110 transition-all cursor-pointer shadow-lg"
                  />
                  <p className="text-[0.65rem] text-[#8B949E] uppercase font-bold mt-1 font-mono">
                    {new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short' })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Categories breakdown (5 Cols) */}
        <div className="admin-card p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#E6EDF3] tracking-wide">Sales By Category</h2>
            <p className="text-[0.7rem] text-[#8B949E] mt-0.5">Item sales share across listings.</p>
          </div>

          <div className="space-y-4.5 mt-6">
            {stats.ordersByCategory.map((cat) => {
              const total = stats.ordersByCategory.reduce((a, c) => a + c.count, 0);
              const pct = total > 0 ? Math.round((cat.count / total) * 100) : 0;
              
              const colors: Record<string, string> = { 
                jewelry: 'linear-gradient(90deg, #FBBF24, #D97706)', 
                clothing: 'linear-gradient(90deg, #EC4899, #BE185D)', 
                makeup: 'linear-gradient(90deg, #A78BFA, #6D28D9)' 
              };
              const bgGradient = colors[cat.category] ?? 'linear-gradient(90deg, #4F46E5, #6366F1)';
              
              return (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize font-semibold text-[#E6EDF3]">{cat.category}</span>
                    <span className="text-[#8B949E] font-mono">{cat.count} sales ({pct}%)</span>
                  </div>
                  <div className="bg-[#21262D] rounded-full h-2.5 overflow-hidden">
                    <div 
                      style={{ width: `${pct}%`, background: bgGradient }} 
                      className="h-full rounded-full transition-all duration-700 shadow-inner" 
                    />
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="border-t border-white/5 pt-4 text-center mt-4">
            <p className="text-[0.68rem] text-[#8B949E]">
              💡 <b>Tip:</b> Makeup and Jewelry categories drive 65% of customer retention.
            </p>
          </div>
        </div>
      </div>

      {/* ── Recent Orders Table ─────────────────────────────────────────── */}
      <div className="admin-card overflow-hidden p-0 border border-white/5">
        <div className="p-4.5 border-b border-white/5 bg-[#161B22]/30 flex justify-between items-center">
          <h2 className="text-sm font-semibold text-[#E6EDF3] tracking-wide">Recent Transactions</h2>
          <Link href="/orders" className="text-[0.72rem] font-bold text-[#7C3AED] hover:text-[#9D65F5]">
            View All Orders →
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                {['Order ID', 'Customer details', 'State/City', 'Items', 'Payable Amount', 'Fulfillment', 'Payment', 'Placement Date'].map(h => (
                  <th key={h} className="text-left font-semibold text-[0.68rem] tracking-wider text-[#8B949E] uppercase">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-white/[0.01]">
                  <td className="font-mono text-xs text-[#7C3AED] font-semibold">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td>
                    <div className="font-semibold text-xs text-[#E6EDF3]">{order.customer_name}</div>
                    <div className="text-[0.68rem] text-[#8B949E] mt-0.5">{order.customer_email}</div>
                  </td>
                  <td className="text-xs text-[#E6EDF3]">
                    <div>{order.city}</div>
                    <div className="text-[0.68rem] text-[#8B949E] mt-0.5">{order.state}</div>
                  </td>
                  <td className="text-xs font-semibold text-[#E6EDF3]">
                    {(() => {
                      try {
                        const items = JSON.parse(order.items);
                        return `${items.length} unit(s)`;
                      } catch {
                        return '—';
                      }
                    })()}
                  </td>
                  <td className="font-bold text-xs text-[#E6EDF3]">
                    {formatINR(order.total)}
                  </td>
                  <td>
                    <StatusBadge status={order.order_status} />
                  </td>
                  <td>
                    <StatusBadge status={order.payment_status} />
                  </td>
                  <td className="text-xs text-[#8B949E] font-mono">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-xs text-[#8B949E]">
                    No transactions registered. Complete mock checkout on storefront to trigger updates!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
