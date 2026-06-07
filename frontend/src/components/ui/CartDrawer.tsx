'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cart';

const FREE_SHIPPING_AT = 999;

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    subtotal,
    shippingCharge,
    total,
    totalItems,
  } = useCartStore();

  const sub = subtotal();
  const ship = shippingCharge();
  const tot = total();
  const itemCount = totalItems();
  const freeShippingProgress = Math.min(100, (sub / FREE_SHIPPING_AT) * 100);
  const freeShippingBalance = Math.max(0, FREE_SHIPPING_AT - sub);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-50 animate-fade-in cursor-default"
          style={{ background: 'rgba(18, 14, 12, 0.42)', backdropFilter: 'blur(2px)' }}
          onClick={closeCart}
          aria-label="Close cart overlay"
        />
      )}

      <aside
        id="cart-drawer"
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[440px] flex-col border-l border-[#eadfd4] bg-[#fbf8f4] shadow-2xl transition-transform duration-300 ease-out"
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
        aria-hidden={!isOpen}
      >
        <header className="flex items-start justify-between border-b border-[#eadfd4] bg-white px-5 py-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#c0254a]">Shopping Bag</p>
            <h2 className="mt-1 text-[24px] font-black leading-tight text-[#1f1a17]">Your Cart</h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[#81776f]">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            id="cart-close-btn"
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="pressable grid h-9 w-9 place-items-center rounded-full border border-[#eadfd4] bg-white text-[#1f1a17] hover:bg-[#fff5f7]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        {items.length > 0 && (
          <section className="border-b border-[#eadfd4] bg-white px-5 py-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#1f1a17]">
                {freeShippingBalance === 0
                  ? 'Free shipping unlocked'
                  : `Add ${formatINR(freeShippingBalance)} for free shipping`}
              </span>
              <span className={freeShippingBalance === 0 ? 'font-black text-emerald-700' : 'font-black text-[#c0254a]'}>
                {Math.round(freeShippingProgress)}%
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f1e8df]">
              <div
                className="h-full rounded-full bg-[#c0254a] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
            {freeShippingBalance === 0 && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">Shipping charge has been removed from this order.</p>
            )}
          </section>
        )}

        <main className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-5 text-center">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-white text-[#c0254a] shadow-sm">
                <svg className="h-9 w-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.4} d="M6 8h12l-1 13H7L6 8Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.4} d="M9 8a3 3 0 0 1 6 0" />
                </svg>
              </div>
              <h3 className="mt-5 text-xl font-black text-[#1f1a17]">Your bag is empty</h3>
              <p className="mt-2 max-w-[260px] text-sm leading-6 text-[#756d66]">
                Add fashion, jewellery, or beauty picks and they will appear here.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="pressable mt-6 inline-flex h-11 items-center justify-center rounded-md bg-[#c0254a] px-6 text-xs font-black uppercase tracking-[0.12em] text-white no-underline"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {items.map((item) => (
                <article
                  key={`${item.product.id}-${item.selectedOption}`}
                  className="soft-card animate-fade-in rounded-lg border border-[#eadfd4] bg-white p-3"
                >
                  <div className="grid grid-cols-[82px_minmax(0,1fr)] gap-3">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-[#f5f0eb]">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="82px"
                        unoptimized
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="line-clamp-2 text-sm font-black leading-snug text-[#1f1a17]">{item.product.name}</h4>
                          <p className="mt-1 text-xs font-semibold text-[#756d66]">Option: {item.selectedOption}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product.id, item.selectedOption)}
                          className="pressable grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#fbf8f4] text-[#8a817a] hover:bg-[#fff0f2] hover:text-[#c0254a]"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      <div className="mt-3 flex items-end justify-between gap-3">
                        <div className="inline-flex h-9 items-center overflow-hidden rounded-md border border-[#eadfd4] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.selectedOption, item.quantity - 1)}
                            className="pressable grid h-9 w-9 place-items-center text-base font-black text-[#756d66] hover:bg-[#fbf8f4]"
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="grid h-9 min-w-9 place-items-center border-x border-[#eadfd4] px-3 text-sm font-black text-[#1f1a17]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.selectedOption, item.quantity + 1)}
                            className="pressable grid h-9 w-9 place-items-center text-base font-black text-[#756d66] hover:bg-[#fbf8f4]"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-black text-[#1f1a17]">{formatINR(item.product.price * item.quantity)}</p>
                          <p className="mt-0.5 text-[11px] font-semibold text-[#9a938b]">{formatINR(item.product.price)} each</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {items.length > 0 && (
          <footer className="border-t border-[#eadfd4] bg-white px-5 py-4 shadow-[0_-10px_28px_rgba(31,26,23,0.06)]">
            <div className="rounded-lg bg-[#fbf8f4] p-4">
              <div className="flex justify-between text-sm text-[#756d66]">
                <span>Items subtotal</span>
                <span className="font-bold text-[#1f1a17]">{formatINR(sub)}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm text-[#756d66]">
                <span>Shipping</span>
                <span className={ship === 0 ? 'font-black text-emerald-700' : 'font-bold text-[#1f1a17]'}>
                  {ship === 0 ? 'FREE' : formatINR(ship)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#eadfd4] pt-3">
                <span className="text-base font-black text-[#1f1a17]">Total</span>
                <span className="text-xl font-black text-[#c0254a]">{formatINR(tot)}</span>
              </div>
            </div>

            <Link href="/checkout" onClick={closeCart} className="mt-4 block no-underline">
              <button
                id="checkout-btn"
                type="button"
                className="pressable h-12 w-full rounded-md border-0 bg-[#c0254a] text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_12px_22px_rgba(192,37,74,0.22)] hover:bg-[#a91f3f]"
              >
                Proceed to Checkout
              </button>
            </Link>
            <button
              type="button"
              onClick={closeCart}
              className="pressable mt-3 h-10 w-full rounded-md border border-[#eadfd4] bg-white text-xs font-black uppercase tracking-[0.12em] text-[#1f1a17] hover:bg-[#fbf8f4]"
            >
              Continue Shopping
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
