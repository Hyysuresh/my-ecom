'use client';
// ============================================================
// components/ui/CartDrawer.tsx  —  Surmuk Storefront
//
// Sliding Cart Drawer in Alabaster luxury layout.
// Displays free shipping benchmarks, quantity controls,
// and totals summaries in INR.
// ============================================================

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cart';

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal, shippingCharge, total } = useCartStore();
  const sub = subtotal();
  const ship = shippingCharge();
  const tot = total();

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <>
      {/* Overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 animate-fade-in"
          style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(3px)' }}
          onClick={closeCart}
          aria-label="Close cart overlay"
        />
      )}

      {/* Drawer panel */}
      <aside
        id="cart-drawer"
        className="fixed top-0 right-0 h-full z-50 flex flex-col w-full sm:w-[420px] bg-[#FAF9F5] border-l border-[#EAE4DC] shadow-2xl transition-transform duration-400"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE4DC] bg-white">
          <div>
            <h2 className="font-serif text-xl font-bold tracking-wide">Your Cart</h2>
            <p className="text-[0.68rem] tracking-widest text-[#706860] uppercase mt-0.5">
              {items.length} {items.length === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            id="cart-close-btn"
            onClick={closeCart}
            aria-label="Close cart"
            className="w-8 h-8 flex items-center justify-center rounded-full border border-[#EAE4DC] hover:bg-[#F5F2EB] text-[#1E1B18] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Free shipping threshold progress */}
        {sub > 0 && sub < 999 && (
          <div className="px-6 py-3.5 border-b border-[#EAE4DC] text-xs text-[#706860] bg-white">
            Add <span className="font-bold text-[var(--burgundy)]">{formatINR(999 - sub)}</span> more for <span className="text-[var(--burgundy)] font-medium">FREE Shipping</span>
            <div className="mt-2 h-1 bg-[#F5F2EB]">
              <div
                className="h-1 bg-[var(--burgundy)] transition-all duration-500"
                style={{
                  width: `${Math.min(100, (sub / 999) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
        {sub >= 999 && (
          <div className="px-6 py-2.5 text-xs text-center font-semibold bg-emerald-50 text-emerald-800 border-b border-[#EAE4DC]">
            🎉 You have unlocked FREE shipping!
          </div>
        )}

        {/* Cart Item Grid */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center py-16">
              <svg className="w-12 h-12 text-[#A59E96]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
              </svg>
              <p className="font-serif text-lg font-semibold text-[#1E1B18]">Your cart is empty</p>
              <p className="text-xs text-[#706860] max-w-[200px] leading-relaxed">Fill it with Surmuk fine jewelry, clothing, and cosmetics.</p>
              <Link href="/shop" onClick={closeCart} className="btn-outline-gold mt-2 py-2 text-xs">
                Browse Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedOption}`}
                className="flex gap-4 pb-4 border-b border-[#EAE4DC] animate-fade-in"
              >
                {/* Product thumbnail */}
                <div className="relative w-18 h-22 bg-[#F5F2EB] border border-[#EAE4DC] flex-shrink-0">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="72px"
                    unoptimized
                  />
                </div>

                {/* Info and Quantities */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <h4 className="text-xs font-semibold leading-tight text-[#1E1B18] line-clamp-2">
                      {item.product.name}
                    </h4>
                    <p className="text-[0.65rem] text-[#706860] mt-1">
                      Option: <span className="font-semibold">{item.selectedOption}</span>
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2.5">
                    {/* Add / minus */}
                    <div className="flex items-center border border-[#EAE4DC] bg-white">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedOption, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-xs font-bold hover:bg-[#F5F2EB] text-[#706860] transition-colors"
                      >
                        −
                      </button>
                      <span className="text-xs w-7 text-center font-semibold text-[#1E1B18]">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedOption, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-xs font-bold hover:bg-[#F5F2EB] text-[#706860] transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Delete */}
                    <button
                      onClick={() => removeItem(item.product.id, item.selectedOption)}
                      className="text-[0.68rem] tracking-wider uppercase font-semibold text-[#A59E96] hover:text-[var(--burgundy)] transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Subtotal right align */}
                <div className="text-right flex flex-col justify-between py-0.5">
                  <span className="text-xs font-bold text-[#1E1B18]">
                    {formatINR(item.product.price * item.quantity)}
                  </span>
                  <span className="text-[0.62rem] text-[#A59E96]">
                    {formatINR(item.product.price)} each
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Sum Total Row */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#EAE4DC] bg-white">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs text-[#706860]">
                <span>Items Subtotal</span>
                <span>{formatINR(sub)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#706860]">
                <span>Shipping Charge</span>
                <span className={ship === 0 ? 'text-emerald-700 font-bold' : ''}>
                  {ship === 0 ? 'FREE' : formatINR(ship)}
                </span>
              </div>
              <div className="flex justify-between font-bold pt-2.5 border-t border-[#EAE4DC] text-sm text-[#1E1B18]">
                <span>Total Amount</span>
                <span className="text-[var(--burgundy)] text-base">{formatINR(tot)}</span>
              </div>
            </div>

            <Link href="/checkout" onClick={closeCart}>
              <button id="checkout-btn" className="btn-gold w-full text-center py-3 bg-[var(--burgundy)] text-white hover:bg-[var(--burgundy-light)] font-bold">
                Proceed to Checkout
              </button>
            </Link>
            <button
              onClick={closeCart}
              className="w-full text-center mt-3 text-[0.68rem] tracking-widest text-[#A59E96] uppercase font-semibold hover:text-[#1E1B18]"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
