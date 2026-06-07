'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/types';
import { useCartStore } from '@/store/cart';
import toast from 'react-hot-toast';

interface SpringSummerSectionProps {
  products: Product[];
  loading: boolean;
}

function parseJsonArray<T>(value: string | null | undefined): T[] {
  if (!value) return [];
  try {
    return JSON.parse(value) as T[];
  } catch {
    return [];
  }
}

export default function SpringSummerSection({ products, loading }: SpringSummerSectionProps) {
  const { addItem, openCart } = useCartStore();

  return (
    <section style={{ background: '#FAF7F4', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
      
      {/* Inject hover and custom styles for ByShree section */}
      <style dangerouslySetInnerHTML={{ __html: `
        .shree-arrow {
          transition: all 0.3s ease !important;
        }
        .shree-arrow:hover {
          background-color: #1A1816 !important;
          color: #fff !important;
          border-color: #1A1816 !important;
          transform: translateY(-50%) scale(1.1) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
        }
        .shree-scroll-container::-webkit-scrollbar {
          display: none;
        }
        .shree-card {
          transition: transform 0.3s ease !important;
        }
        .shree-card:hover {
          transform: translateY(-4px) !important;
        }
      `}} />

      {/* Heading */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
        <h2 style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 26,
          fontWeight: 300,
          color: '#1A1816',
          margin: 0,
          letterSpacing: '0.18em',
          textTransform: 'uppercase'
        }}>
          SPRING SUMMER 26
        </h2>
      </div>

      {/* Carousel wrapper */}
      <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

        {/* Left Arrow */}
        <button
          id="shree-prev"
          onClick={() => {
            const el = document.getElementById('shree-scroll');
            if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
          }}
          className="shree-arrow"
          style={{
            position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
            color: '#333',
          }}
          aria-label="Previous Clothes"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Right Arrow */}
        <button
          id="shree-next"
          onClick={() => {
            const el = document.getElementById('shree-scroll');
            if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
          }}
          className="shree-arrow"
          style={{
            position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
            color: '#333',
          }}
          aria-label="Next Clothes"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Scrollable product row */}
        <div
          id="shree-scroll"
          className="shree-scroll-container"
          style={{
            display: 'flex',
            gap: 16,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            paddingLeft: 48,
            paddingRight: 48,
            paddingBottom: 12,
          }}
        >
          {loading
            ? [...Array(6)].map((_, i) => (
                <div key={i} style={{ flexShrink: 0, width: 280 }}>
                  <div style={{ width: '100%', aspectRatio: '3/4', background: '#f0ebe4', borderRadius: 0 }} />
                  <div style={{ height: 14, background: '#f0ebe4', margin: '14px 0 6px', width: '80%' }} />
                  <div style={{ height: 12, background: '#f0ebe4', width: '40%' }} />
                </div>
              ))
            : products.filter(p => p.category === 'clothing').map((p) => {
                const discount = p.old_price
                  ? Math.round(((p.old_price - p.price) / p.old_price) * 100)
                  : 0;

                return (
                  <div
                    key={p.id}
                    className="shree-card"
                    style={{
                      flexShrink: 0,
                      width: 280,
                      position: 'relative',
                    }}
                  >
                    {/* Product Image Container */}
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '3/4',
                      background: '#FAF7F4', // Warm cream background
                      overflow: 'hidden',
                    }}>
                      {/* Red Save Badge top-left */}
                      {discount > 0 && (
                        <div style={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          zIndex: 5,
                          background: '#C41030',
                          color: '#fff',
                          fontSize: 10,
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '3px 8px',
                          letterSpacing: '0.05em',
                        }}>
                          SAVE {discount}%
                        </div>
                      )}

                      {/* Wishlist Heart Icon top-right */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toast.success(`Added ${p.name} to Wishlist!`);
                        }}
                        style={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          zIndex: 5,
                          background: 'rgba(255, 255, 255, 0.8)',
                          border: 'none',
                          borderRadius: '50%',
                          width: 32,
                          height: 32,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          color: '#333',
                          fontSize: 16,
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fff')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.8)')}
                      >
                        ♡
                      </button>

                      <Link href={`/product/${p.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          style={{ objectFit: 'cover' }}
                          unoptimized
                        />
                      </Link>

                      {/* Add Plus button bottom-right */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const sizes = parseJsonArray<string>(p.sizes);
                          addItem(p, sizes[0] ?? 'Standard');
                          openCart();
                          toast.success(`${p.name} added to cart!`);
                        }}
                        style={{
                          position: 'absolute',
                          bottom: 12,
                          right: 12,
                          zIndex: 5,
                          background: '#fff',
                          border: 'none',
                          width: 32,
                          height: 32,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          color: '#1A1816',
                          fontSize: 20,
                          fontWeight: 'light',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                        }}
                      >
                        +
                      </button>
                    </div>

                    {/* Info details */}
                    <Link href={`/product/${p.id}`} style={{ textDecoration: 'none', display: 'block', paddingTop: 12 }}>
                      <p style={{
                        fontSize: 13,
                        fontWeight: 400,
                        color: '#555',
                        margin: '0 0 4px',
                        fontFamily: 'Outfit, sans-serif',
                        lineHeight: 1.4,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {p.name}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#C41030', fontFamily: 'Outfit, sans-serif' }}>
                          Rs. {p.price.toLocaleString('en-IN')}.00
                        </span>
                        {p.old_price && (
                          <span style={{ fontSize: 12, color: '#999', textDecoration: 'line-through', fontFamily: 'Outfit, sans-serif' }}>
                            Rs. {p.old_price.toLocaleString('en-IN')}.00
                          </span>
                        )}
                      </div>
                    </Link>
                  </div>
                );
              })}
        </div>
      </div>

      {/* View All Button */}
      <Link href="/shop" style={{ textDecoration: 'none' }}>
        <button style={{
          display: 'block',
          margin: '32px auto 0',
          background: '#1A1816',
          color: '#fff',
          border: 'none',
          padding: '12px 40px',
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          transition: 'background-color 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C41030')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1A1816')}
        >
          View All
        </button>
      </Link>
    </section>
  );
}
