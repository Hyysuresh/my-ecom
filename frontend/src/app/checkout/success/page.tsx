'use client';
// ============================================================
// app/checkout/success/page.tsx  —  Surmuk Storefront
//
// Success page redesigned in Alabaster luxury layout.
// Displays order IDs, status banners, and designer contact info.
// ============================================================

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';

function SuccessContent() {
  const params       = useSearchParams();
  const orderId      = params.get('orderId') || 'N/A';
  const payStatus    = params.get('paymentStatus') || 'pending';
  const txRef        = params.get('transactionRef');
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 80);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-16 bg-[#FAF9F5] relative overflow-hidden">
      
      {/* Subtle gold decoration background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#F5F2EB]/50 -z-10 pointer-events-none" />

      {/* Main card panel */}
      <div
        className="relative z-10 bg-white border border-[#EAE4DC] p-8 md:p-12 w-full max-w-lg text-center shadow-md"
        style={{
          opacity: show ? 1 : 0,
          transform: show ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.97)',
          transition: 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
      >
        {/* Animated luxury checkmark */}
        <div className="flex justify-center mb-6">
          <svg width="80" height="80" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="2.5"
              strokeDasharray="283"
              strokeDashoffset={show ? '0' : '283'}
              style={{ transition: 'stroke-dashoffset 0.8s ease 0.1s' }}
            />
            <polyline
              points="30,52 44,66 70,36"
              fill="none"
              stroke="var(--burgundy)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60"
              strokeDashoffset={show ? '0' : '60'}
              style={{ transition: 'stroke-dashoffset 0.5s ease 0.6s' }}
            />
          </svg>
        </div>

        <h1 className="font-serif text-3xl font-bold mb-3 text-[#1E1B18]">Order Confirmed!</h1>
        <p className="text-xs text-[#706860] mb-8 leading-relaxed max-w-sm mx-auto">
          Thank you for shopping with Surmuk. Your transaction is successful, and our Jaipur design team is preparing your package.
        </p>

        {/* Order Details Metadata */}
        <div className="border border-[#EAE4DC] p-4.5 mb-8 text-left space-y-2.5 bg-[#FAF9F5]">
          <div className="flex justify-between text-xs">
            <span className="text-[#706860] font-medium">Order Reference Code</span>
            <span className="font-mono font-bold text-[var(--burgundy)] uppercase">
              #{orderId.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#706860] font-medium">Payment status</span>
            <span
              className="text-[0.62rem] font-bold uppercase px-2 py-0.5 border"
              style={{
                background: payStatus === 'paid' ? 'rgba(16,185,129,0.06)' : 'rgba(245,158,11,0.06)',
                color: payStatus === 'paid' ? '#10B981' : '#F59E0B',
                borderColor: payStatus === 'paid' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
              }}
            >
              {payStatus}
            </span>
          </div>
          {txRef && (
            <div className="flex justify-between text-xs">
              <span className="text-[#706860] font-medium">Reference Code</span>
              <span className="font-mono text-[#706860] text-[0.68rem]">{txRef}</span>
            </div>
          )}
          <div className="flex justify-between text-xs">
            <span className="text-[#706860] font-medium">Estimated Delivery</span>
            <span className="font-bold text-[#1E1B18]">5–7 Business Days</span>
          </div>
        </div>

        {/* Contact Help Info */}
        <div className="border border-[#C5A880]/30 p-4 mb-8 text-xs bg-[#F5F2EB] text-[#706860]">
          <p className="mb-2 font-medium">Questions about sizing or shipping?</p>
          <a href="tel:7665964295" className="block font-bold text-[var(--burgundy)] text-sm mb-0.5">
            📞 +91 7665964295
          </a>
          <a href="mailto:sureshghasal.devops@gmail.com" className="block text-[#706860] underline">
            ✉️ sureshghasal.devops@gmail.com
          </a>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/shop" className="flex-1">
            <button className="btn-gold w-full py-3 text-xs font-bold uppercase tracking-wider">
              Continue Shopping
            </button>
          </Link>
          <button
            className="btn-outline flex-1 py-3 text-xs font-bold uppercase tracking-wider"
            onClick={() => alert('Order tracking coming soon! Call us at +91 7665964295 for updates.')}
          >
            Track Order
          </button>
        </div>
      </div>

    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F5]">
      <Suspense fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-transparent border-t-[var(--burgundy)] animate-spin" />
          <p className="text-xs text-[#706860] font-medium tracking-widest uppercase">Processing Order confirmation…</p>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
