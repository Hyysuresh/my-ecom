'use client';

import Link from 'next/link';

export default function CheckoutTopbar() {
  return (
    <div className="topbar">
      <Link href="/" className="flex items-center shrink-0">
        <img
          src="/logo.png"
          alt="Surmuk Logo"
          className="w-auto object-contain"
          style={{ height: '40px' }}
        />
      </Link>
      <div className="steps">
        <div className="step done">
          <div className="step-num">✓</div>
          <span>Cart</span>
        </div>
        <div className="step-div"></div>
        <div className="step done">
          <div className="step-num">✓</div>
          <span>Address</span>
        </div>
        <div className="step-div"></div>
        <div className="step active">
          <div className="step-num">3</div>
          <span>Payment</span>
        </div>
        <div className="step-div"></div>
        <div className="step">
          <div className="step-num">4</div>
          <span>Confirm</span>
        </div>
      </div>
      <div className="secure">
        <span>🔒</span>
        100% Secure Checkout
      </div>
    </div>
  );
}
