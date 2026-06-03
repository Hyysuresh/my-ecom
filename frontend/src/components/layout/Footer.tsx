'use client';
import Link from 'next/link';

const IconFacebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);
const IconTwitter = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const IconInstagram = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);
const IconLinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);
const IconYoutube = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const COLUMNS = [
  {
    heading: 'LET US HELP YOU',
    links: [
      'Order Tracking', 'Bulk Orders', 'Store Locator',
      'Furniture Warranty Policy', 'Gift Card',
      'Franchise Enquiry Form', 'Interior Design Studio',
    ],
  },
  {
    heading: 'SUPPORT',
    links: [
      'Customer Service', 'How To Order', 'Billing & Payments',
      'Shipping & Delivery', 'Return & Exchanges', 'FAQs',
    ],
  },
  {
    heading: 'COMPANY',
    links: [
      'Investor Relations', 'Contact Us', 'In The News',
      'Careers', 'Terms Of Use', 'Privacy Policy',
    ],
  },
  {
    heading: 'ABOUT SURMUK',
    links: [
      '10 Years of Surmuk', 'Philosophy', 'Organic Certification',
      'The Surmuk School', 'About Us', 'Fabfamily', 'Blog',
    ],
  },
];

const SOCIALS = [
  { label: 'Facebook',  Icon: IconFacebook  },
  { label: 'Twitter',   Icon: IconTwitter   },
  { label: 'Instagram', Icon: IconInstagram },
  { label: 'LinkedIn',  Icon: IconLinkedIn  },
  { label: 'YouTube',   Icon: IconYoutube   },
];

export default function Footer() {
  return (
    <footer style={{ background: '#F2EBE0', borderTop: '1px solid #D4C4AC', fontFamily: 'Outfit, sans-serif' }}>

      {/* ── 4 Columns ─────────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <p style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#2D2010',
                marginBottom: 10,
                letterSpacing: '0.04em',
              }}>
                {col.heading}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {col.links.map((link) => (
                  <li key={link} style={{ marginBottom: 6 }}>
                    <a
                      href="#"
                      style={{ fontSize: 12, color: '#B5451B', textDecoration: 'none', lineHeight: 1.5 }}
                      onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                      onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Divider ────────────────────────────────────────────────────────── */}
        <div style={{ borderTop: '1px solid #D4C4AC', marginTop: 22, paddingTop: 18 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>

            {/* Follow Us */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, color: '#2D2010', marginBottom: 8 }}>Follow Us</p>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {SOCIALS.map(({ label, Icon }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    style={{ color: '#5C4A3A' }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = '#B5451B')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = '#5C4A3A')}
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>

            {/* App Store */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, color: '#2D2010', marginBottom: 8 }}>
                Our Largest Store At Your Fingertips
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                {/* Google Play */}
                <a
                  href="#"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: '#1A1816', color: '#fff',
                    padding: '6px 12px', borderRadius: 7,
                    textDecoration: 'none', minWidth: 120,
                  }}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                    <path d="M3.18 23.76a2 2 0 0 1-.92-.88V1.12A2 2 0 0 1 3.18.24l12.27 11.76L3.18 23.76z" fill="#EA4335"/>
                    <path d="M20.36 13.41l-2.64 1.54-3.06-2.95 3.06-2.94 2.64 1.53a1.26 1.26 0 0 1 0 2.82z" fill="#FBBC04"/>
                    <path d="M3.18.24l12.27 11.76-2.77 2.66L3 1.38A2 2 0 0 1 3.18.24z" fill="#4285F4"/>
                    <path d="M3.18 23.76A2 2 0 0 0 3 22.62L12.68 12 15.45 14.66 3.18 23.76z" fill="#34A853"/>
                  </svg>
                  <div>
                    <div style={{ fontSize: 8, color: '#aaa', lineHeight: 1, textTransform: 'uppercase', letterSpacing: '0.08em' }}>GET IT ON</div>
                    <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>Google Play</div>
                  </div>
                </a>
                {/* App Store */}
                <a
                  href="#"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    background: '#1A1816', color: '#fff',
                    padding: '8px 14px', borderRadius: 8,
                    textDecoration: 'none', minWidth: 140,
                  }}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div>
                    <div style={{ fontSize: 8, color: '#aaa', lineHeight: 1, textTransform: 'uppercase', letterSpacing: '0.08em' }}>DOWNLOAD ON THE</div>
                    <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>App Store</div>
                  </div>
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Copyright Bar ─────────────────────────────────────────────────────── */}
      <div style={{ borderTop: '1px solid #D4C4AC', background: '#EAE0D0' }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto', padding: '10px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 8,
        }}>
          <p style={{ fontSize: 12, color: '#7A6A58', margin: 0 }}>
            © Copyright 2026 Surmuk.com. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy Policy', 'Terms of Use', 'Sitemap'].map((item) => (
              <a
                key={item}
                href="#"
                style={{ fontSize: 12, color: '#7A6A58', textDecoration: 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#B5451B')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#7A6A58')}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>

    </footer>
  );
}
