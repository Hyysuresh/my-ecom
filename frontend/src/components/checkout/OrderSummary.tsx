'use client';

import { CartItem } from '@/types';

interface OrderSummaryProps {
  items: CartItem[];
  mrpTotal: number;
  productDiscount: number;
  shippingChargeVal: number | string;
  couponCode: string;
  setCouponCode: (val: string) => void;
  appliedCoupon: string;
  couponDiscount: number;
  handleApplyCoupon: () => void;
  payableAmt: number;
  activePaymentMethod: string;
  submitting: boolean;
  handlePlaceOrder: () => void;
}

export default function OrderSummary({
  items,
  mrpTotal,
  productDiscount,
  shippingChargeVal,
  couponCode,
  setCouponCode,
  appliedCoupon,
  couponDiscount,
  handleApplyCoupon,
  payableAmt,
  activePaymentMethod,
  submitting,
  handlePlaceOrder,
}: OrderSummaryProps) {
  const isCod = activePaymentMethod === 'cod';
  const buttonLabel = isCod ? `PLACE COD ORDER - ₹${payableAmt}` : `PAY ₹${payableAmt} SECURELY →`;

  return (
    <div className="right">
      <div className="order-card">
        <div className="order-head">Order Summary ({items.length} items)</div>

        <div className="order-items" style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {items.map((item, index) => (
            <div key={index} className="order-item">
              <div className="item-img">
                {item.product.image ? (
                  <img src={item.product.image} alt={item.product.name} />
                ) : (
                  <div className="item-img-placeholder">Product</div>
                )}
              </div>
              <div className="item-info">
                <div className="item-brand">{item.product.badge || 'Surmuk Brand'}</div>
                <div className="item-name">{item.product.name}</div>
                <div className="item-meta">Size: {item.selectedOption} &nbsp;•&nbsp; Qty: {item.quantity}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="item-price">₹{item.product.price * item.quantity}</div>
                {item.product.old_price && (
                  <div className="item-old">₹{item.product.old_price * item.quantity}</div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="divider"></div>

        <div className="coupon-row">
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#282c3f', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#c0254a' }}>Coupon</span>
            Apply Coupon
          </div>
          <div className="coupon-input">
            <input
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button className="coupon-btn" onClick={handleApplyCoupon}>
              {appliedCoupon ? 'APPLIED' : 'APPLY'}
            </button>
          </div>
          <div
            style={{ marginTop: '8px', fontSize: '11px', color: '#c0254a', cursor: 'pointer' }}
            onClick={() => setCouponCode('SURMUK200')}
          >
            Use code <strong>SURMUK200</strong> to get ₹200 off!
          </div>
        </div>

        <div className="price-breakdown">
          <div className="price-row">
            <span>MRP Total</span>
            <span>₹{mrpTotal}</span>
          </div>
          <div className="price-row green">
            <span>Product Discount</span>
            <span>-₹{productDiscount}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="price-row green">
              <span>Coupon Discount</span>
              <span>-₹{couponDiscount}</span>
            </div>
          )}
          <div className="price-row">
            <span>Delivery Charges</span>
            <span style={{ color: '#2ecc71', fontWeight: 600 }}>
              {typeof shippingChargeVal === 'number' ? `₹${shippingChargeVal}` : shippingChargeVal}
            </span>
          </div>
          <div className="price-row">
            <span>Platform Fee</span>
            <span>₹20</span>
          </div>

          <div className="divider" style={{ margin: '4px 0' }}></div>

          <div className="price-row bold">
            <span>Total Payable</span>
            <span style={{ color: '#c0254a' }}>₹{payableAmt}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#2ecc71', fontWeight: 600, textAlign: 'right' }}>
            You save ₹{productDiscount + couponDiscount} on this order!
          </div>
        </div>

        {isCod && (
          <div style={{ margin: '12px 0', padding: '12px', borderRadius: 8, background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', fontSize: 12, lineHeight: 1.5 }}>
            <strong>Cash on Delivery:</strong> You will pay ₹{payableAmt} in cash when the courier delivers your order. Please keep exact change ready.
          </div>
        )}

        <button
          className="pay-btn"
          onClick={handlePlaceOrder}
          disabled={submitting}
        >
          {submitting ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2.5px solid transparent', borderTopColor: '#fff', animation: 'spin 1s linear infinite' }} />
              {isCod ? 'PLACING ORDER...' : 'PROCESSING...'}
            </div>
          ) : (
            buttonLabel
          )}
        </button>

        <div className="trust-row">
          <div className="trust-item">{isCod ? 'Pay on delivery' : 'Secure payment'}</div>
          <div className="trust-item">Free delivery</div>
          <div className="trust-item">Easy returns</div>
        </div>
      </div>

      <div className="offers-strip">
        <div className="offer-title">BEST OFFERS ON THIS ORDER</div>
        <div className="offer-item">
          <div className="dot-green"></div>
          10% off with HDFC Credit Card (min ₹3,500)
        </div>
        <div className="offer-item">
          <div className="dot-green"></div>
          Use code SURMUK200 - Get ₹200 off
        </div>
        <div className="offer-item">
          <div className="dot-green"></div>
          No-Cost EMI available on 3 & 6 months
        </div>
      </div>
    </div>
  );
}
