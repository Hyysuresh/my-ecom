import Link from 'next/link';
import type { FooterLink } from '@/lib/siteContent';

const groupLabel = {
  support: 'Support',
  company: 'Company',
  about: 'About Surmuk',
};

const actionText = {
  support: 'Get customer help',
  company: 'Contact Surmuk',
  about: 'Explore Surmuk',
};

export default function InfoPage({ page }: { page: FooterLink }) {
  return (
    <div style={{ background: '#F8F3EC', minHeight: '70vh', padding: '42px 16px 72px' }}>
      <article style={{ maxWidth: 980, margin: '0 auto', background: '#FFFFFF', border: '1px solid #E6D8C8', borderRadius: 14, boxShadow: '0 18px 45px rgba(42, 30, 20, 0.08)', overflow: 'hidden' }}>
        <div style={{ padding: 'clamp(26px, 5vw, 54px)' }}>
          <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', color: '#8A7C70', fontSize: 13, marginBottom: 24 }}>
            <Link href="/" style={{ color: '#8A1024', textDecoration: 'none', fontWeight: 800 }}>Home</Link>
            <span>/</span>
            <span>{groupLabel[page.group]}</span>
            <span>/</span>
            <span>{page.label}</span>
          </nav>

          <p style={{ margin: '0 0 10px', color: '#B78045', fontSize: 12, fontWeight: 950, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            {groupLabel[page.group]}
          </p>
          <h1 style={{ margin: 0, color: '#17120F', fontSize: 'clamp(32px, 5vw, 54px)', lineHeight: 1.05, fontWeight: 950, letterSpacing: 0 }}>
            {page.label}
          </h1>
          <p style={{ margin: '18px 0 0', maxWidth: 760, color: '#635A52', fontSize: 17, lineHeight: 1.75 }}>
            {page.description}
          </p>

          <div style={{ marginTop: 34, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
            {[
              { title: 'Fast support', text: 'Share your order ID, phone number, or product query for quick assistance.' },
              { title: 'Built for Indian shoppers', text: 'COD, UPI, returns, delivery timelines, size help, and product quality details are covered.' },
              { title: 'Surmuk promise', text: 'Clear policies, secure checkout, curated fashion, and helpful service from browsing to delivery.' },
            ].map((item) => (
              <section key={item.title} style={{ border: '1px solid #E8DCCF', borderRadius: 12, background: '#FFFBF7', padding: 18 }}>
                <h2 style={{ margin: 0, color: '#17120F', fontSize: 17, fontWeight: 950 }}>{item.title}</h2>
                <p style={{ margin: '9px 0 0', color: '#6F665E', fontSize: 14, lineHeight: 1.6 }}>{item.text}</p>
              </section>
            ))}
          </div>

          <div style={{ marginTop: 34, borderRadius: 12, background: '#8A1024', color: '#FFFFFF', padding: '22px clamp(18px, 3vw, 28px)', display: 'flex', justifyContent: 'space-between', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 950 }}>{actionText[page.group]}</p>
              <p style={{ margin: '6px 0 0', color: '#F8DAD0', fontSize: 14 }}>Call +91 7665964295 or write to sureshghasal.devops@gmail.com.</p>
            </div>
            <Link href="/shop" style={{ display: 'inline-flex', borderRadius: 999, background: '#FFFFFF', color: '#8A1024', padding: '12px 18px', textDecoration: 'none', fontSize: 13, fontWeight: 950, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Shop now
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
