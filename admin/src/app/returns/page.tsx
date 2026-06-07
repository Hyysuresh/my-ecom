'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { fetchAllProducts, type Product } from '@/lib/api';

function getStorefrontImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `http://localhost:3000${url}`;
  return `http://localhost:3000/${url}`;
}

export default function ReturnsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchAllProducts({ limit: 1 }).then((res) => setProducts(res.data)).catch(() => undefined);
  }, []);

  const product = products[0];

  return (
    <div>
      <header style={{ height: 58, background: '#fff', borderBottom: '1px solid #dfe6f0', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Returns Control Center</h1>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>Returns guide</span>
          <input placeholder="Search by Order ID, SKU or AWB Number" style={{ width: 320, height: 40, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }} />
        </div>
      </header>

      <nav style={{ height: 44, background: '#fff', borderBottom: '1px solid #dfe6f0' }}>
        {['Overview', 'Return Tracking', 'Claim Tracking'].map((tab, index) => (
          <button key={tab} style={{ height: 44, border: 0, borderBottom: index === 0 ? '3px solid #0f766e' : '3px solid transparent', background: '#fff', color: index === 0 ? '#0f766e' : '#202631', padding: '0 24px', fontWeight: 800 }}>
            {tab}
          </button>
        ))}
      </nav>

      <div style={{ padding: 24, display: 'grid', gap: 22 }}>
        <section>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            <h2 style={{ color: '#202631', fontSize: 18, fontWeight: 900 }}>Summary</h2>
            <button style={{ border: 0, background: '#fff', color: '#0f766e', fontWeight: 800 }}>Last 1 Month v</button>
            <span style={{ background: '#ecfeff', color: '#0f766e', borderRadius: 999, padding: '5px 10px', fontSize: 12, fontWeight: 800 }}>20 Apr'26 - 17 May'26</span>
          </div>
          <div style={{ marginTop: 18, background: '#fff', border: '1px solid #dfe6f0', borderRadius: 6, padding: 16 }}>
            <p style={{ color: '#202631', fontWeight: 800 }}>Return health and claim eligibility</p>
            <div style={{ marginTop: 14, background: '#ecfeff', border: '1px solid #67e8f9', borderRadius: 6, padding: 12, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span>Better photos, packaging and dispatch hygiene reduce RTO disputes.</span>
              <b style={{ color: '#0f766e' }}>Open Checklist</b>
            </div>
          </div>
        </section>

        <section>
          <h2 style={{ color: '#202631', fontSize: 18, fontWeight: 900 }}>Product Performance <span style={{ background: '#ecfeff', color: '#0f766e', borderRadius: 999, padding: '5px 10px', fontSize: 12 }}>20 Apr'26 - 17 May'26</span></h2>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span>Filter by:</span>
              <button style={{ height: 38, border: '1px solid #cfd8e3', background: '#fff', borderRadius: 4, padding: '0 18px' }}>Category v</button>
              <button style={{ height: 38, border: '1px solid #cfd8e3', background: '#fff', borderRadius: 4, padding: '0 18px' }}>Performance v</button>
            </div>
            <div>Sort by: <button style={{ height: 38, border: '1px solid #cfd8e3', background: '#fff', borderRadius: 4, padding: '0 18px' }}>Most Recent Order v</button></div>
          </div>
          <div style={{ marginTop: 8, background: '#fff', border: '1px solid #dfe6f0', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead style={{ background: '#e8eef6' }}>
                <tr>
                  {['Product Details', 'Orders Delivered', 'Customer Return', 'Action', 'What Changed'].map((h) => <th key={h} style={{ padding: 12, textAlign: 'left' }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: 12, display: 'flex', gap: 10 }}>
                    {product && <div style={{ width: 50, height: 56, position: 'relative' }}><Image src={getStorefrontImageUrl(product.image)} alt={product.name} fill style={{ objectFit: 'cover' }} unoptimized /></div>}
                    <div><b>{product?.name || 'Pure Cotton Anarkali Kurta & Trouser With Dupatta'}</b><br /><span style={{ color: '#667085' }}>Product ID: {product?.id.slice(0, 8) || '539059463'}</span><br /><span style={{ color: '#667085' }}>Category: Women</span></div>
                  </td>
                  <td style={{ padding: 12 }}>0</td>
                  <td style={{ padding: 12 }}>0.00%<br /><span style={{ color: '#98a2b3' }}>0 Returns</span></td>
                  <td style={{ padding: 12 }}><button style={{ height: 36, border: '1px solid #aeb8c5', background: '#fff', borderRadius: 4, padding: '0 28px', fontWeight: 900 }}>View Details</button></td>
                  <td style={{ padding: 12 }}>N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
