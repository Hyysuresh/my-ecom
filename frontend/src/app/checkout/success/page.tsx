'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const detailLabelStyle = {
  color: '#7C736A',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase' as const,
};

const detailValueStyle = {
  color: '#17120F',
  fontSize: 14,
  fontWeight: 900,
  textAlign: 'right' as const,
};

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get('orderId') || 'N/A';
  const payStatus = params.get('paymentStatus') || 'pending';
  const paymentMethod = params.get('paymentMethod') || (payStatus === 'pending' ? 'cod' : 'online');
  const txRef = params.get('transactionRef');
  const isCod = paymentMethod === 'cod';
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const orderCode = useMemo(() => {
    if (!orderId || orderId === 'N/A') return 'N/A';
    return `#${orderId.slice(0, 8).toUpperCase()}`;
  }, [orderId]);

  const steps = [
    { title: 'Order placed', text: isCod ? 'COD request confirmed' : 'Payment confirmed', active: true },
    { title: 'Seller packing', text: 'Invoice and package prep', active: true },
    { title: 'Courier pickup', text: 'Tracking starts soon', active: false },
    { title: 'Delivery', text: 'Expected in 5-7 days', active: false },
  ];

  const detailRows = [
    { label: 'Order ID', value: orderCode },
    { label: 'Payment Method', value: isCod ? 'Cash on Delivery' : 'Online Payment' },
    { label: 'Payment Status', value: isCod ? 'Pay on delivery' : payStatus },
    { label: 'Estimated Delivery', value: '5-7 business days' },
  ];

  if (txRef) detailRows.splice(3, 0, { label: 'Transaction Ref', value: txRef });

  return (
    <main
      style={{
        minHeight: 'calc(100vh - 72px)',
        background: '#F7F2EC',
        padding: '42px 16px 80px',
      }}
    >
      <div
        style={{
          maxWidth: 1120,
          margin: '0 auto',
          opacity: show ? 1 : 0,
          transform: show ? 'translateY(0)' : 'translateY(18px)',
          transition: 'opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <section
          style={{
            overflow: 'hidden',
            border: '1px solid #E8DCCF',
            borderRadius: 14,
            background: '#FFFFFF',
            boxShadow: '0 18px 48px rgba(45, 30, 19, 0.10)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 30,
              padding: 'clamp(22px, 4vw, 46px)',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  width: 64,
                  height: 64,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  background: '#F8EDE5',
                  color: '#8A1024',
                  border: '1px solid #D7B992',
                  boxShadow: '0 10px 22px rgba(138, 16, 36, 0.12)',
                }}
              >
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>

              <p style={{ marginTop: 22, marginBottom: 8, color: '#B78045', fontSize: 12, fontWeight: 900, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                Thank you for shopping with Surmuk
              </p>
              <h1 style={{ margin: 0, color: '#17120F', fontSize: 'clamp(30px, 4vw, 46px)', lineHeight: 1.05, fontWeight: 950, letterSpacing: 0 }}>
                {isCod ? 'COD order placed successfully' : 'Order confirmed successfully'}
              </h1>
              <p style={{ marginTop: 16, maxWidth: 560, color: '#6F665E', fontSize: 16, lineHeight: 1.7 }}>
                {isCod
                  ? 'Your order is confirmed. Please pay the final amount in cash when the courier delivers your package.'
                  : 'Your payment is confirmed. We are preparing your package and will update tracking details soon.'}
              </p>

              <div
                style={{
                  marginTop: 22,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 12,
                }}
              >
                <div style={{ borderRadius: 10, background: '#FFF7ED', border: '1px solid #FED7AA', padding: 16 }}>
                  <p style={{ margin: 0, color: '#9A3412', fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {isCod ? 'Cash to keep ready' : 'Payment status'}
                  </p>
                  <p style={{ margin: '8px 0 0', color: '#17120F', fontSize: 18, fontWeight: 950 }}>
                    {isCod ? 'Pay on delivery' : 'Paid online'}
                  </p>
                </div>
                <div style={{ borderRadius: 10, background: '#F0FDF4', border: '1px solid #BBF7D0', padding: 16 }}>
                  <p style={{ margin: 0, color: '#15803D', fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Delivery window
                  </p>
                  <p style={{ margin: '8px 0 0', color: '#17120F', fontSize: 18, fontWeight: 950 }}>5-7 business days</p>
                </div>
              </div>
            </div>

            <aside
              style={{
                borderRadius: 12,
                border: '1px solid #E8DCCF',
                background: '#FBF8F4',
                padding: 22,
              }}
            >
              <h2 style={{ margin: '0 0 18px', color: '#17120F', fontSize: 20, fontWeight: 950 }}>Order details</h2>
              <div style={{ display: 'grid', gap: 14 }}>
                {detailRows.map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 18,
                      paddingBottom: 14,
                      borderBottom: '1px solid #E8DCCF',
                    }}
                  >
                    <span style={detailLabelStyle}>{row.label}</span>
                    <span style={detailValueStyle}>{row.value}</span>
                  </div>
                ))}
              </div>
              {isCod && (
                <div style={{ marginTop: 18, borderRadius: 10, background: '#FFFFFF', border: '1px solid #FED7AA', padding: 14, color: '#9A3412', fontSize: 14, lineHeight: 1.55 }}>
                  Keep exact cash ready. Delivery partner will collect payment only at doorstep after package handover.
                </div>
              )}
            </aside>
          </div>
        </section>

        <section
          style={{
            marginTop: 18,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.6fr) minmax(280px, 0.8fr)',
            gap: 18,
          }}
          className="success-grid"
        >
          <div style={{ borderRadius: 14, border: '1px solid #E8DCCF', background: '#FFFFFF', padding: '24px clamp(18px, 3vw, 30px)', boxShadow: '0 12px 30px rgba(45, 30, 19, 0.06)' }}>
            <h2 style={{ margin: '0 0 20px', color: '#17120F', fontSize: 21, fontWeight: 950 }}>What happens next</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
              {steps.map((step, index) => (
                <div key={step.title} style={{ position: 'relative', borderRadius: 12, border: '1px solid #ECE2D8', background: step.active ? '#FFFBF7' : '#FFFFFF', padding: 16 }}>
                  <div style={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: '50%', background: step.active ? '#8A1024' : '#F0E7DF', color: step.active ? '#FFFFFF' : '#7C736A', fontSize: 13, fontWeight: 950 }}>
                    {index + 1}
                  </div>
                  <p style={{ margin: '14px 0 4px', color: '#17120F', fontSize: 14, fontWeight: 950 }}>{step.title}</p>
                  <p style={{ margin: 0, color: '#7C736A', fontSize: 13, lineHeight: 1.45 }}>{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ borderRadius: 14, border: '1px solid #E8DCCF', background: '#FFFFFF', padding: 24, boxShadow: '0 12px 30px rgba(45, 30, 19, 0.06)' }}>
            <p style={{ margin: 0, color: '#17120F', fontSize: 19, fontWeight: 950 }}>Need help?</p>
            <p style={{ margin: '8px 0 18px', color: '#6F665E', fontSize: 14, lineHeight: 1.6 }}>For order changes, delivery questions, or payment help, contact support with your order ID.</p>
            <a href="tel:7665964295" style={{ display: 'block', color: '#8A1024', fontSize: 16, fontWeight: 950, textDecoration: 'none' }}>+91 7665964295</a>
            <a href="mailto:sureshghasal.devops@gmail.com" style={{ display: 'block', marginTop: 6, color: '#6F665E', fontSize: 14, textDecoration: 'underline' }}>sureshghasal.devops@gmail.com</a>
          </div>
        </section>

        <div
          style={{
            marginTop: 22,
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Link href="/shop" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                minWidth: 220,
                justifyContent: 'center',
                borderRadius: 999,
                background: '#8A1024',
                color: '#FFFFFF',
                padding: '14px 24px',
                fontSize: 13,
                fontWeight: 950,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                boxShadow: '0 10px 20px rgba(138, 16, 36, 0.18)',
              }}
            >
              Continue shopping
            </span>
          </Link>
          <Link href="/profile" style={{ textDecoration: 'none' }}>
            <span
              style={{
                display: 'inline-flex',
                minWidth: 220,
                justifyContent: 'center',
                borderRadius: 999,
                border: '1px solid #8A1024',
                background: '#FFFFFF',
                color: '#8A1024',
                padding: '13px 24px',
                fontSize: 13,
                fontWeight: 950,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              View orders
            </span>
          </Link>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 820px) {
          .success-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#F7F2EC' }}>
      <Suspense
        fallback={
          <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: '#7C736A', fontSize: 13, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Processing order confirmation...
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  );
}
