'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { googleLoginAdmin, signUpAdmin } from '@/lib/api';
import { saveAdminSession } from '@/lib/authSession';

export default function AdminSignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      saveAdminSession(await signUpAdmin({ name, email, phone, password }));
      router.push('/profile');
    } catch {
      setError('Could not create admin profile. Try another email.');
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
        name: name || adminEmail.split('@')[0].replace(/[._-]/g, ' '),
        email: adminEmail,
      }));
      router.push('/profile');
    } catch {
      setError('Google admin sign up failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0D1117', display: 'grid', placeItems: 'center', padding: '1rem' }}>
      <div className="admin-card" style={{ width: '100%', maxWidth: 760, display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', overflow: 'hidden' }}>
        <div style={{ padding: '2rem' }}>
          <p className="text-gradient" style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Admin sign up</p>
          <h1 style={{ marginTop: '0.75rem', fontSize: '2rem', color: '#E6EDF3' }}>Create admin profile</h1>
          <p style={{ marginTop: '0.5rem', color: '#8B949E', fontSize: '0.9rem' }}>This profile is separate from customer shopping accounts.</p>

          <button className="admin-btn admin-btn-secondary" onClick={google} disabled={loading} style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}>
            Sign up with Google
          </button>

          <form onSubmit={submit} style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
            <input className="admin-input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input className="admin-input" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="admin-input" type="email" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ gridColumn: '1 / -1' }} />
            <input className="admin-input" type="password" placeholder="Password, minimum 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required style={{ gridColumn: '1 / -1' }} />
            {error && <p style={{ color: '#F85149', fontSize: '0.82rem', gridColumn: '1 / -1' }}>{error}</p>}
            <button className="admin-btn admin-btn-primary" disabled={loading} style={{ justifyContent: 'center', gridColumn: '1 / -1' }}>
              {loading ? 'Creating...' : 'Create admin account'}
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', color: '#8B949E', fontSize: '0.85rem' }}>
            Already have admin access? <Link href="/login" style={{ color: '#A78BFA', fontWeight: 700 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
