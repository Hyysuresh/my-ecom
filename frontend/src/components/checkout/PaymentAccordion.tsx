'use client';

import CardPreview from './CardPreview';
import {
  formatCardCvvInput,
  formatCardExpiryInput,
  formatCardNumberInput,
  getEmiOptions,
  NET_BANKING_OPTIONS,
  WALLET_OPTIONS,
} from './paymentUtils';

interface PaymentAccordionProps {
  activePaymentMethod: string;
  setActivePaymentMethod: (method: string) => void;
  isRazorpayEnabled: boolean;
  payableAmt: number;
  cardNumber: string;
  setCardNumber: (val: string) => void;
  cardName: string;
  setCardName: (val: string) => void;
  cardExpiry: string;
  setCardExpiry: (val: string) => void;
  cardCvv: string;
  setCardCvv: (val: string) => void;
  saveCard: boolean;
  setSaveCard: (val: boolean) => void;
  selectedBank: string;
  setSelectedBank: (bank: string) => void;
  selectedEmi: string;
  setSelectedEmi: (emi: string) => void;
  upiId: string;
  setUpiId: (val: string) => void;
  isUpiVerified: boolean;
  setIsUpiVerified: (val: boolean) => void;
  handleVerifyUpiId: () => void;
  upiApp: string;
  setUpiApp: (val: string) => void;
  razorpayQr: { id: string; imageUrl: string } | null;
  isGeneratingQr: boolean;
  isQrPaid: boolean;
  isVerifyingQr: boolean;
  handleVerifyQrPayment: () => void;
}

