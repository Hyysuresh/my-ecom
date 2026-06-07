'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { fetchAllProducts, type Product } from '@/lib/api';

function getStorefrontImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `http://localhost:3000${url}`;
  return `http://localhost:3000/${url}`;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchAllProducts({ limit: 100, category: category || undefined, search: search || undefined })
      .then((res) => setProducts(res.data))
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div>
      <header style={{ background: '#fff', borderBottom: '1px solid #dfe6f0', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Inventory</h1>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>Inventory guide</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Catalog ID/Style ID/SKU ID" style={{ width: 300, height: 38, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }} />
          <Link href="/catalog-upload" style={{ height: 38, display: 'inline-flex', alignItems: 'center', background: '#0f766e', color: '#fff', borderRadius: 4, padding: '0 18px', textDecoration: 'none', fontWeight: 900 }}>Create Listing</Link>
        </div>
      </header>

      <section style={{ background: '#fff', borderBottom: '1px solid #dfe6f0' }}>
        {['Active', 'Activation Pending', 'Blocked', 'Paused'].map((tab, index) => (
          <button key={tab} style={{ height: 54, padding: '0 24px', border: 0, borderBottom: index === 0 ? '3px solid #0f766e' : '3px solid transparent', background: '#fff', color: index === 0 ? '#0f766e' : '#667085', fontWeight: 800 }}>
            {tab} ({index === 0 ? products.length : index === 2 ? 21 : 0})
          </button>
        ))}
      </section>

      <section style={{ background: '#fff', borderBottom: '1px solid #dfe6f0', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span>Filter by:</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ height: 38, minWidth: 170, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }}>
            <option value="">Select Category</option>
            <option value="jewelry">Jewelry</option>
            <option value="clothing">Clothing</option>
            <option value="makeup">Makeup</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span>Sort catalogs by:</span>
          <select style={{ height: 38, minWidth: 230, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }}>
            <option>Highest Estimated Orders</option>
            <option>Newest First</option>
            <option>Low Stock</option>
          </select>
        </div>
      </section>

      <div style={{ padding: '26px 24px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#667085' }}>Loading inventory...</div>
        ) : products.length === 0 ? (
          <div style={{ minHeight: 360, display: 'grid', placeItems: 'center', color: '#667085' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 78, height: 78, margin: '0 auto 10px', border: '2px solid #98a2b3', borderRadius: 12, display: 'grid', placeItems: 'center', color: '#98a2b3', fontWeight: 900 }}>IN</div>
              <h2 style={{ color: '#202631', fontWeight: 900 }}>No Listings</h2>
              <p style={{ marginTop: 4, fontSize: 13 }}>Create a listing from Listing Studio. Active products will appear here.</p>
            </div>
          </div>
        ) : (
          <div style={{ background: '#fff', border: '1px solid #dfe6f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead style={{ background: '#e8eef6' }}>
                <tr>
                  {['Catalog', 'Category', 'Price', 'Stock', 'Status', 'Action'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: 13, color: '#202631', fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderTop: '1px solid #e5eaf1' }}>
                    <td style={{ padding: 13, display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div style={{ width: 48, height: 58, position: 'relative', background: '#eef2f8', borderRadius: 4, overflow: 'hidden' }}>
                        <Image src={getStorefrontImageUrl(p.image)} alt={p.name} fill style={{ objectFit: 'cover' }} unoptimized />
                      </div>
                      <div>
                        <p style={{ fontWeight: 900, color: '#202631' }}>{p.name}</p>
                        <p style={{ color: '#667085', fontSize: 12 }}>Product ID: {p.id.slice(0, 8)}</p>
                      </div>
                    </td>
                    <td style={{ padding: 13, textTransform: 'capitalize' }}>{p.category}</td>
                    <td style={{ padding: 13, fontWeight: 900 }}>Rs. {p.price.toLocaleString('en-IN')}</td>
                    <td style={{ padding: 13 }}>{p.stock}</td>
                    <td style={{ padding: 13 }}>{p.stock === 0 ? 'Out of Stock' : p.stock < 10 ? 'Low Stock' : 'Active'}</td>
                    <td style={{ padding: 13 }}><Link href="/catalog-upload" style={{ color: '#0f766e', fontWeight: 900 }}>Edit Listing</Link></td>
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
