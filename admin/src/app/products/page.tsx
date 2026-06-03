'use client';
// ============================================================
// app/products/page.tsx  —  Surmuk Admin — Products Manager
//
// Products Inventory control manager.
// Features: Dynamic storefront image url resolving (to fix 404),
// filter search rows, modal details form grids.
// ============================================================

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import {
  fetchAllProducts, createProduct, updateProduct, deleteProduct,
  type Product, type ProductFormData,
} from '@/lib/api';

function formatINR(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

// Map relative image paths to storefront origin to prevent 404s
function getStorefrontImageUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `http://localhost:3000${url}`;
  return `http://localhost:3000/${url}`;
}

const EMPTY_FORM: ProductFormData = {
  name: '', description: '', price: 0, old_price: undefined,
  category: 'jewelry', image: '', alt_image: '', badge: '',
  sizes: '', shades: '', stock: 0,
};

// ── Product Form Modal ──────────────────────────────────────────────────────────
function ProductModal({
  product, onClose, onSaved,
}: { product: Product | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState<ProductFormData>(() => {
    if (!product) return EMPTY_FORM;
    const sizes = product.sizes ? (JSON.parse(product.sizes) as string[]).join(', ') : '';
    return {
      name: product.name, description: product.description,
      price: product.price, old_price: product.old_price ?? undefined,
      category: product.category, image: product.image,
      alt_image: product.alt_image, badge: product.badge ?? '',
      sizes, shades: '', stock: product.stock,
    };
  });
  const [saving, setSaving] = useState(false);

  const update = (key: keyof ProductFormData, value: string | number) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.price || !form.image || !form.alt_image) {
      toast.error('Required fields are missing.'); return;
    }
    setSaving(true);
    try {
      if (isEdit && product) {
        await updateProduct(product.id, form);
        toast.success('Product details synced successfully!');
      } else {
        await createProduct(form);
        toast.success('New product created in inventory!');
      }
      onSaved();
      onClose();
    } catch {
      toast.error('Operation failed. Check backend terminal logs.');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    background: '#0D1117', border: '1px solid #30363D', color: '#E6EDF3',
    padding: '0.625rem 0.875rem', borderRadius: '6px', width: '100%',
    fontFamily: "'Outfit', sans-serif", fontSize: '0.85rem', outline: 'none',
  };
  const labelStyle = {
    display: 'block', fontSize: '0.72rem', fontWeight: 650,
    color: '#8B949E', marginBottom: '0.4rem', letterSpacing: '0.05em',
    textTransform: 'uppercase' as const
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      
      {/* Box */}
      <div className="relative bg-[#161B22] border border-[#30363D] rounded-xl w-full max-w-[620px] max-h-[90vh] overflow-y-auto z-10 shadow-2xl animate-scale-in">
        <div className="p-5 border-b border-[#21262D] flex justify-between items-center bg-[#0D1117]/30">
          <div>
            <h2 className="color-[#E6EDF3] font-bold text-base leading-tight">
              {isEdit ? 'Sync Product Inventory' : 'Add New Product Listing'}
            </h2>
            <p className="text-[0.65rem] text-[#8B949E] uppercase tracking-wider mt-0.5">Surmuk Database Controller</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center border border-white/10 text-[#8B949E] hover:bg-white/5 cursor-pointer text-lg font-bold">×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5.5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label style={labelStyle}>Product Title *</label>
              <input style={inputStyle} value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Moonlight Pearl Necklace" required />
            </div>
            <div className="sm:col-span-2">
              <label style={labelStyle}>Detailed Description *</label>
              <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Crafted using 18k gold vermeil..." required />
            </div>
            <div>
              <label style={labelStyle}>Catalog Price (₹) *</label>
              <input style={inputStyle} type="number" value={form.price || ''} onChange={e => update('price', Number(e.target.value))} placeholder="12500" required min={0} />
            </div>
            <div>
              <label style={labelStyle}>Strike-through Price (₹)</label>
              <input style={inputStyle} type="number" value={form.old_price ?? ''} onChange={e => update('old_price', Number(e.target.value))} placeholder="16500" min={0} />
            </div>
            <div>
              <label style={labelStyle}>Category Department *</label>
              <select style={inputStyle} value={form.category} onChange={e => update('category', e.target.value as ProductFormData['category'])} className="cursor-pointer">
                <option value="jewelry">Jewelry</option>
                <option value="clothing">Clothing</option>
                <option value="makeup">Makeup</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Stock Inventory</label>
              <input style={inputStyle} type="number" value={form.stock || ''} onChange={e => update('stock', Number(e.target.value))} placeholder="50" min={0} />
            </div>
            <div className="sm:col-span-2">
              <label style={labelStyle}>Primary Image (Storefront Relative URL) *</label>
              <input style={inputStyle} value={form.image} onChange={e => update('image', e.target.value)} placeholder="/assets/product_clothing_1.png" required />
            </div>
            <div className="sm:col-span-2">
              <label style={labelStyle}>Hover Alternate Image URL *</label>
              <input style={inputStyle} value={form.alt_image} onChange={e => update('alt_image', e.target.value)} placeholder="/assets/product_clothing_2.png" required />
            </div>
            <div>
              <label style={labelStyle}>Promo Badge (optional)</label>
              <input style={inputStyle} value={form.badge ?? ''} onChange={e => update('badge', e.target.value)} placeholder="e.g. Best Seller" />
            </div>
            <div>
              <label style={labelStyle}>Available Sizes (comma-separated)</label>
              <input style={inputStyle} value={form.sizes ?? ''} onChange={e => update('sizes', e.target.value)} placeholder="XS, S, M, L, XL" />
            </div>
          </div>
          
          <div className="flex gap-2.5 justify-end pt-3 border-t border-white/5 mt-2">
            <button type="button" onClick={onClose} className="admin-btn admin-btn-secondary py-2 text-xs">
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn-primary py-2 text-xs bg-[#7C3AED]" disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>
              {saving ? 'Syncing…' : isEdit ? 'Update Details' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Products Page ──────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [products,    setProducts]    = useState<Product[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showModal,   setShowModal]   = useState(false);
  const [deleteId,    setDeleteId]    = useState<string | null>(null);
  const [search,      setSearch]      = useState('');
  const [catFilter,   setCatFilter]   = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetchAllProducts({ limit: 100, search: search || undefined, category: catFilter || undefined });
      setProducts(res.data);
    } catch {
      toast.error('Failed to query catalog inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, [search, catFilter]);

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      toast.success('Product listings updated successfully.');
      setDeleteId(null);
      loadProducts();
    } catch {
      toast.error('Failed to change product active parameters.');
    }
  };

  const openAdd  = () => { setEditProduct(null); setShowModal(true); };
  const openEdit = (p: Product) => { setEditProduct(p); setShowModal(true); };

  return (
    <div className="space-y-6 animate-in">
      
      {/* Header Row */}
      <div className="flex justify-between items-center border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#E6EDF3]">Products Catalog</h1>
          <p className="text-xs text-[#8B949E] mt-1">{products.length} products listed in active listings.</p>
        </div>
        <button className="admin-btn admin-btn-primary bg-[#7C3AED] text-xs py-2 px-4.5 font-semibold" onClick={openAdd}>
          + Create Product
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex gap-3 flex-wrap">
        <input
          className="admin-input text-xs" style={{ maxWidth: '240px' }}
          placeholder="Search listings name…" value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="admin-select text-xs cursor-pointer" style={{ maxWidth: '180px' }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          <option value="jewelry">Jewelry</option>
          <option value="clothing">Clothing</option>
          <option value="makeup">Makeup</option>
        </select>
      </div>

      {/* Datagrid Table */}
      <div className="admin-card overflow-hidden p-0 border border-white/5">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#8B949E] flex flex-col items-center justify-center gap-2">
            <div className="w-6 h-6 border-2 border-transparent border-t-[#7C3AED] rounded-full animate-spin" />
            Scanning database entries…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  {['Thumbnail', 'Product Details', 'Category', 'Unit Price', 'Compare Price', 'Stock Level', 'Visibility', 'Inventory Actions'].map(h => (
                    <th key={h} className="text-left font-semibold text-[0.68rem] tracking-wider text-[#8B949E] uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-white/[0.01]">
                    <td className="align-middle">
                      <div className="relative w-11 h-14 rounded-md border border-white/5 bg-[#21262D] overflow-hidden">
                        <Image 
                          src={getStorefrontImageUrl(p.image)} 
                          alt={p.name} 
                          fill 
                          className="object-cover" 
                          sizes="44px" 
                          unoptimized 
                        />
                      </div>
                    </td>
                    <td className="max-w-[200px] align-middle">
                      <p className="color-[#E6EDF3] font-semibold text-xs truncate">{p.name}</p>
                      {p.badge && (
                        <span className="text-[0.62rem] font-bold text-[#7C3AED] mt-1.5 inline-block uppercase tracking-wider font-mono">
                          ✦ {p.badge}
                        </span>
                      )}
                    </td>
                    <td className="align-middle">
                      <span className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-full capitalize"
                        style={{ background: 'rgba(124,58,237,0.12)', color: '#A78BFA' }}
                      >
                        {p.category}
                      </span>
                    </td>
                    <td className="font-bold text-xs text-[#E6EDF3] align-middle">{formatINR(p.price)}</td>
                    <td className="text-xs text-[#8B949E] align-middle">
                      {p.old_price ? <s>{formatINR(p.old_price)}</s> : '—'}
                    </td>
                    <td className="align-middle">
                      <span className={`text-xs font-mono font-bold ${p.stock < 10 ? 'text-red-400' : 'text-[#E6EDF3]'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="align-middle">
                      <span className="text-[0.68rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
                        style={{
                          background: p.is_active ? 'rgba(16,185,129,0.06)' : 'rgba(239,68,68,0.06)',
                          color: p.is_active ? '#34D399' : '#F87171',
                          borderColor: p.is_active ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                        }}
                      >
                        {p.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="align-middle">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="text-[0.72rem] tracking-wider uppercase font-bold py-1 px-3 border border-[#30363D] bg-[#1C2333] hover:border-[#7C3AED] hover:text-[#A78BFA] transition-colors cursor-pointer text-[#8B949E]"
                        >
                          Sync
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="text-[0.72rem] tracking-wider uppercase font-bold py-1 px-3 border border-[#30363D] bg-[#1C2333] hover:border-red-500/40 hover:text-red-400 transition-colors cursor-pointer text-[#8B949E]"
                        >
                          Hide
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-xs text-[#8B949E]">
                      No product listings match your active filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-[#161B22] border border-[#30363D] rounded-xl p-6.5 max-w-[380px] w-full text-center shadow-2xl animate-scale-in z-10">
            <p className="text-3xl mb-2">⚠️</p>
            <h3 className="color-[#E6EDF3] font-bold text-base mb-1.5">Hide Product from Catalog?</h3>
            <p className="text-xs text-[#8B949E] leading-relaxed mb-6">
              The product will be hidden from customer catalogs on port 3000, but order details and records are preserved.
            </p>
            <div className="flex gap-2.5 justify-center">
              <button onClick={() => setDeleteId(null)} className="admin-btn admin-btn-secondary text-xs bg-transparent py-2">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="admin-btn admin-btn-danger text-xs bg-red-600 text-white hover:bg-red-500 border-none py-2 font-semibold">Confirm Hide</button>
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showModal && (
        <ProductModal product={editProduct} onClose={() => setShowModal(false)} onSaved={loadProducts} />
      )}
    </div>
  );
}