export default function PaymentAccordion({
  activePaymentMethod,
  setActivePaymentMethod,
  isRazorpayEnabled,
  payableAmt,
  cardNumber,
  setCardNumber,
  cardName,
  setCardName,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  saveCard,
  setSaveCard,
  selectedBank,
  setSelectedBank,
  selectedEmi,
  setSelectedEmi,
  upiId,
  setUpiId,
  isUpiVerified,
  setIsUpiVerified,
  handleVerifyUpiId,
  upiApp,
  setUpiApp,
  razorpayQr,
  isGeneratingQr,
  isQrPaid,
  isVerifyingQr,
  handleVerifyQrPayment
}: PaymentAccordionProps) {
  
  // Card Inputs Formatting
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(formatCardNumberInput(e.target.value));
  };

  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardExpiry(formatCardExpiryInput(e.target.value));
  };

  const handleCardCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardCvv(formatCardCvvInput(e.target.value));
  };

  return (
    <div className="card">
      <div className="card-head">
        <h3>
          <span className="badge-num active">2</span> 
          Payment Method
        </h3>
      </div>
      
      <div className="pay-methods">
        {/* Row 1: UPI */}
        <div 
          className={`pay-row ${activePaymentMethod === 'upi' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('upi')}
        >
          <div className="pay-icon">🔐</div>
          <div className="pay-label">
            <div className="title">UPI</div>
            <div className="sub">Google Pay, PhonePe, Paytm & more</div>
          </div>
          <div className="pay-radio"></div>
        </div>
        
        {activePaymentMethod === 'upi' && (
          <div className="upi-expand">
            {/* Dynamic Razorpay UPI QR */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#fff', border: '1px solid #e0e0e0', padding: '16px', borderRadius: '6px', marginBottom: '14px' }}>
              <p style={{ fontSize: '12px', fontWeight: '700', color: '#c0254a', marginBottom: '8px' }}>
                {isRazorpayEnabled ? 'DYNAMIC UPI QR CODE (REAL)' : 'MOCK UPI QR CODE (DEMO)'}
              </p>
              
              {isGeneratingQr ? (
                <div style={{ height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#c0254a', animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '12px', color: '#666', marginLeft: '8px' }}>Generating QR...</span>
                </div>
              ) : razorpayQr ? (
                <img 
                  src={razorpayQr.imageUrl} 
                  alt="Razorpay QR Code"
                  style={{ width: '150px', height: '150px', border: '1px solid #ddd', padding: '4px' }}
                />
              ) : (
                /* Mock QR SVG */
                <svg width="150" height="150" viewBox="0 0 100 100" style={{ border: '1px solid #ddd', padding: '6px' }}>
                  <rect width="100" height="100" fill="#fff" />
                  <rect x="5" y="5" width="25" height="25" fill="#282c3f" />
                  <rect x="8" y="8" width="19" height="19" fill="#fff" />
                  <rect x="11" y="11" width="13" height="13" fill="#282c3f" />
                  
                  <rect x="70" y="5" width="25" height="25" fill="#282c3f" />
                  <rect x="73" y="8" width="19" height="19" fill="#fff" />
                  <rect x="76" y="11" width="13" height="13" fill="#282c3f" />
                  
                  <rect x="5" y="70" width="25" height="25" fill="#282c3f" />
                  <rect x="8" y="73" width="19" height="19" fill="#fff" />
                  <rect x="11" y="76" width="13" height="13" fill="#282c3f" />

                  {/* Random mock QR pixels */}
                  <rect x="35" y="10" width="8" height="8" fill="#282c3f" />
                  <rect x="50" y="5" width="12" height="6" fill="#282c3f" />
                  <rect x="40" y="25" width="15" height="15" fill="#2c3e50" />
                  <rect x="15" y="45" width="10" height="18" fill="#282c3f" />
                  <rect x="45" y="50" width="20" height="12" fill="#282c3f" />
                  <rect x="75" y="40" width="15" height="20" fill="#2c3e50" />
                  <rect x="55" y="75" width="12" height="15" fill="#282c3f" />
                  <rect x="75" y="75" width="15" height="15" fill="#282c3f" />
                </svg>
              )}

              <div style={{ marginTop: '10px', textAlign: 'center' }}>
                <p style={{ fontSize: '11px', color: '#888' }}>
                  Scan using any UPI App (GPay, PhonePe, Paytm, etc.)
                </p>
                <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#282c3f', marginTop: '4px' }}>
                  Payable Amount: ₹{payableAmt}
                </p>
              </div>

              {!isQrPaid ? (
                <button 
                  onClick={handleVerifyQrPayment}
                  disabled={isVerifyingQr}
                  className="verify-btn" 
                  style={{ marginTop: '12px', background: '#2ecc71', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {isVerifyingQr ? (
                    <>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2.5px solid transparent', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
                      Verifying...
                    </>
                  ) : (
                    'VERIFY PAYMENT'
                  )}
                </button>
              ) : (
                <div style={{ marginTop: '12px', color: '#2ecc71', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  ✓ PAYMENT VERIFIED
                </div>
              )}
            </div>

            <div className="upi-apps">
              <div className={`upi-app ${upiApp === 'PhonePe' ? 'selected' : ''}`} onClick={() => setUpiApp('PhonePe')}><span>🟢</span> PhonePe</div>
              <div className={`upi-app ${upiApp === 'Google Pay' ? 'selected' : ''}`} onClick={() => setUpiApp('Google Pay')}><span>🔵</span> Google Pay</div>
              <div className={`upi-app ${upiApp === 'Paytm' ? 'selected' : ''}`} onClick={() => setUpiApp('Paytm')}><span>🔵</span> Paytm</div>
              <div className={`upi-app ${upiApp === 'BHIM' ? 'selected' : ''}`} onClick={() => setUpiApp('BHIM')}><span>🟣</span> BHIM</div>
              <div className={`upi-app ${upiApp === 'Amazon Pay' ? 'selected' : ''}`} onClick={() => setUpiApp('Amazon Pay')}><span></span> Amazon Pay</div>
            </div>
            
            {!isRazorpayEnabled && (
              <>
                <div style={{ marginTop: '14px', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Or enter UPI ID</div>
                <div className="upi-input-row">
                  <input 
                    className="upi-input" 
                    placeholder="yourname@upi" 
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      setIsUpiVerified(false);
                    }}
                  />
                  <button 
                    onClick={handleVerifyUpiId}
                    className="verify-btn"
                    style={{ background: isUpiVerified ? '#2ecc71' : '#282c3f' }}
                  >
                    {isUpiVerified ? 'VERIFIED ✓' : 'VERIFY'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Row 2: Credit / Debit Card */}
        <div 
          className={`pay-row ${activePaymentMethod === 'card' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('card')}
        >
          <div className="pay-icon">💳</div>
          <div className="pay-label">
            <div className="title">Credit / Debit Card</div>
            <div className="sub">Visa, Mastercard, RuPay, Amex</div>
          </div>
          <div className="pay-radio"></div>
        </div>

        {activePaymentMethod === 'card' && (
          <div className="upi-expand" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            {isRazorpayEnabled ? (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <p style={{ fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
                  Pay securely with your Credit or Debit card using Razorpay Checkout.
                </p>
                <p style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                  Click the &quot;PAY SECURELY&quot; button below to open the payment modal.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr md(1.58/1)', gap: '16px', alignItems: 'center' }}>
                {/* Live Card Preview Mockup */}
                <CardPreview 
                  cardNumber={cardNumber}
                  cardName={cardName}
                  cardExpiry={cardExpiry}
                  cardCvv={cardCvv}
                />

                {/* Card Inputs Form */}
                <div className="card-inputs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="inp-group full">
                    <label>Card Number</label>
                    <input 
                      placeholder="0000  0000  0000  0000" 
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength={19}
                    />
                  </div>
                  <div className="inp-group full">
                    <label>Name on Card</label>
                    <input 
                      placeholder="As printed on card" 
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                  </div>
                  <div className="inp-group">
                    <label>Expiry</label>
                    <input 
                      placeholder="MM / YY" 
                      value={cardExpiry}
                      onChange={handleCardExpiryChange}
                      maxLength={5}
                    />
                  </div>
                  <div className="inp-group">
                    <label>CVV</label>
                    <input 
                      placeholder="•••" 
                      value={cardCvv}
                      onChange={handleCardCvvChange}
                      maxLength={3}
                      type="password"
                    />
                  </div>
                </div>
              </div>
            )}

            {!isRazorpayEnabled && (
              <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input 
                  type="checkbox" 
                  id="save-card" 
                  checked={saveCard}
                  onChange={(e) => setSaveCard(e.target.checked)}
                />
                <label htmlFor="save-card" style={{ fontSize: '12px', color: '#666', cursor: 'pointer' }}>
                  Save card for future payments
                </label>
              </div>
            )}
          </div>
        )}

        {/* Row 3: Net Banking */}
        <div 
          className={`pay-row ${activePaymentMethod === 'nb' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('nb')}
        >
          <div className="pay-icon">🏦</div>
          <div className="pay-label">
            <div className="title">Net Banking</div>
            <div className="sub">All major Indian banks supported</div>
          </div>
          <div className="pay-radio"></div>
        </div>

        {activePaymentMethod === 'nb' && (
          <div className="upi-expand">
            <div className="nb-grid">
              {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', '+ More'].map((bank) => (
                <div 
                  key={bank}
                  className={`nb-bank ${selectedBank === bank ? 'selected' : ''}`}
                  onClick={() => setSelectedBank(bank)}
                >
                  {bank}
                </div>
              ))}
            </div>
            {isRazorpayEnabled && selectedBank && (
              <p style={{ fontSize: '11px', color: '#888', marginTop: '10px', textAlign: 'center' }}>
                Selected bank: <strong>{selectedBank}</strong>. Payment will proceed securely via Razorpay Checkout.
              </p>
            )}
          </div>
        )}

        {/* Row 4: EMI */}
        <div 
          className={`pay-row ${activePaymentMethod === 'emi' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('emi')}
        >
          <div className="pay-icon">📆</div>
          <div className="pay-label">
            <div className="title">EMI</div>
            <div className="sub">No cost EMI available on select cards</div>
          </div>
          <div className="pay-radio"></div>
        </div>

        {activePaymentMethod === 'emi' && (
          <div className="upi-expand">
            <div className="emi-grid">
              {[
                { id: 'hdfc3', mo: `₹${Math.round(payableAmt / 3)}/mo`, label: '3 months', bank: 'No Cost • HDFC' },
                { id: 'icici6', mo: `₹${Math.round(payableAmt / 6)}/mo`, label: '6 months', bank: 'No Cost • ICICI' },
                { id: 'sbi12', mo: `₹${Math.round((payableAmt + 200) / 12)}/mo`, label: '12 months', bank: '₹200 interest' }
              ].map((emi) => (
                <div 
                  key={emi.id}
                  className={`emi-card ${selectedEmi === emi.id ? 'selected' : ''}`}
                  onClick={() => setSelectedEmi(emi.id)}
                >
                  <div className="mo">{emi.mo}</div>
                  <div className="label">{emi.label}</div>
                  <div className="bank">{emi.bank}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Row 5: Cash on Delivery */}
        <div 
          className={`pay-row ${activePaymentMethod === 'cod' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('cod')}
        >
          <div className="pay-icon">💵</div>
          <div className="pay-label">
            <div className="title">Cash on Delivery</div>
            <div className="sub">Pay when your order arrives</div>
          </div>
          <div className="pay-radio"></div>
        </div>

        {activePaymentMethod === 'cod' && (
          <div className="upi-expand">
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '12px', color: '#666', lineHeight: '1.6' }}>
              <span style={{ fontSize: '18px' }}>💵</span>
              <div>
                <p style={{ fontWeight: 'bold', color: '#282c3f', marginBottom: '2px' }}>Cash on Delivery Confirmation</p>
                <p>You will pay for your products in cash once the courier agent delivers the package to your address. Please ensure exact change is prepared.</p>
              </div>
            </div>
          </div>
        )}

        {/* Row 6: Wallets */}
        <div 
          className={`pay-row ${activePaymentMethod === 'wallet' ? 'active' : ''}`}
          onClick={() => setActivePaymentMethod('wallet')}
        >
          <div className="pay-icon">👛</div>
          <div className="pay-label">
            <div className="title">Wallets</div>
            <div className="sub">Paytm, Mobikwik, Freecharge</div>
          </div>
          <div className="pay-radio"></div>
        </div>

        {activePaymentMethod === 'wallet' && (
          <div className="upi-expand">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['Paytm Wallet', 'PhonePe Wallet', 'Mobikwik', 'Freecharge', 'Airtel Money'].map((wallet) => (
                <div 
                  key={wallet}
                  style={{ border: '1px solid #ddd', background: '#fff', borderRadius: '6px', padding: '8px 12px', fontSize: '12px', color: '#444', fontWeight: 600, cursor: 'pointer' }}
                >
                  {wallet}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
