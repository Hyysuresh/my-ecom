'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const TRENDS_DATA = [
  { src: '/cat-activewear.png', brand: 'TRENDS ATHLEISURE', offer: 'UNDER ₹399*', href: '/shop?category=clothing' },
  { src: '/cat-westernwear.png', brand: 'YOUSTA CASUALS', offer: 'UNDER ₹499*', href: '/shop?category=clothing' },
  { src: '/cat-kurta.png', brand: 'AVAASA KURTA SETS', offer: 'UNDER ₹599*', href: '/shop?category=clothing' },
  { src: '/luxe-sequin.png', brand: 'AZORTE PARTY WEAR', offer: 'MIN. 70% OFF*', href: '/shop?category=clothing' },
  { src: '/cat-saree.png', brand: 'FUSION SAREES', offer: 'UNDER ₹1,499*', href: '/shop?category=clothing' },
  { src: '/luxe-bridesmaid.png', brand: 'RIYAASAT LEHENGAS', offer: 'UNDER ₹2,999*', href: '/shop?category=clothing' },
  { src: '/luxe-resort.png', brand: 'OUTHOUSE DRESSES', offer: 'MIN. 50% OFF*', href: '/shop?category=clothing' },
  { src: '/cat-indianwear.png', brand: 'VAAMIKA ETHNIC', offer: 'UNDER ₹799*', href: '/shop?category=clothing' },
  { src: '/cat-winterwear.png', brand: 'DNMX SWEATERS', offer: 'UNDER ₹999*', href: '/shop?category=clothing' },
  { src: '/cat-bags.png', brand: 'SURMUK BAGS', offer: 'MIN. 40% OFF*', href: '/shop?category=jewelry' }
];

export default function TopTrendsSection() {
  const [isTrendsPaused, setIsTrendsPaused] = useState(false);

  useEffect(() => {
    const el = document.getElementById('trends-scroll');
    if (!el || isTrendsPaused) return;

    const interval = setInterval(() => {
      const cardWidth = 316;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= maxScroll - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isTrendsPaused]);

  return (
    <section style={{ background: '#fff', padding: '48px 0 52px', borderBottom: '1px solid #f0ece6' }}>
      
      {/* Inject scroll styles for Top Trends */}
      <style dangerouslySetInnerHTML={{ __html: `
        .trends-arrow {
          transition: all 0.3s ease !important;
        }
        .trends-arrow:hover {
          background-color: #C41030 !important;
          color: #fff !important;
          border-color: #C41030 !important;
          transform: translateY(-50%) scale(1.1) !important;
          box-shadow: 0 4px 12px rgba(196, 16, 48, 0.3) !important;
        }
        .trends-scroll-container::-webkit-scrollbar {
          display: none;
        }
        .trend-card-img {
          transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1) !important;
        }
        .trend-card-wrap:hover .trend-card-img {
          transform: scale(1.06) !important;
        }
      `}} />

      {/* Heading */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 28px', textAlign: 'center' }}>
        <h2 style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 28,
          fontWeight: 800,
          color: '#1A1816',
          margin: 0,
          letterSpacing: '0.03em',
          textTransform: 'uppercase'
        }}>
          Top Trends
        </h2>
        <div style={{ width: 48, height: 2, background: '#C41030', margin: '14px auto 0' }} />
      </div>

      {/* Carousel wrapper */}
      <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>

        {/* Left Arrow */}
        <button
          id="trends-prev"
          onClick={() => {
            const el = document.getElementById('trends-scroll');
            if (el) el.scrollBy({ left: -316, behavior: 'smooth' });
          }}
          className="trends-arrow"
          style={{
            position: 'absolute', left: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            color: '#333',
          }}
          aria-label="Previous Trends"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* Right Arrow */}
        <button
          id="trends-next"
          onClick={() => {
            const el = document.getElementById('trends-scroll');
            if (el) el.scrollBy({ left: 316, behavior: 'smooth' });
          }}
          className="trends-arrow"
          style={{
            position: 'absolute', right: 20, top: '40%', transform: 'translateY(-50%)',
            zIndex: 10, width: 44, height: 44, borderRadius: '50%',
            border: '1px solid rgba(0,0,0,0.08)', background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            color: '#333',
          }}
          aria-label="Next Trends"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: 'auto' }}>
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {/* Scrollable product row */}
        <div
          id="trends-scroll"
          className="trends-scroll-container"
          onMouseEnter={() => setIsTrendsPaused(true)}
          onMouseLeave={() => setIsTrendsPaused(false)}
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
          {TRENDS_DATA.map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className="trend-card-wrap"
              style={{
                flexShrink: 0,
                width: 300,
                position: 'relative',
                display: 'block',
                aspectRatio: '3/4',
                borderRadius: 12,
                overflow: 'hidden',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
                textDecoration: 'none',
              }}
            >
              {/* Image */}
              <Image
                src={item.src}
                alt={item.brand}
                fill
                className="trend-card-img"
                style={{ objectFit: 'cover', objectPosition: 'top center' }}
                unoptimized
              />

              {/* Dark Gradient Overlay for text readability */}
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 50%, transparent 100%)',
                zIndex: 2,
              }} />

              {/* Text Overlays - Ajio style at bottom */}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '24px 20px',
                textAlign: 'center',
                zIndex: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}>
                <span style={{
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: 'Outfit, sans-serif',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}>
                  {item.brand}
                </span>
                <span style={{
                  color: '#fff',
                  fontSize: 22,
                  fontWeight: 800,
                  fontFamily: 'Outfit, sans-serif',
                  letterSpacing: '0.02em',
                }}>
                  {item.offer}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
