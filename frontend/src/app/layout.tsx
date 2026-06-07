'use client';
// ============================================================
// app/layout.tsx - Surmuk Storefront Root Layout
// Client Component - Toaster, CartDrawer, Navbar, Footer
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
import { SITE_URL } from '@/lib/siteContent';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCheckout = pathname?.startsWith('/checkout');
  const canonicalUrl = `${SITE_URL}${pathname || '/'}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Surmuk',
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.ico`,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+91-7665964295',
          contactType: 'customer support',
          areaServed: 'IN',
          availableLanguage: ['English', 'Hindi'],
        },
        sameAs: [
          'https://www.instagram.com/surmuk',
          'https://www.facebook.com/surmuk',
          'https://www.youtube.com/@surmuk',
          'https://www.linkedin.com/company/surmuk',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Surmuk',
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/shop?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <title>Surmuk - Premium Women&apos;s Fashion | Jewellery, Clothing &amp; Makeup</title>
        <meta name="description" content="Discover curated women's fashion at Surmuk. Shop premium jewellery, designer clothing, and luxury makeup. Free shipping on orders above Rs. 999. Based in Jaipur, Rajasthan." />
        <meta name="keywords" content="Surmuk, women fashion India, jewellery online, kurta online, ethnic wear, lingerie, beauty products, makeup, Jaipur fashion store, cash on delivery shopping" />
        <meta name="author" content="Surmuk" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="googlebot" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_IN" />
        <meta property="og:site_name" content="Surmuk" />
        <meta property="og:title" content="Surmuk - Premium Women's Fashion" />
        <meta property="og:description" content="Curated jewellery, clothing, and makeup for the modern Indian woman." />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Surmuk - Premium Women's Fashion" />
        <meta name="twitter:description" content="Shop women's fashion, jewellery, beauty, kurta, lingerie, and lifestyle products at Surmuk." />
        <meta name="theme-color" content="#8A1024" />
        <link rel="icon" href="/favicon.ico" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body>
        {!isCheckout && <Navbar />}
        <main className={isCheckout ? "" : "min-h-screen main-content-wrapper"}>{children}</main>
        {!isCheckout && <Footer />}
        {!isCheckout && <CartDrawer />}
        {!isCheckout && <TryOnMirror />}
        {!isCheckout && <AIChatbot />}
        {!isCheckout && <QuickViewModal />}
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
