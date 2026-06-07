'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';

const menuItems = ['Overview', 'Orders', 'Wishlist', 'Addresses', 'Payments', 'Beauty Profile'];

const accountCards = [
  { title: 'Orders', text: 'Track orders, returns and invoices', href: '/checkout/success' },
  { title: 'Wishlist', text: 'Saved styles, jewellery and beauty picks', href: '/shop' },
  { title: 'Addresses', text: 'Manage home, work and gifting addresses', href: '/checkout' },
  { title: 'Rewards', text: 'View insider points and member offers', href: '/shop' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { account, token, logout, refreshProfile } = useAuthStore();
  const { totalItems, subtotal } = useCartStore();

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    refreshProfile().catch(() => undefined);
  }, [token, router, refreshProfile]);

  if (!account) {
    return (
      <div style={{ minHeight: '50vh', display: 'grid', placeItems: 'center', color: '#8a817a', fontSize: 13, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
        Loading profile...
      </div>
    );
  }

  const initials = account.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const signOut = async () => {
    await logout();
    toast.success('Signed out');
    router.push('/');
  };

  return (
    <div className="page-enter" style={{ minHeight: 'calc(100vh - 64px)', background: '#f7f3ee', padding: '34px 16px 80px' }}>
      <div style={{ width: '100%', maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ marginBottom: 18 }}>
          <p style={{ color: '#8a817a', fontSize: 12, fontWeight: 800 }}>
            Home / <span style={{ color: '#1f1a17' }}>My Account</span>
          </p>
          <h1 style={{ marginTop: 8, color: '#1f1a17', fontSize: 28, lineHeight: 1.2, fontWeight: 900 }}>
            My Account
          </h1>
        </div>

        <section
          className="soft-card"
          style={{
            background: '#fff',
            border: '1px solid #eadfd4',
            borderRadius: 8,
            boxShadow: '0 12px 35px rgba(31,26,23,0.08)',
            padding: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#c0254a', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 22, fontWeight: 900 }}>
              {initials}
            </div>
            <div>
              <p style={{ color: '#c0254a', fontSize: 11, fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Customer profile</p>
              <h2 style={{ marginTop: 5, color: '#1f1a17', fontSize: 23, lineHeight: 1.2, fontWeight: 900 }}>{account.name}</h2>
              <p style={{ marginTop: 4, color: '#6f6862', fontSize: 14 }}>{account.email}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 128, border: '1px solid #eadfd4', borderRadius: 8, padding: '12px 16px', background: '#fbf8f4' }}>
              <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Bag items</p>
              <p style={{ marginTop: 5, color: '#1f1a17', fontSize: 22, fontWeight: 900 }}>{totalItems()}</p>
            </div>
            <div style={{ minWidth: 150, border: '1px solid #eadfd4', borderRadius: 8, padding: '12px 16px', background: '#fbf8f4' }}>
              <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Bag value</p>
              <p style={{ marginTop: 5, color: '#1f1a17', fontSize: 22, fontWeight: 900 }}>Rs. {subtotal().toLocaleString('en-IN')}</p>
            </div>
          </div>
        </section>

        <div className="account-main-grid" style={{ marginTop: 20 }}>
          <aside className="soft-card" style={{ background: '#fff', border: '1px solid #eadfd4', borderRadius: 8, overflow: 'hidden', alignSelf: 'start', boxShadow: '0 10px 28px rgba(31,26,23,0.06)' }}>
            {menuItems.map((item, index) => (
              <button
                key={item}
                style={{
                  width: '100%',
                  height: 46,
                  border: 0,
                  borderBottom: '1px solid #f0e8df',
                  background: index === 0 ? '#fff5f7' : '#fff',
                  color: index === 0 ? '#c0254a' : '#2f2a26',
                  padding: '0 18px',
                  textAlign: 'left',
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {item}
              </button>
            ))}
            <div style={{ padding: 14 }}>
              <button className="pressable" onClick={signOut} style={{ width: '100%', height: 42, border: 0, borderRadius: 6, background: '#1f1a17', color: '#fff', fontSize: 12, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer' }}>
                Sign out
              </button>
            </div>
          </aside>

          <main style={{ display: 'grid', gap: 20 }}>
            <div className="account-card-grid" style={{ gap: 16 }}>
              {accountCards.map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="soft-card"
                  style={{
                    display: 'block',
                    background: '#fff',
                    border: '1px solid #eadfd4',
                    borderRadius: 8,
                    padding: 18,
                    textDecoration: 'none',
                    boxShadow: '0 8px 24px rgba(31,26,23,0.06)',
                  }}
                >
                  <h3 style={{ color: '#1f1a17', fontSize: 18, lineHeight: 1.25, fontWeight: 900 }}>{card.title}</h3>
                  <p style={{ marginTop: 7, color: '#746d67', fontSize: 14, lineHeight: 1.5 }}>{card.text}</p>
                </Link>
              ))}
            </div>

            <section className="soft-card" style={{ background: '#fff', border: '1px solid #eadfd4', borderRadius: 8, padding: 22, boxShadow: '0 8px 24px rgba(31,26,23,0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ color: '#1f1a17', fontSize: 21, lineHeight: 1.25, fontWeight: 900 }}>Personal details</h2>
                  <p style={{ marginTop: 5, color: '#746d67', fontSize: 14 }}>This customer profile is separate from admin panel accounts.</p>
                </div>
                <Link className="pressable" href="/shop" style={{ height: 40, display: 'inline-flex', alignItems: 'center', borderRadius: 6, background: '#c0254a', color: '#fff', padding: '0 16px', fontSize: 12, fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', textDecoration: 'none' }}>
                  Continue shopping
                </Link>
              </div>

              <div className="account-detail-grid" style={{ marginTop: 18, gap: 14 }}>
                <div style={{ background: '#fbf8f4', border: '1px solid #f0e8df', borderRadius: 8, padding: 16 }}>
                  <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Name</p>
                  <p style={{ marginTop: 7, color: '#1f1a17', fontSize: 15, fontWeight: 900 }}>{account.name}</p>
                </div>
                <div style={{ background: '#fbf8f4', border: '1px solid #f0e8df', borderRadius: 8, padding: 16 }}>
                  <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Phone</p>
                  <p style={{ marginTop: 7, color: '#1f1a17', fontSize: 15, fontWeight: 900 }}>{account.phone || 'Not added'}</p>
                </div>
                <div style={{ background: '#fbf8f4', border: '1px solid #f0e8df', borderRadius: 8, padding: 16 }}>
                  <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Login type</p>
                  <p style={{ marginTop: 7, color: '#1f1a17', fontSize: 15, fontWeight: 900 }}>{account.provider === 'google' ? 'Google account' : 'Manual account'}</p>
                </div>
                <div style={{ background: '#fbf8f4', border: '1px solid #f0e8df', borderRadius: 8, padding: 16 }}>
                  <p style={{ color: '#8a817a', fontSize: 11, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Member since</p>
                  <p style={{ marginTop: 7, color: '#1f1a17', fontSize: 15, fontWeight: 900 }}>{new Date(account.created_at).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
