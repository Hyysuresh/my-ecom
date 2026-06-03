'use client';
// ============================================================
// app/layout.tsx  —  Surmuk Admin Dashboard Root Layout
// Full sidebar navigation with active link detection.
// ============================================================

import type { Metadata } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';

const NAV_ITEMS = [
  {
    href: '/',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    ),
  },
  {
    href: '/products',
    label: 'Products',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  {
    href: '/orders',
    label: 'Orders',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 01-8 0" />
      </svg>
    ),
  },
];

function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: '240px',
        minHeight: '100vh',
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '1.75rem 1.25rem 1.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 800,
            fontSize: '1.1rem',
            letterSpacing: '0.12em',
            color: '#E6EDF3',
          }}
        >
          SURMUK
        </div>
        <div
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.65rem',
            color: '#7C3AED',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginTop: '2px',
          }}
        >
          Admin Panel
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '1rem 0.875rem', flex: 1 }}>
        <p
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.62rem',
            color: '#6E7681',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: '0.75rem',
            paddingLeft: '0.5rem',
          }}
        >
          Main Menu
        </p>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  style={{ textDecoration: 'none' }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: '1rem 1.25rem',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #5B21B6, #7C3AED)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            A
          </div>
          <div>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: '0.8rem', fontWeight: 600, color: '#E6EDF3' }}>
              Admin
            </p>
            <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: '0.68rem', color: '#6E7681' }}>
              admin@surmuk.in
            </p>
          </div>
        </div>
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'block',
            marginTop: '0.75rem',
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.72rem',
            color: '#7C3AED',
            textDecoration: 'none',
          }}
        >
          ↗ View Storefront
        </a>
      </div>
    </aside>
  );
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>Surmuk Admin Dashboard</title>
        <meta name="description" content="Surmuk Admin — Manage products, orders, and analytics." />
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar />
          <main
            style={{
              flex: 1,
              minWidth: 0,
              padding: '2rem',
              background: 'var(--bg-primary)',
              overflowX: 'hidden',
            }}
          >
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
