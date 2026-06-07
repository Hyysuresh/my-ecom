'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { googleLoginAdmin, loginAdmin } from '@/lib/api';
import { saveAdminSession } from '@/lib/authSession';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      saveAdminSession(await loginAdmin({ email, password }));
      router.push('/');
    } catch {
      setError('Invalid admin email or password.');
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setLoading(true);
    setError('');
    try {
      const adminEmail = email || 'admin@surmuk.in';
      saveAdminSession(await googleLoginAdmin({
        name: adminEmail.split('@')[0].replace(/[._-]/g, ' ') || 'Surmuk Admin',
        email: adminEmail,
      }));
      router.push('/');
    } catch {
      setError('Google admin sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', background: '#0D1117' }}>
      <div style={{ width: '100%', maxWidth: 440, margin: 'auto', padding: '2rem' }}>
        <div className="admin-card" style={{ padding: '2rem' }}>
          <p className="text-gradient" style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Admin panel</p>
          <h1 style={{ marginTop: '0.75rem', fontSize: '2rem', color: '#E6EDF3' }}>Sign in</h1>
          <p style={{ marginTop: '0.5rem', color: '#8B949E', fontSize: '0.9rem' }}>Separate admin account for products, orders, and dashboard controls.</p>

          <button className="admin-btn admin-btn-secondary" onClick={google} disabled={loading} style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}>
            Continue with Google
          </button>

          <form onSubmit={submit} style={{ marginTop: '1.5rem', display: 'grid', gap: '0.9rem' }}>
            <input className="admin-input" type="email" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="admin-input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p style={{ color: '#F85149', fontSize: '0.82rem' }}>{error}</p>}
            <button className="admin-btn admin-btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', color: '#8B949E', fontSize: '0.85rem' }}>
            Need admin access? <Link href="/signup" style={{ color: '#A78BFA', fontWeight: 700 }}>Create admin profile</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
