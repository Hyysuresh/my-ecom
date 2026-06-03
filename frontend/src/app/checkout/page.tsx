'use client';
// ============================================================
// app/checkout/page.tsx  —  Surmuk Storefront Checkout Flow
//
// Redesigned Checkout screen in Light Luxury editorial style.
// Features: delivery address validators, payment radio cards,
// mock UPI QRs, and a live card mockup preview in burgundy.
// ============================================================

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cart';
import { placeOrder } from '@/lib/api';
import type { PaymentMethod } from '@/types';
import Link from 'next/link';
import Image from 'next/image';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry'
];

function formatINR(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function MockQRCode() {
  const cells: boolean[][] = Array.from({ length: 21 }, (_, r) =>
    Array.from({ length: 21 }, (_, c) => {
      const inFinder = (r < 7 && c < 7) || (r < 7 && c > 13) || (r > 13 && c < 7);
      if (inFinder) {
        const borderR = r === 0 || r === 6;
        const borderC = c === 0 || c === 6;
        const borderR2 = r === 0 || r === 6;
        const borderC2 = c === 14 || c === 20;
        const borderR3 = r === 14 || r === 20;
        const borderC3 = c === 0 || c === 6;
        if (
          (r < 7 && c < 7 && (borderR || borderC || (r >= 2 && r <= 4 && c >= 2 && c <= 4))) ||
          (r < 7 && c > 13 && (borderR2 || borderC2 || (r >= 2 && r <= 4 && c >= 16 && c <= 18))) ||
          (r > 13 && c < 7 && (borderR3 || borderC3 || (r >= 16 && r <= 18 && c >= 2 && c <= 4)))
        ) return true;
        return false;
      }
      return ((r * 31 + c * 17 + r * c) % 3) === 0;
    })
  );

  return (
    <div className="inline-block bg-white p-3 border border-[#EAE4DC] shadow-sm">
      <svg width="130" height="130" viewBox="0 0 21 21" className="block">
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1E1B18" /> : null
          )
        )}
      </svg>
    </div>
  );
}

