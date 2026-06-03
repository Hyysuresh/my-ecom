'use client';
// ============================================================
// app/layout.tsx  —  Surmuk Storefront Root Layout
// Client Component — Toaster, CartDrawer, Navbar, Footer
// all need client-side interactivity.
// ============================================================

import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/ui/CartDrawer';
import TryOnMirror from '@/components/ui/TryOnMirror';
import AIChatbot from '@/components/ui/AIChatbot';
import QuickViewModal from '@/components/ui/QuickViewModal';
import { Toaster } from 'react-hot-toast';
import { usePathname } from 'next/navigation';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <html lang="en">
      <head>
        <title>Surmuk — Premium Women&apos;s Fashion | Jewellery, Clothing &amp; Makeup</title>
        <meta name="description" content="Discover curated women's fashion at Surmuk. Shop premium jewellery, designer clothing, and luxury makeup. Free shipping on orders above ₹999. Based in Jaipur, Rajasthan." />
        <meta name="keywords" content="women fashion, jewellery online, clothing, makeup, jaipur, surmuk, ethnic wear" />
        <meta name="author" content="Surmuk" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:site_name" content="Surmuk" />
        <meta property="og:title" content="Surmuk — Premium Women's Fashion" />
        <meta property="og:description" content="Curated jewellery, clothing, and makeup for the modern Indian woman." />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <Navbar />
        <main className={`min-h-screen ${isHome ? '' : 'pt-14 md:pt-16'}`}>{children}</main>
        <Footer />
        <CartDrawer />
        <TryOnMirror />
        <AIChatbot />
        <QuickViewModal />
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
      </body>
    </html>
  );
}
