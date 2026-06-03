'use client';
// ============================================================
// app/orders/page.tsx  —  Surmuk Admin — Orders Manager
//
// Orders datagrid fulfillment manager.
// Features: status tab filters, query searches, delivery address grids,
// and inline status select triggers.
// ============================================================

import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { fetchAllOrders, updateOrderStatus, type Order } from '@/lib/api';

function formatINR(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function Badge({ label }: { label: string }) {
  const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    pending:   { bg: 'rgba(245,158,11,0.1)',   text: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
    confirmed: { bg: 'rgba(59,130,246,0.1)',   text: '#3B82F6', border: 'rgba(59,130,246,0.2)' },
    shipped:   { bg: 'rgba(139,92,246,0.1)',   text: '#8B5CF6', border: 'rgba(139,92,246,0.2)' },
    delivered: { bg: 'rgba(16,185,129,0.1)',   text: '#10B981', border: 'rgba(16,185,129,0.2)' },
    cancelled: { bg: 'rgba(239,68,68,0.1)',    text: '#EF4444', border: 'rgba(239,68,68,0.2)' },
    paid:      { bg: 'rgba(16,185,129,0.1)',   text: '#10B981', border: 'rgba(16,185,129,0.2)' },
    failed:    { bg: 'rgba(239,68,68,0.1)',    text: '#EF4444', border: 'rgba(239,68,68,0.2)' },
    upi:       { bg: 'rgba(59,130,246,0.1)',   text: '#3B82F6', border: 'rgba(59,130,246,0.2)' },
    card:      { bg: 'rgba(139,92,246,0.1)',   text: '#8B5CF6', border: 'rgba(139,92,246,0.2)' },
    cod:       { bg: 'rgba(251,146,60,0.1)',   text: '#FB923C', border: 'rgba(251,146,60,0.2)' },
  };
  const c = statusColors[label] ?? { bg: 'rgba(110,118,129,0.1)', text: '#8B949E', border: 'rgba(110,118,129,0.2)' };
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.text, borderColor: c.border, borderWidth: '1px' }}>
      {label}
    </span>
  );
}

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
type OrderStatusType = typeof STATUS_OPTIONS[number];

const FILTER_OPTIONS = ['all', ...STATUS_OPTIONS] as const;

export default function OrdersPage() {
  const [orders,     setOrders]     = useState<Order[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState<string>('all');
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const [updating,   setUpdating]   = useState<string | null>(null);

  const loadOrders = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetchAllOrders({
        page: p, limit: 15,
        status: filter !== 'all' ? filter : undefined,
        search: search || undefined,
      });
      setOrders(res.data);
      setTotalPages(res.totalPages);
      setTotal(res.total);
      setPage(p);
    } catch {
      toast.error('Failed to query orders database.');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => { loadOrders(1); }, [loadOrders]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatusType) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated!');
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, order_status: newStatus } : o));
    } catch {
      toast.error('Failed to change order parameters.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6 animate-in">
      
      {/* Header */}
      <div className="border-b border-white/5 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[#E6EDF3]">Fulfillment Orders</h1>
        <p className="text-xs text-[#8B949E] mt-1">{total} orders registered in the system.</p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex gap-4 flex-wrap items-center justify-between">
        
        {/* Status filter tabs */}
        <div className="flex gap-1.5 flex-wrap">
          {FILTER_OPTIONS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="text-xs uppercase tracking-wider font-semibold py-1.5 px-3 border transition-colors cursor-pointer"
              style={{
                borderColor: filter === f ? '#7C3AED' : '#30363D',
                background: filter === f ? 'rgba(124,58,237,0.12)' : 'transparent',
                color: filter === f ? '#A78BFA' : '#8B949E',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <input
          className="admin-input text-xs"
          placeholder="Search customer name, email, or order ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: '280px' }}
        />
      </div>

      {/* Datagrid Table */}
      <div className="admin-card overflow-hidden p-0 border border-white/5">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#8B949E] flex flex-col items-center justify-center gap-2">
            <div className="w-6 h-6 border-2 border-transparent border-t-[#7C3AED] rounded-full animate-spin" />
            Syncing order records…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  {['Order ID', 'Customer details', 'Delivery Location', 'Total Items', 'Payable Amount', 'Method', 'Payment Status', 'Order Status', 'Date Placed'].map(h => (
                    <th key={h} className="text-left font-semibold text-[0.68rem] tracking-wider text-[#8B949E] uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const items = (() => { try { return JSON.parse(order.items); } catch { return []; } })();
                  return (
                    <tr key={order.id} className="hover:bg-white/[0.01]">
                      <td className="align-middle">
                        <span className="font-mono text-xs text-[#7C3AED] font-semibold">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                      </td>
                      <td className="align-middle max-w-[180px]">
                        <p className="color-[#E6EDF3] font-semibold text-xs truncate">{order.customer_name}</p>
                        <p className="text-[0.68rem] text-[#8B949E] mt-0.5 truncate">{order.customer_email}</p>
                        <p className="text-[0.68rem] text-[#8B949E] mt-0.5 font-mono">{order.customer_phone}</p>
                      </td>
                      <td className="text-xs text-[#8B949E] align-middle">
                        <p className="color-[#E6EDF3] font-medium">{order.city}</p>
                        <p className="text-[0.68rem] mt-0.5">{order.state} - {order.pincode}</p>
                      </td>
                      <td className="align-middle">
                        <span className="text-xs font-mono font-semibold text-[#E6EDF3]">
                          {items.length} units
                        </span>
                      </td>
                      <td className="font-bold text-xs text-[#E6EDF3] align-middle">
                        {formatINR(order.total)}
                      </td>
                      <td className="align-middle">
                        <Badge label={order.payment_method} />
                      </td>
                      <td className="align-middle">
                        <Badge label={order.payment_status} />
                      </td>
                      <td className="align-middle">
                        <select
                          value={order.order_status}
                          disabled={updating === order.id}
                          onChange={e => handleStatusChange(order.id, e.target.value as OrderStatusType)}
                          className="admin-select text-xs py-1.5 px-2 bg-[#0D1117] border-[#30363D] cursor-pointer"
                          style={{
                            maxWidth: '120px',
                            opacity: updating === order.id ? 0.5 : 1,
                          }}
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s} className="capitalize">{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="text-xs text-[#8B949E] font-mono align-middle">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-xs text-[#8B949E]">
                      No order records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-1.5 mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => loadOrders(p)}
              className="w-8 h-8 rounded border font-mono text-xs transition-colors cursor-pointer"
              style={{
                borderColor: page === p ? '#7C3AED' : '#30363D',
                background: page === p ? 'rgba(124,58,237,0.15)' : 'transparent',
                color: page === p ? '#A78BFA' : '#8B949E',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