function SectionHeading({ step, title }: { step: number; title: string }) {
  return (
    <div className="flex items-center gap-3.5 mb-5">
      <div className="w-7 h-7 rounded-full bg-[var(--burgundy)] flex items-center justify-center font-sans text-xs font-bold text-white">
        {step}
      </div>
      <h3 className="font-serif text-lg font-bold text-[#1E1B18]">{title}</h3>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block font-sans text-[0.68rem] font-bold tracking-wider uppercase text-[#706860] mb-1.5">
      {children}
    </label>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shippingCharge, total, clearCart } = useCartStore();

  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    state: 'Rajasthan',
    pincode: '',
    upiRef: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });

  // Redirect to catalog if empty
  useEffect(() => {
    if (items.length === 0) {
      router.replace('/shop');
    }
  }, [items.length, router]);

  const updateField = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handlePlaceOrder = async () => {
    if (!form.customer_name || !form.customer_email || !form.customer_phone) {
      toast.error('Customer details are required.'); return;
    }
    if (!form.shipping_address || !form.city || !form.state || !form.pincode) {
      toast.error('Complete delivery address is required.'); return;
    }
    if (paymentMethod === 'upi' && !form.upiRef) {
      toast.error('Please enter the UPI reference code.'); return;
    }

    setPlacing(true);

    try {
      const orderItems = items.map((item) => ({
        product_id: item.product.id,
        product_name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        option: item.selectedOption,
        image: item.product.image,
      }));

      const result = await placeOrder({
        customer_name: form.customer_name,
        customer_email: form.customer_email,
        customer_phone: form.customer_phone,
        shipping_address: form.shipping_address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        items: orderItems,
        payment_method: paymentMethod,
      });

      clearCart();

      const params = new URLSearchParams({
        orderId: result.orderId,
        paymentStatus: result.paymentStatus,
        transactionRef: form.upiRef || 'MOCK_CARD_REF',
      });
      router.push(`/checkout/success?${params.toString()}`);
    } catch {
      toast.error('Failed to submit checkout. Try again.');
      setPlacing(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="min-h-screen bg-[#FAF9F5] pb-20">
      
      {/* Header */}
      <div className="bg-[#F5F2EB] border-b border-[#EAE4DC] py-10 mb-12">
        <div className="container-custom">
          <nav className="text-[0.68rem] text-[#A59E96] tracking-widest uppercase mb-2.5 flex items-center gap-1.5 font-medium">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-black">Shop</Link>
            <span>/</span>
            <span className="text-[var(--burgundy)]">Checkout</span>
          </nav>
          <h1 className="font-serif text-3xl font-bold text-[#1E1B18]">Checkout</h1>
        </div>
      </div>

      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ── LEFT SECTION: Checkout Form Forms (8 Cols) ──────────────────── */}
          <div className="lg:col-span-8 space-y-6">

            {/* 1. Customer details */}
            <div className="bg-white border border-[#EAE4DC] p-6.5">
              <SectionHeading step={1} title="Customer Information" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
                <div className="sm:col-span-2">
                  <FieldLabel>Full Name *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="text"
                    placeholder="Priya Ghasal"
                    value={form.customer_name}
                    onChange={(e) => updateField('customer_name', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Email Address *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="email"
                    placeholder="priya@example.com"
                    value={form.customer_email}
                    onChange={(e) => updateField('customer_email', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Phone Number *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="tel"
                    placeholder="e.g. 7665964295"
                    value={form.customer_phone}
                    onChange={(e) => updateField('customer_phone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* 2. Shipping details */}
            <div className="bg-white border border-[#EAE4DC] p-6.5">
              <SectionHeading step={2} title="Delivery Address" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4.5">
                <div className="sm:col-span-3">
                  <FieldLabel>Street Address *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="text"
                    placeholder="P-33 Narayan Vihar, Gajsinghpura"
                    value={form.shipping_address}
                    onChange={(e) => updateField('shipping_address', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>City *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="text"
                    placeholder="Jaipur"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Pincode *</FieldLabel>
                  <input
                    className="input-field text-xs"
                    type="text"
                    placeholder="302023"
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                  />
                </div>
                <div>
                  <FieldLabel>State *</FieldLabel>
                  <select
                    className="input-field text-xs py-2.5 cursor-pointer"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                  >
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Payment details */}
            <div className="bg-white border border-[#EAE4DC] p-6.5">
              <SectionHeading step={3} title="Payment Parameters" />
              
              {/* Radio buttons selections */}
              <div className="flex flex-col gap-3 mb-6">
                {[
                  { key: 'upi', label: 'UPI QR Transfer', desc: 'Scan and pay using PhonePe, GPay, Paytm' },
                  { key: 'card', label: 'Credit / Debit Card', desc: 'Mock payment using demo credit card details' },
                  { key: 'cod', label: 'Cash on Delivery (COD)', desc: 'Pay with cash upon delivery' }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setPaymentMethod(item.key as PaymentMethod)}
                    className="flex items-center gap-3.5 p-4 text-left transition-all border"
                    style={{
                      background: paymentMethod === item.key ? 'rgba(125,18,38,0.02)' : 'white',
                      borderColor: paymentMethod === item.key ? 'var(--burgundy)' : 'var(--border)'
                    }}
                  >
                    <div className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                      style={{
                        borderColor: paymentMethod === item.key ? 'var(--burgundy)' : 'var(--border-strong)',
                        background: paymentMethod === item.key ? 'var(--burgundy)' : 'transparent'
                      }}
                    >
                      {paymentMethod === item.key && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1E1B18]">{item.label}</p>
                      <p className="text-[0.68rem] text-[#706860] mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Dynamic Sub-Forms depending on selection */}
              {paymentMethod === 'upi' && (
                <div className="p-4 border border-[#EAE4DC] bg-[#FAF9F5] flex flex-col md:flex-row gap-6 items-center">
                  <MockQRCode />
                  <div className="flex-1 space-y-4">
                    <div>
                      <p className="text-[0.68rem] text-[#706860]">Scan the QR or complete transfer to UPI ID:</p>
                      <p className="text-sm font-bold text-[var(--burgundy)] font-mono tracking-wider mt-1 px-3 py-1.5 bg-white border border-[#EAE4DC] inline-block">
                        surmuk@upi
                      </p>
                    </div>
                    <div>
                      <FieldLabel>UPI Reference Transaction ID *</FieldLabel>
                      <input
                        className="input-field text-xs"
                        type="text"
                        placeholder="e.g. 413123456789"
                        value={form.upiRef}
                        onChange={(e) => updateField('upiRef', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-4 border border-[#EAE4DC] bg-[#FAF9F5] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Visually Stunning Card Preview */}
                  <div className="relative aspect-[1.58/1] rounded-xl text-white p-5 shadow-lg overflow-hidden border border-[var(--burgundy-light)]"
                    style={{ background: 'linear-gradient(135deg, #7D1226 0%, #3F000B 100%)' }}
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/5 -mr-6 -mt-6 pointer-events-none" />
                    <p className="text-[0.58rem] tracking-widest text-[#FAF9F5]/70 uppercase">Surmuk Privilege Card</p>
                    <p className="font-mono text-base tracking-[0.18em] my-6 text-[#FAF9F5]">
                      {form.cardNumber || '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[0.55rem] text-[#FAF9F5]/60 uppercase">Card Holder</p>
                        <p className="text-xs uppercase tracking-wide truncate max-w-[120px] font-semibold">{form.customer_name || 'Your Name'}</p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-[0.55rem] text-[#FAF9F5]/60 uppercase">Expiry</p>
                          <p className="text-xs font-mono font-semibold">{form.cardExpiry || 'MM/YY'}</p>
                        </div>
                        <div>
                          <p className="text-[0.55rem] text-[#FAF9F5]/60 uppercase">CVV</p>
                          <p className="text-xs font-mono font-semibold">{form.cardCvv ? '•••' : '•••'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Input Form Fields */}
                  <div className="space-y-3.5">
                    <div>
                      <FieldLabel>Card Number</FieldLabel>
                      <input
                        className="input-field text-xs font-mono"
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        value={form.cardNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                          const formatted = val.replace(/(.{4})/g, '$1 ').trim();
                          updateField('cardNumber', formatted);
                        }}
                        maxLength={19}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel>Expiry Date</FieldLabel>
                        <input
                          className="input-field text-xs font-mono"
                          type="text"
                          placeholder="MM/YY"
                          value={form.cardExpiry}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, '').slice(0, 4);
                            if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2);
                            updateField('cardExpiry', val);
                          }}
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <FieldLabel>CVV Code</FieldLabel>
                        <input
                          className="input-field text-xs font-mono"
                          type="password"
                          placeholder="•••"
                          value={form.cardCvv}
                          onChange={(e) => updateField('cardCvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
                          maxLength={3}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-4.5 border border-[#EAE4DC] bg-[#FAF9F5] flex gap-4 items-start text-xs text-[#706860] leading-relaxed">
                  <span className="text-lg">💵</span>
                  <div>
                    <p className="font-bold text-[#1E1B18] mb-0.5">Cash on Delivery Confirmation</p>
                    <p>You will pay for your products in cash once the courier agent delivers the package to your address. Please ensure exact change is prepared.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT SECTION: Order summary sidebar (4 Cols) ────────────────── */}
          <div className="lg:col-span-4 sticky top-28 bg-white border border-[#EAE4DC] overflow-hidden">
            <div className="p-5 bg-[#F5F2EB] border-b border-[#EAE4DC]">
              <h3 className="font-serif text-lg font-bold text-[#1E1B18]">Order Review</h3>
              <p className="text-[0.68rem] tracking-wider uppercase text-[#706860] mt-0.5">{items.length} item(s) to dispatch</p>
            </div>

            {/* Selected Items */}
            <div className="p-5 max-h-[300px] overflow-y-auto space-y-3.5 border-b border-[#EAE4DC]">
              {items.map((item) => (
                <div key={`${item.product.id}-${item.selectedOption}`} className="flex gap-3 text-xs">
                  <div className="relative w-12 h-14 bg-[#FAF9F5] border border-[#EAE4DC] shrink-0">
                    <Image src={item.product.image} alt={item.product.name} fill className="object-cover" sizes="48px" unoptimized />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-[#1E1B18] line-clamp-1">{item.product.name}</h4>
                    <p className="text-[0.62rem] text-[#706860] mt-0.5">Option: {item.selectedOption} &nbsp;x{item.quantity}</p>
                    <p className="font-bold text-[#706860] mt-1">{formatINR(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations and trigger */}
            <div className="p-5 space-y-3">
              <div className="flex justify-between text-xs text-[#706860]">
                <span>Total Subtotal</span>
                <span>{formatINR(subtotal())}</span>
              </div>
              <div className="flex justify-between text-xs text-[#706860]">
                <span>Shipping charge</span>
                <span className={shippingCharge() === 0 ? 'text-emerald-700 font-bold' : ''}>
                  {shippingCharge() === 0 ? 'FREE' : formatINR(shippingCharge())}
                </span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#1E1B18] border-t border-[#EAE4DC] pt-3.5">
                <span>Final Payable</span>
                <span className="text-[var(--burgundy)] text-base">{formatINR(total())}</span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="btn-gold w-full text-center py-3 bg-[var(--burgundy)] text-white hover:bg-[var(--burgundy-light)] font-bold uppercase text-xs tracking-wider transition-all mt-3"
                style={{ opacity: placing ? 0.6 : 1 }}
              >
                {placing ? 'Submitting Order…' : 'Place Your Order'}
              </button>

              <p className="text-[0.62rem] text-[#A59E96] text-center mt-2.5 leading-relaxed">
                By clicking, you verify this mock transaction for training/demonstration parameters.
              </p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
