'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { fetchAllOrders, updateOrderStatus, type Order } from '@/lib/api';

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
type OrderStatusType = typeof STATUS_OPTIONS[number];

function pill(label: string, active = false) {
  return {
    height: 42,
    padding: '0 18px',
    border: 0,
    borderBottom: active ? '3px solid #4d31d8' : '3px solid transparent',
    background: '#fff',
    color: active ? '#0f766e' : '#4b5565',
    fontWeight: 900,
    fontSize: 14,
    cursor: 'pointer',
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatusType | 'all'>('pending');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAllOrders({
        page: 1,
        limit: 100,
        status: filter !== 'all' ? filter : undefined,
        search: search || undefined,
      });
      setOrders(res.data);
    } catch {
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatusType) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, order_status: newStatus } : o));
      toast.success('Order status updated');
    } catch {
      toast.error('Failed to update order');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div style={{ paddingBottom: 48 }}>
      <header style={{ height: 44, background: '#fff', borderBottom: '1px solid #dfe6f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px' }}>
        <h1 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Orders</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: '#202631', fontSize: 13, fontWeight: 800 }}>Order processing guide</span>
          <button style={{ background: '#0f766e', color: '#fff', border: 0, borderRadius: 4, height: 36, padding: '0 16px', fontWeight: 900 }}>Export Orders v</button>
        </div>
      </header>

      <section style={{ background: '#ecfeff', minHeight: 108, display: 'flex', alignItems: 'center', gap: 20, padding: '16px 24px', borderBottom: '1px solid #bae6fd' }}>
        <div style={{ width: 82, height: 70, position: 'relative' }}>
          <Image src="/file.svg" alt="label" fill style={{ objectFit: 'contain' }} />
        </div>
        <div>
          <h2 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Shipping labels and packing slips are ready in Order Hub</h2>
          <p style={{ marginTop: 5, color: '#202631', fontSize: 13 }}>Track SLA, print invoices and update fulfillment without leaving this screen.</p>
        </div>
      </section>

      <section style={{ background: '#fff', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e0e6ef' }}>
        <p style={{ color: '#202631', fontWeight: 900 }}>Use marketplace-ready packaging to keep pickups, QC and returns cleaner.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={{ height: 34, border: '1px solid #0f766e', background: '#fff', color: '#0f766e', borderRadius: 4, padding: '0 14px', fontWeight: 900 }}>Packaging Store</button>
          <button style={{ height: 34, border: '1px solid #0f766e', background: '#fff', color: '#0f766e', borderRadius: 4, padding: '0 14px', fontWeight: 900 }}>Verify Packet</button>
        </div>
      </section>

      <section style={{ background: '#fff', borderBottom: '1px solid #dfe6f0' }}>
        {[
          ['all', 'On Hold'],
          ['pending', `Pending (${orders.length})`],
          ['confirmed', 'Ready to Ship'],
          ['shipped', 'Shipped'],
          ['cancelled', 'Cancelled'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key as OrderStatusType | 'all')} style={pill(label, filter === key)}>
            {label}
          </button>
        ))}
      </section>

      <section style={{ background: '#fff', padding: 12, display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ color: '#4b5565', fontSize: 14 }}>Filter by:</span>
            {['SLA Status', 'Dispatch Date', 'Order Date'].map((f) => (
            <button key={f} style={{ height: 38, minWidth: 140, border: '1px solid #cfd8e3', background: '#fff', borderRadius: 4, color: '#4b5565', fontWeight: 700 }}>{f} v</button>
          ))}
        </div>
        <div style={{ display: 'flex', height: 38 }}>
          <select style={{ border: '1px solid #cfd8e3', borderRight: 0, borderRadius: '4px 0 0 4px', padding: '0 12px', color: '#4b5565', background: '#fff' }}>
            <option>SKU ID</option>
            <option>Order ID</option>
          </select>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders" style={{ width: 250, border: '1px solid #cfd8e3', borderRadius: '0 4px 4px 0', padding: '0 12px', outline: 'none' }} />
        </div>
      </section>

      <div style={{ padding: '22px 24px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 70, color: '#667085' }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ minHeight: 360, display: 'grid', placeItems: 'center', color: '#667085' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 76, lineHeight: 1 }}>▱</div>
              <h2 style={{ color: '#202631', fontSize: 18, fontWeight: 900 }}>No Orders</h2>
              <p style={{ marginTop: 6, fontSize: 13 }}>New orders will appear here once customers place them.</p>
            </div>
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1px solid #dfe6f0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead style={{ background: '#e8eef6' }}>
                <tr>
                  {['Order ID', 'Customer', 'Items', 'Amount', 'Payment', 'Status', 'Date'].map((h) => (
                    <th key={h} style={{ padding: 13, textAlign: 'left', color: '#202631', fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} style={{ borderTop: '1px solid #e5eaf1' }}>
                    <td style={{ padding: 13, fontWeight: 900 }}>#{order.id.slice(0, 8).toUpperCase()}</td>
                    <td style={{ padding: 13 }}>{order.customer_name}<br /><span style={{ color: '#667085' }}>{order.customer_email}</span></td>
                    <td style={{ padding: 13 }}>{JSON.parse(order.items || '[]').length}</td>
                    <td style={{ padding: 13, fontWeight: 900 }}>Rs. {order.total.toLocaleString('en-IN')}</td>
                    <td style={{ padding: 13 }}>{order.payment_method.toUpperCase()}</td>
                    <td style={{ padding: 13 }}>
                      <select value={order.order_status} disabled={updating === order.id} onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatusType)} style={{ height: 34, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 8px' }}>
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: 13, color: '#667085' }}>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
