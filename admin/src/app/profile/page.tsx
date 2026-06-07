'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminAccount, fetchAdminProfile, logoutAdmin } from '@/lib/api';
import { clearAdminSession, readAdminSession, saveAdminSession } from '@/lib/authSession';

export default function AdminProfilePage() {
  const router = useRouter();
  const [account, setAccount] = useState<AdminAccount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = readAdminSession();
    if (!session) {
      router.replace('/login');
      return;
    }
    fetchAdminProfile(session.token)
      .then((profile) => {
        setAccount(profile);
        saveAdminSession({ token: session.token, account: profile });
      })
      .catch(() => {
        clearAdminSession();
        router.replace('/login');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const signOut = async () => {
    const session = readAdminSession();
    if (session) {
      try {
        await logoutAdmin(session.token);
      } catch {
        // Local sign out should still finish.
      }
    }
    clearAdminSession();
    router.push('/login');
  };

  if (loading || !account) {
    return <div className="admin-card" style={{ padding: '2rem', color: '#8B949E' }}>Loading admin profile...</div>;
  }

  const initials = account.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="admin-card" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #5B21B6, #7C3AED)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 900, fontSize: '1.35rem' }}>
            {initials}
          </div>
          <div>
            <p className="text-gradient" style={{ fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Admin profile</p>
            <h1 style={{ marginTop: '0.3rem', color: '#E6EDF3', fontSize: '1.8rem' }}>{account.name}</h1>
            <p style={{ color: '#8B949E', marginTop: '0.25rem' }}>{account.email}</p>
          </div>
        </div>
        <button className="admin-btn admin-btn-secondary" onClick={signOut}>Sign out</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {[
          ['Role', 'Admin panel access'],
          ['Provider', account.provider === 'google' ? 'Google connected' : 'Manual account'],
          ['Phone', account.phone || 'Not added'],
          ['Created', new Date(account.created_at).toLocaleDateString('en-IN')],
        ].map(([label, value]) => (
          <div key={label} className="admin-card" style={{ padding: '1.25rem' }}>
            <p style={{ color: '#6E7681', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{label}</p>
            <p style={{ color: '#E6EDF3', fontWeight: 800, marginTop: '0.55rem' }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="admin-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ color: '#E6EDF3', fontSize: '1.1rem' }}>Admin permissions</h2>
        <p style={{ color: '#8B949E', marginTop: '0.5rem', maxWidth: 680, lineHeight: 1.7 }}>
          This profile is used only for admin dashboard access. Customer shopping profiles stay separate in the storefront app.
        </p>
      </div>
    </div>
  );
}
