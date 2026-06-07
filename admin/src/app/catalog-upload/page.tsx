'use client';

import { type CSSProperties, FormEvent, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { createProduct, uploadProductImage, type ProductFormData } from '@/lib/api';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const inputStyle: CSSProperties = {
  height: 42,
  border: '1px solid #cfd8e3',
  borderRadius: 6,
  padding: '0 14px',
  color: '#202631',
  background: '#fff',
  outline: 'none',
  width: '100%',
};

const labelStyle: CSSProperties = {
  color: '#475467',
  fontSize: 13,
  fontWeight: 800,
  display: 'grid',
  gap: 7,
};

export default function CatalogUploadPage() {
  const [mode, setMode] = useState<'overview' | 'single'>('overview');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<ProductFormData>({
    name: '',
    description: '',
    price: 0,
    old_price: undefined,
    category: 'clothing',
    image: '',
    alt_image: '',
    badge: '',
    sizes: '',
    stock: 0,
  });

  const syncFormImages = (nextImages: string[]) => {
    setForm((prev) => ({
      ...prev,
      image: nextImages[0] || '',
      alt_image: nextImages[1] || nextImages[0] || '',
    }));
  };

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const currentSlots = 9 - images.length;
    if (currentSlots <= 0) {
      toast.error('Maximum 9 images allowed.');
      return;
    }

    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, currentSlots)) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          toast.error(`${file.name} is not supported.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 5MB.`);
          continue;
        }
        const dataUrl = await fileToDataUrl(file);
        const res = await uploadProductImage({ fileName: file.name, dataUrl });
        uploaded.push(res.url);
      }

      const nextImages = [...images, ...uploaded];
      setImages(nextImages);
      syncFormImages(nextImages);
      if (uploaded.length) toast.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    const nextImages = images.filter((img) => img !== url);
    setImages(nextImages);
    syncFormImages(nextImages);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name || !form.description || !form.price || images.length === 0) {
      toast.error('Complete title, description, price and at least one image.');
      return;
    }
    try {
      await createProduct({ ...form, image: images[0], alt_image: images[1] || images[0], gallery_images: images });
      toast.success('Listing submitted successfully');
      setMode('overview');
    } catch {
      toast.error('Listing submit failed');
    }
  };

  if (mode === 'single') {
    return (
      <div style={{ paddingBottom: 88 }}>
        <header style={{ height: 60, background: '#fff', borderBottom: '1px solid #dfe6f0', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button onClick={() => setMode('overview')} style={{ border: 0, background: 'transparent', fontSize: 28, color: '#4b5565', cursor: 'pointer' }}>{'<'}</button>
            <div>
              <h1 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Create Product Listing</h1>
              <p style={{ color: '#667085', fontSize: 12 }}>Surmuk multi-channel seller studio</p>
            </div>
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#4b5565' }}>Listing quality checklist</span>
        </header>

        <section style={{ background: '#fff', padding: '14px 24px', borderBottom: '1px solid #dfe6f0', display: 'flex', gap: 18, alignItems: 'center' }}>
          <div style={{ borderBottom: '3px solid #4d31d8', padding: '0 12px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
            {images[0] && (
              <div style={{ width: 48, height: 58, position: 'relative', borderRadius: 6, overflow: 'hidden' }}>
                <Image src={`http://localhost:3000${images[0]}`} alt="Product" fill style={{ objectFit: 'cover' }} unoptimized />
              </div>
            )}
            <span style={{ color: '#4d31d8', fontWeight: 900 }}>Product 1</span>
          </div>
          <label style={{ height: 42, display: 'inline-flex', alignItems: 'center', gap: 12, color: '#4d31d8', fontWeight: 900, cursor: 'pointer' }}>
            <span style={{ width: 40, height: 40, border: '1px dashed #b6a8ff', borderRadius: 6, display: 'grid', placeItems: 'center', fontSize: 25 }}>+</span>
            Add More Images
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading} onChange={(e) => uploadFiles(e.target.files)} />
          </label>
        </section>

        <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 390px', gap: 16, padding: '12px 24px 0' }}>
          <main style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
            <h2 style={{ color: '#202631', fontSize: 18, fontWeight: 900 }}>Listing Details</h2>
            <div style={{ marginTop: 16, background: '#eef7ff', borderLeft: '4px solid #0ea5e9', padding: 14, color: '#435366', fontSize: 14 }}>
              Build a marketplace-ready SKU with pricing, stock, media and searchable product attributes.
            </div>

            <h3 style={{ marginTop: 28, color: '#4b5565', fontSize: 15, fontWeight: 900, borderBottom: '1px solid #dfe6f0', paddingBottom: 10 }}>Offer, Size and Inventory</h3>
            <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 34px' }}>
              <label style={labelStyle}>Category<select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProductFormData['category'] })}><option value="clothing">Clothing</option><option value="jewelry">Jewelry</option><option value="makeup">Makeup</option></select></label>
              <label style={labelStyle}>HSN Code<select style={inputStyle}><option>Select</option><option>6204</option><option>7113</option><option>3304</option></select></label>
              <label style={labelStyle}>Product Name *<input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter product name" /></label>
              <label style={labelStyle}>Sizes<input style={inputStyle} value={form.sizes ?? ''} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" /></label>
              <label style={labelStyle}>Catalog Price *<input style={inputStyle} type="number" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="Price" /></label>
              <label style={labelStyle}>Stock *<input style={inputStyle} type="number" value={form.stock || ''} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} placeholder="Stock" /></label>
            </div>

            <h3 style={{ marginTop: 32, color: '#4b5565', fontSize: 15, fontWeight: 900, borderBottom: '1px solid #dfe6f0', paddingBottom: 10 }}>Product Attributes</h3>
            <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px 34px' }}>
              {['Color', 'Fabric', 'Fit/Shape', 'Generic Name', 'Net Quantity', 'Country of Origin'].map((field) => (
                <label key={field} style={labelStyle}>{field}<input style={inputStyle} placeholder="Select or enter" /></label>
              ))}
              <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>Description *<textarea style={{ ...inputStyle, height: 110, paddingTop: 12 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Enter a concise product description" /></label>
            </div>
          </main>

          <aside style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div style={{ background: '#fff', padding: 18, borderRadius: 8 }}>
              <div style={{ background: '#ecfeff', border: '1px solid #67e8f9', borderRadius: 6, padding: 12, fontSize: 13, color: '#155e75' }}>Quality checks help your listing perform better across marketplace channels.</div>
              <h3 style={{ marginTop: 18, fontWeight: 900 }}>Image Standards <span style={{ float: 'right', color: '#4d31d8', fontSize: 13 }}>View guide</span></h3>
              {['Primary image should be clear and front-facing', 'Avoid watermarks, text, price tags or marketplace logos', 'Add back, close-up, fabric and styling images'].map((item, index) => (
                <p key={item} style={{ marginTop: 14, color: '#4b5565', fontSize: 13 }}><b style={{ color: '#4d31d8' }}>{index + 1}</b> {item}</p>
              ))}
            </div>

            <div style={{ background: '#fff', padding: 18, borderRadius: 8 }}>
              <h3 style={{ fontWeight: 900 }}>Product Media <span style={{ color: '#667085', fontSize: 12 }}>({images.length}/9)</span></h3>
              <p style={{ marginTop: 4, color: '#667085', fontSize: 12 }}>First image is primary. Second image is hover. Others are gallery.</p>
              <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {images.map((img, index) => (
                  <div key={img} style={{ position: 'relative' }}>
                    <div style={{ width: '100%', aspectRatio: '4 / 5', position: 'relative', borderRadius: 6, overflow: 'hidden', border: index === 0 ? '2px solid #4d31d8' : '1px solid #dfe6f0' }}>
                      <Image src={`http://localhost:3000${img}`} alt={`Product image ${index + 1}`} fill style={{ objectFit: 'cover' }} unoptimized />
                    </div>
                    <button type="button" onClick={() => removeImage(img)} style={{ position: 'absolute', top: -7, right: -7, width: 22, height: 22, borderRadius: '50%', border: 0, background: '#1f2937', color: '#fff', cursor: 'pointer' }}>x</button>
                    <p style={{ marginTop: 4, color: index === 0 ? '#4d31d8' : '#667085', fontSize: 11, fontWeight: 800 }}>{index === 0 ? 'Primary' : index === 1 ? 'Hover' : `Gallery ${index + 1}`}</p>
                  </div>
                ))}
                {images.length < 9 && (
                  <label style={{ aspectRatio: '4 / 5', border: '1px dashed #a99cf7', borderRadius: 6, display: 'grid', placeItems: 'center', color: '#4d31d8', cursor: 'pointer', textAlign: 'center', fontWeight: 900, opacity: uploading ? 0.6 : 1 }}>
                    +<br />Add
                    <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading} onChange={(e) => uploadFiles(e.target.files)} />
                  </label>
                )}
              </div>
            </div>
          </aside>

          <div style={{ position: 'fixed', left: 264, right: 0, bottom: 0, height: 68, background: '#fff', borderTop: '1px solid #dfe6f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
            <button type="button" onClick={() => setMode('overview')} style={{ height: 38, border: '1px solid #aeb8c5', background: '#fff', borderRadius: 5, padding: '0 18px', fontWeight: 900 }}>Discard Listing</button>
            <div style={{ display: 'flex', gap: 16 }}>
              <button type="button" style={{ height: 38, border: '1px solid #4d31d8', background: '#fff', color: '#4d31d8', borderRadius: 5, padding: '0 20px', fontWeight: 900 }}>Save Draft</button>
              <button type="submit" style={{ height: 38, border: 0, background: '#4d31d8', color: '#fff', borderRadius: 5, padding: '0 24px', fontWeight: 900 }}>Publish Listing</button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <header style={{ height: 54, background: '#fff', borderBottom: '1px solid #dfe6f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' }}>
        <h1 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Catalog Studio</h1>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>Knowledge base</span>
          <button style={{ height: 34, border: '1px solid #ddd6ff', background: '#fff', color: '#4d31d8', borderRadius: 6, padding: '0 14px', fontWeight: 900 }}>Seller Help</button>
        </div>
      </header>

      <div style={{ padding: 24, display: 'grid', gap: 22 }}>
        <section style={{ background: 'linear-gradient(90deg,#eef7ff,#fff7ed)', border: '1px solid #dbeafe', borderRadius: 10, minHeight: 104, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 86, height: 70, background: '#fff', borderRadius: 10, display: 'grid', placeItems: 'center', color: '#0f766e', fontWeight: 900 }}>Listing<br />Score</div>
            <div>
              <h2 style={{ color: '#202631', fontSize: 22, fontWeight: 900 }}>Create richer listings for Surmuk and marketplace channels</h2>
              <p style={{ marginTop: 6, color: '#667085' }}>Upload multiple images, set inventory, improve content quality and publish faster.</p>
            </div>
          </div>
          <button style={{ background: '#0f766e', color: '#fff', border: 0, borderRadius: 6, padding: '12px 20px', fontWeight: 900 }}>Improve Listings</button>
        </section>

        <section style={{ background: '#fff', padding: 18, borderRadius: 8 }}>
          <p style={{ color: '#4b5565', fontSize: 13 }}>Choose a workflow that matches your catalog size.</p>
          <div style={{ marginTop: 10, display: 'flex', gap: 16 }}>
            <button style={{ background: '#0f172a', color: '#fff', border: 0, borderRadius: 5, height: 38, padding: '0 18px', fontWeight: 900 }}>Bulk Upload</button>
            <button onClick={() => setMode('single')} style={{ background: '#fff', color: '#4d31d8', border: '1px solid #4d31d8', borderRadius: 5, height: 38, padding: '0 18px', fontWeight: 900 }}>Create Single Listing</button>
          </div>
          <h3 style={{ marginTop: 24, color: '#202631', fontWeight: 900 }}>Overview</h3>
          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(3, 178px)' }}>
            {['Total Listings|21', 'Bulk Uploads|0', 'Single Listings|21'].map((item) => {
              const [label, value] = item.split('|');
              return <div key={label} style={{ border: '1px solid #dfe6f0', padding: 16 }}><p style={{ color: '#98a2b3', fontSize: 12 }}>{label}</p><p style={{ marginTop: 6, color: '#202631', fontSize: 22, fontWeight: 900 }}>{value}</p></div>;
            })}
          </div>
        </section>

        <section style={{ background: '#fff', borderRadius: 8 }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #dfe6f0' }}>
            {['Upload Queue (0)', 'Published Listings (21)', 'QC Review (0)', 'Drafts (0)'].map((tab, i) => (
              <button key={tab} style={{ height: 48, border: 0, borderBottom: i === 1 ? '3px solid #4d31d8' : '3px solid transparent', background: '#fff', padding: '0 18px', color: i === 1 ? '#4d31d8' : '#667085', fontWeight: 900 }}>{tab}</button>
            ))}
          </div>
          <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between' }}>
            <select style={{ height: 34, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }}><option>Select Category</option></select>
            <input placeholder="Search by SKU, style ID or file ID" style={{ height: 34, width: 270, border: '1px solid #cfd8e3', borderRadius: 4, padding: '0 12px' }} />
          </div>
          <div style={{ margin: '0 16px 16px', background: '#ecfeff', border: '1px solid #67e8f9', borderRadius: 6, padding: 12, fontSize: 13, color: '#155e75' }}>Tip: Add 4 or more clean images to improve listing confidence score.</div>
        </section>
      </div>
    </div>
  );
}
