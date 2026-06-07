'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/types';
import { useCartStore } from '@/store/cart';
import toast from 'react-hot-toast';

interface RecommendedSectionProps {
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

export default function RecommendedSection({ products, loading }: RecommendedSectionProps) {
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const { addItem, openCart } = useCartStore();

  return (
    <section style={{ background: '#fff', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
      
      {/* Inject hover and animation styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .fab-arrow {
          transition: all 0.3s ease !important;
        }
        .fab-arrow:hover {
          background-color: #C41030 !important;
          color: #fff !important;
          border-color: #C41030 !important;
          transform: translateY(-50%) scale(1.1) !important;
          box-shadow: 0 4px 12px rgba(196, 16, 48, 0.3) !important;
        }
        .fab-scroll-container::-webkit-scrollbar {
          display: none;
        }
        .add-to-bag-btn {
          transform: translateY(100%);
          transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .product-card-wrap:hover .add-to-bag-btn {
          transform: translateY(0);
        }
      `}} />

      {/* Heading */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
        <h2 style={{
          fontFamily: 'Georgia, serif',
          fontSize: 26,
          fontWeight: 400,
          color: '#1A1816',
          margin: 0,
          fontStyle: 'italic',
          letterSpacing: '0.03em'
        }}>
          Recommended For You
        </h2>
        <div style={{ width: 48, height: 1.5, background: '#C41030', margin: '14px auto 0' }} />
      </div>

      {/* Carousel wrapper */}
      <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

        {/* Left Arrow */}
        <button
          id="fab-prev"
          onClick={() => {
            const el = document.getElementById('fab-scroll');
            if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
          }}
          className="fab-arrow"
          style={{
            position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            color: '#333',
          }}
          aria-label="Previous Products"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Right Arrow */}
        <button
          id="fab-next"
          onClick={() => {
            const el = document.getElementById('fab-scroll');
            if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
          }}
          className="fab-arrow"
          style={{
            position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            color: '#333',
          }}
          aria-label="Next Products"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Scrollable product row */}
        <div
          id="fab-scroll"
          className="fab-scroll-container"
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
                  <div style={{ width: '100%', aspectRatio: '3/4', background: '#f0ebe4', borderRadius: 8 }} />
                  <div style={{ height: 14, background: '#f0ebe4', borderRadius: 4, margin: '14px 0 6px', width: '80%' }} />
                  <div style={{ height: 12, background: '#f0ebe4', borderRadius: 4, width: '40%' }} />
                </div>
              ))
            : products.map((p) => {
                const discount = p.old_price
                  ? Math.round(((p.old_price - p.price) / p.old_price) * 100)
                  : 0;
                
                // Compute simple deterministic rating for style
                const mockRating = (3.8 + (p.name.charCodeAt(0) % 13) / 10).toFixed(1);
                const mockReviewsCount = (p.name.charCodeAt(1) * 3) + 12;

                return (
                  <div
                    key={p.id}
                    className="product-card-wrap"
                    style={{
                      flexShrink: 0,
                      width: 280,
                      position: 'relative',
                      transition: 'transform 0.3s ease',
                    }}
                    onMouseEnter={() => setHoveredProductId(p.id)}
                    onMouseLeave={() => setHoveredProductId(null)}
                  >
                    <Link
                      href={`/product/${p.id}`}
                      style={{ textDecoration: 'none', display: 'block' }}
                    >
                      {/* Product Image Container */}
                      <div style={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '3/4',
                        background: '#F5F0EA',
                        overflow: 'hidden',
                        borderRadius: 8,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        transition: 'box-shadow 0.3s ease',
                      }}>
                        {/* Premium Sale Badge */}
                        {discount > 20 && (
                          <div style={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                            zIndex: 5,
                            background: '#C41030',
                            color: '#fff',
                            fontSize: 9,
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            padding: '3px 8px',
                            borderRadius: 4,
                            letterSpacing: '0.05em',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                          }}>
                            Sale
                          </div>
                        )}

                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          style={{
                            objectFit: 'cover',
                            transition: 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                            transform: hoveredProductId === p.id ? 'scale(1.05)' : 'scale(1)'
                          }}
                          unoptimized
                        />

                        {/* Hover Add to Bag Overlay Button */}
                        <button
                          className="add-to-bag-btn"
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
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: 48,
                            background: '#C41030',
                            color: '#fff',
                            border: 'none',
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            zIndex: 6,
                            outline: 'none',
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                          </svg>
                          Add To Bag
                        </button>
                      </div>

                      {/* Info details */}
                      <div style={{ paddingTop: 14 }}>
                        {/* Dynamic Stars & Rating */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                          <span style={{ color: '#F5A623', fontSize: 13, letterSpacing: '-0.5px' }}>
                            {'★'.repeat(Math.round(parseFloat(mockRating)))}
                            {'☆'.repeat(5 - Math.round(parseFloat(mockRating)))}
                          </span>
                          <span style={{
                            fontSize: 11,
                            color: '#878078',
                            fontFamily: 'Outfit, sans-serif',
                            fontWeight: 500
                          }}>
                            {mockRating} ({mockReviewsCount})
                          </span>
                        </div>

                        <p style={{
                          fontSize: 15,
                          fontWeight: 500,
                          color: '#1A1816',
                          margin: '0 0 6px',
                          fontFamily: 'Outfit, sans-serif',
                          lineHeight: 1.4,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {p.name}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: '#1A1816', fontFamily: 'Outfit, sans-serif' }}>
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                          {p.old_price && (
                            <>
                              <span style={{ fontSize: 13, color: '#999', textDecoration: 'line-through', fontFamily: 'Outfit, sans-serif' }}>
                                M.R.P. ₹{p.old_price.toLocaleString('en-IN')}
                              </span>
                              <span style={{ fontSize: 12, color: '#C41030', fontWeight: 600, fontFamily: 'Outfit, sans-serif' }}>
                                ({discount}% Off)
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
