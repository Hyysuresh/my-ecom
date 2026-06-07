'use client';

import Link from 'next/link';
import Image from 'next/image';

const COLLECTION_CATEGORIES = [
  { src: '/cat-westernwear.png', label: 'Westernwear',  href: '/shop?category=clothing&subcategories=Tops,Dresses' },
  { src: '/cat-indianwear.png',  label: 'Indianwear',   href: '/shop?category=clothing&subcategories=Sarees,Kurtas' },
  { src: '/cat-saree.png',       label: 'Sarees',       href: '/shop?category=clothing&subcategories=Sarees' },
  { src: '/cat-kurta.png',       label: 'Kurta Sets',   href: '/shop?category=clothing&subcategories=Kurtas' },
  { src: '/cat-lingerie.png',    label: 'Lingerie',     href: '/shop?category=clothing&subcategories=Briefs,Bra,Lingerie Set' },
  { src: '/cat-innerwear.png',   label: 'Innerwear',    href: '/shop?category=clothing&subcategories=Briefs,Bra' },
  { src: '/cat-jewellery.png',   label: 'Jewellery',    href: '/shop?category=jewelry'  },
  { src: '/cat-cosmetics.png',   label: 'Cosmetics',    href: '/shop?category=makeup'   },
  { src: '/cat-footwear.png',    label: 'Footwear',     href: '/shop'                   },
  { src: '/cat-bags.png',        label: 'Bags',         href: '/shop'                   },
  { src: '/cat-activewear.png',  label: 'Activewear',   href: '/shop?category=clothing&subcategories=Bra,TShirts' },
  { src: '/cat-winterwear.png',  label: 'Winterwear',   href: '/shop?category=clothing&subcategories=Leggings' },
];

export default function CollectionSection() {
  return (
    <section style={{ background: '#fff', padding: '28px 0 24px', borderBottom: '1px solid #f0ece6' }}>
      {/* Heading — contained */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 18px' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1A1816', margin: 0, fontFamily: 'Outfit, sans-serif' }}>
          Shop the Collection
        </h2>
      </div>

      {/* Full-width scrollable row — cards bleed to edges like Nykaa */}
      <div style={{
        display: 'flex',
        gap: 14,
        overflowX: 'auto',
        paddingLeft: 24,
        paddingRight: 24,
        paddingBottom: 4,
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
      className="scrollbar-none"
      >
        {COLLECTION_CATEGORIES.map((cat) => (
          <Link
            key={cat.label}
            href={cat.href}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0, textDecoration: 'none', width: 106 }}
          >
            {/* Square card — orange-red gradient bg like Nykaa */}
            <div
              style={{
                width: 106,
                height: 106,
                borderRadius: 14,
                overflow: 'hidden',
                position: 'relative',
                background: 'linear-gradient(145deg, #E8420A 0%, #C1350D 45%, #F05A1A 100%)',
                boxShadow: '0 2px 8px rgba(200,50,0,0.16)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 20px rgba(200,50,0,0.25)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(200,50,0,0.16)';
              }}
            >
              <Image
                src={cat.src}
                alt={cat.label}
                fill
                style={{ objectFit: 'cover', objectPosition: 'top center' }}
                unoptimized
              />
            </div>
            {/* Label */}
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#2D2010',
              textAlign: 'center',
              fontFamily: 'Outfit, sans-serif',
              lineHeight: 1.3,
              whiteSpace: 'nowrap',
            }}>
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
