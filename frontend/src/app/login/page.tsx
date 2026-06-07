'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, loading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await login({ email, password });
      toast.success('Welcome back to Surmuk');
      router.push('/profile');
    } catch {
      toast.error('Invalid email or password');
    }
  };

  const continueGoogle = async () => {
    try {
      const googleEmail = email || 'surmuk.customer@gmail.com';
      await loginWithGoogle({
        name: googleEmail.split('@')[0].replace(/[._-]/g, ' ') || 'Surmuk Customer',
        email: googleEmail,
        avatar: '',
      });
      toast.success('Signed in with Google');
      router.push('/profile');
    } catch {
      toast.error('Google sign in failed');
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        background: '#f7f3ee',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '56px 16px 80px',
      }}
    >
      <section
        className="page-enter soft-card"
        style={{
          width: '100%',
          maxWidth: 460,
          background: '#fff',
          border: '1px solid #eadfd4',
          borderRadius: 8,
          boxShadow: '0 18px 55px rgba(31,26,23,0.10)',
          padding: '34px 34px 28px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#c0254a', fontSize: 12, fontWeight: 900, letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            Surmuk Insider
          </p>
          <h1 style={{ marginTop: 10, color: '#1f1a17', fontSize: 30, lineHeight: 1.15, fontWeight: 900 }}>
            Login to your account
          </h1>
          <p style={{ marginTop: 10, color: '#6b6460', fontSize: 14, lineHeight: 1.6 }}>
            Track orders, save wishlists, manage addresses and checkout faster.
          </p>
        </div>

        <button
          className="pressable"
          type="button"
          onClick={continueGoogle}
          disabled={loading}
          style={{
            marginTop: 28,
            width: '100%',
            height: 48,
            borderRadius: 6,
            border: '1px solid #ddd6cf',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            color: '#282c3f',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <span style={{ width: 24, height: 24, borderRadius: 999, background: '#4285f4', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 900 }}>G</span>
          Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0', color: '#a59d96', fontSize: 11, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
          <span style={{ height: 1, flex: 1, background: '#e8ded4' }} />
          or sign in with email
          <span style={{ height: 1, flex: 1, background: '#e8ded4' }} />
        </div>

        <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
          <label>
            <span style={{ display: 'block', marginBottom: 8, color: '#6f6862', fontSize: 11, fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Email address</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              placeholder="you@example.com"
              style={{ width: '100%', height: 48, border: '1px solid #ddd6cf', borderRadius: 6, padding: '0 14px', outline: 'none', color: '#1f1a17', fontSize: 14 }}
            />
          </label>
          <label>
            <span style={{ display: 'block', marginBottom: 8, color: '#6f6862', fontSize: 11, fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Password</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              placeholder="Enter your password"
              style={{ width: '100%', height: 48, border: '1px solid #ddd6cf', borderRadius: 6, padding: '0 14px', outline: 'none', color: '#1f1a17', fontSize: 14 }}
            />
          </label>
          <button
            className="pressable"
            disabled={loading}
            style={{ width: '100%', height: 50, border: 0, borderRadius: 6, background: '#c0254a', color: '#fff', fontSize: 13, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer' }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p style={{ marginTop: 22, textAlign: 'center', color: '#77706a', fontSize: 14 }}>
          New to Surmuk?{' '}
          <Link href="/signup" style={{ color: '#c0254a', fontWeight: 900 }}>
            Create account
          </Link>
        </p>
      </section>
    </div>
  );
}
