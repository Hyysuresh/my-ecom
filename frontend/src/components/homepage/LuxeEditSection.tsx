'use client';

import Link from 'next/link';
import Image from 'next/image';

const LUXE_EDIT_CARDS = [
  { src: '/luxe-bridesmaid.png', label: 'Bridesmaid Edit',  href: '/shop?category=clothing' },
  { src: '/luxe-resort.png',     label: 'Travel & Resort',  href: '/shop?category=clothing' },
  { src: '/luxe-sequin.png',     label: 'Sequined Diva',    href: '/shop?category=clothing' },
  { src: '/luxe-under20k.png',   label: 'Under 20K Store',  href: '/shop' },
];

export default function LuxeEditSection() {
  return (
    <section style={{ background: '#FAF7F4', padding: 0 }}>
      {/* Nykaa-style: large left hero + 2×2 right grid — stretching 100% width */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.15fr 1fr',
          gap: 12,
          overflow: 'hidden',
          background: '#2D0A11',
          minHeight: 520,
          width: '100%',
        }}
        className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr]"
      >
        {/* ── LEFT: Big hero image with text overlay ────────────────── */}
        <Link href="/shop" style={{ position: 'relative', display: 'block', overflow: 'hidden', cursor: 'pointer', minHeight: 350 }}>
          <Image
            src="/luxe-hero.png"
            alt="Luxe Edit — Surmuk Bridal Collection"
            fill
            style={{ objectFit: 'cover', transition: 'transform 0.6s ease' }}
            unoptimized
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1.04)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1)')}
          />
          {/* gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 50%, transparent 100%)',
          }} />
          {/* text */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '36px 40px' }}>
            <h2 style={{
              fontFamily: 'Georgia, serif',
              fontSize: 48,
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '0.04em',
              lineHeight: 1.1,
              margin: 0,
              textTransform: 'uppercase',
            }}>
              LUXE EDIT
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, margin: '10px 0 20px', lineHeight: 1.5 }}>
              A Spectacular assortment of<br />minimal yet alluring styles
            </p>
            <span style={{
              display: 'inline-block',
              background: '#fff',
              color: '#1A1816',
              fontWeight: 800,
              fontSize: 14,
              padding: '12px 26px',
              borderRadius: 4,
              letterSpacing: '0.02em',
            }}>
              Shop Now →
            </span>
          </div>
        </Link>

        {/* ── RIGHT: 2×2 grid ────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 12, padding: '12px' }} className="md:pl-0">
          {LUXE_EDIT_CARDS.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              style={{ position: 'relative', display: 'block', borderRadius: 8, overflow: 'hidden', background: '#1a0a0d', cursor: 'pointer', minHeight: 180 }}
            >
              <Image
                src={card.src}
                alt={card.label}
                fill
                style={{ objectFit: 'cover', transition: 'transform 0.5s ease' }}
                unoptimized
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1.06)')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = 'scale(1)')}
              />
              {/* subtle bottom fade */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)',
              }} />
              <p style={{
                position: 'absolute',
                bottom: 14,
                left: 16,
                right: 16,
                margin: 0,
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
                lineHeight: 1.3,
                textShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }}>
                {card.label}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
