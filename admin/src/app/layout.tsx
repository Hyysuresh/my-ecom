'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import './globals.css';
import { AdminSession, readAdminSession } from '@/lib/authSession';

const NAV_GROUPS = [
  {
    title: '',
    items: [{ href: '/', label: 'Overview', icon: 'ST' }],
  },
  {
    title: 'Business Ops',
    items: [
      { href: '/orders', label: 'Order Hub', icon: 'OR' },
      { href: '/returns', label: 'Returns/RTO', icon: 'RT' },
      { href: '/pricing', label: 'Price Desk', icon: 'PR' },
      { href: '/claims', label: 'Claims', icon: 'CL' },
      { href: '/products', label: 'Inventory', icon: 'IN' },
      { href: '/catalog-upload', label: 'Listing Studio', icon: 'LS' },
      { href: '/catalog-upload', label: 'Media Library', icon: 'ML' },
      { href: '/quality', label: 'Quality Score', icon: 'QS' },
      { href: '/payments', label: 'Payouts', icon: 'PY' },
      { href: '/warehouse', label: 'Warehouse', icon: 'WH' },
    ],
  },
  {
    title: 'Growth Channels',
    items: [
      { href: '/marketing', label: 'Creator Deals', icon: 'CD' },
      { href: '/ads', label: 'Ads Console', icon: 'AD' },
    ],
  },
];

function SellerSidebar({ session }: { session: AdminSession | null }) {
  const pathname = usePathname();
  const sellerName = session?.account?.name || 'SurMuk';

  return (
    <aside style={{ width: 264, height: '100vh', background: '#111827', color: '#fff', position: 'sticky', top: 0, overflowY: 'auto', flexShrink: 0 }}>
      <div style={{ height: 82, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: '#0f766e', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 13 }}>SM</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 900, fontSize: 16, lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sellerName}</p>
          <p style={{ marginTop: 3, fontSize: 11, color: '#a7b0bd' }}>Seller Studio</p>
        </div>
        <span style={{ color: '#c8ced6', fontSize: 18 }}>v</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
        {['Alerts', 'Help Desk'].map((item) => (
          <button key={item} style={{ height: 46, background: 'transparent', color: '#d6dbe2', border: 0, borderRight: '1px solid rgba(255,255,255,0.12)', fontSize: 13, fontWeight: 700 }}>
            {item}
          </button>
        ))}
      </div>

      <nav style={{ padding: '14px 0 28px' }}>
        {NAV_GROUPS.map((group) => (
          <div key={group.title || 'top'} style={{ marginBottom: 14 }}>
            {group.title && (
              <p style={{ color: '#9ca3af', fontSize: 12, padding: '10px 18px 8px' }}>{group.title}</p>
            )}
            {group.items.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={`${group.title}-${item.label}`}
                  href={item.href}
                  style={{
                    height: 42,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 11,
                    padding: '0 18px',
                    color: '#eef2f7',
                    background: active ? '#263241' : 'transparent',
                    borderLeft: active ? '4px solid #0f766e' : '4px solid transparent',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ width: 24, height: 24, borderRadius: 6, background: active ? '#0f766e' : 'rgba(255,255,255,0.08)', display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 900 }}>{item.icon}</span>
                  <span>{item.label}</span>
                  {item.label === 'Price Desk' && <span style={{ marginLeft: 'auto' }}>v</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  const [checked, setChecked] = useState(false);
  const [session, setSession] = useState<AdminSession | null>(null);

  useEffect(() => {
    const currentSession = readAdminSession();
    setSession(currentSession);
    if (!currentSession && !isAuthPage) {
      router.replace('/login');
      return;
    }
    if (currentSession && isAuthPage) {
      router.replace('/');
      return;
    }
    setChecked(true);
  }, [isAuthPage, router]);

  return (
    <html lang="en">
      <head>
        <title>Surmuk Seller Dashboard</title>
        <meta name="description" content="Surmuk seller dashboard for catalog, orders, inventory, returns, and payments." />
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body style={{ background: '#eef2f8' }}>
        <div style={{ display: 'flex', minHeight: '100vh', background: '#eef2f8' }}>
          {!isAuthPage && checked && <SellerSidebar session={session} />}
          <main style={{ flex: 1, minWidth: 0, background: isAuthPage ? '#0D1117' : '#eef2f8', overflowX: 'hidden' }}>
            {checked || isAuthPage ? children : null}
          </main>
        </div>
      </body>
    </html>
  );
}
