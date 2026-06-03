'use client';
// ============================================================
// components/layout/ClientProviders.tsx  —  Surmuk Storefront
//
// Wraps all client-only providers (Toaster, CartDrawer) so
// that the root layout.tsx can remain a Server Component and
// export Metadata correctly.
// ============================================================

import { Toaster } from 'react-hot-toast';
import CartDrawer from '@/components/ui/CartDrawer';

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <CartDrawer />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1C1410',
            color: '#F5EDE6',
            border: '1px solid rgba(201,144,106,0.3)',
            fontFamily: "'Outfit', sans-serif",
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#C9906A', secondary: '#0E0A08' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0E0A08' } },
        }}
      />
    </>
  );
}
