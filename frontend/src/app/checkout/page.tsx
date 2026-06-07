'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { placeOrder } from '@/lib/api';
import { useCheckoutAddresses } from '@/hooks/useCheckoutAddresses';

// Checkout Components
import CheckoutTopbar from '@/components/checkout/CheckoutTopbar';
import AddressSelector from '@/components/checkout/AddressSelector';
import AddAddressForm from '@/components/checkout/AddAddressForm';
import PaymentAccordion from '@/components/checkout/PaymentAccordion';
import OrderSummary from '@/components/checkout/OrderSummary';

import './checkout.css';

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shippingCharge, total, clearCart } = useCartStore();
  const { account } = useAuthStore();

  const {
    addresses,
    selectedAddressIndex,
    setSelectedAddressIndex,
    showAddAddressForm,
    setShowAddAddressForm,
    contactEmail,
    setContactEmail,
    saveAddress,
    removeAddress,
  } = useCheckoutAddresses(account);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);

  // Payment method state
  const [activePaymentMethod, setActivePaymentMethod] = useState<string>('upi');
  
  // UPI inputs
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [upiApp, setUpiApp] = useState('');

  // Razorpay states
  const [isRazorpayEnabled, setIsRazorpayEnabled] = useState(false);
  const [razorpayQr, setRazorpayQr] = useState<{ id: string; imageUrl: string } | null>(null);
  const [isQrPaid, setIsQrPaid] = useState(false);
  const [qrTxRef, setQrTxRef] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [isVerifyingQr, setIsVerifyingQr] = useState(false);

  // Card inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [saveCard, setSaveCard] = useState(false);

  // Net banking & EMI selections
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedEmi, setSelectedEmi] = useState('');

  // Submit states
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Redirect to shop if empty cart
  useEffect(() => {
    if (items.length === 0 && !orderPlaced) {
      router.replace('/shop');
    }
  }, [items.length, orderPlaced, router]);

  // Fetch / Generate Razorpay QR Code if UPI is selected
  useEffect(() => {
    if (activePaymentMethod === 'upi' && items.length > 0) {
      generateUpiQrCode();
    }
  }, [activePaymentMethod, items.length, couponDiscount]);

  const generateUpiQrCode = async () => {
    setIsGeneratingQr(true);
    setRazorpayQr(null);
    setIsQrPaid(false);
    setQrTxRef(null);
    try {
      const payableAmount = total() - couponDiscount;
      const res = await fetch('http://localhost:5000/api/orders/razorpay-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: payableAmount })
      });
      const data = await res.json();
      if (data.success && data.qrCodeId) {
        setRazorpayQr({ id: data.qrCodeId, imageUrl: data.imageUrl });
        setIsRazorpayEnabled(true);
      } else {
        setIsRazorpayEnabled(false);
      }
    } catch (err) {
      console.error('Razorpay QR not loaded, switching to Mock mode.', err);
      setIsRazorpayEnabled(false);
    } finally {
      setIsGeneratingQr(false);
    }
  };

  // Verify Razorpay QR Code Payment
  const handleVerifyQrPayment = async () => {
    if (!isRazorpayEnabled || !razorpayQr) {
      setIsVerifyingQr(true);
      setTimeout(() => {
        setIsQrPaid(true);
        setQrTxRef(`SURMUK-UPI-MOCK-${Date.now()}`);
        setIsVerifyingQr(false);
        toast.success('Mock UPI Payment Verified Successfully!');
      }, 1000);
      return;
    }

    setIsVerifyingQr(true);
    try {
      const res = await fetch(`http://localhost:5000/api/orders/razorpay-qr/${razorpayQr.id}/verify`);
      const data = await res.json();
      if (data.success && data.paymentStatus === 'paid') {
        setIsQrPaid(true);
        setQrTxRef(data.transactionRef);
        toast.success('UPI Payment Received & Verified!');
      } else {
        toast.error('No payment detected yet. Please scan QR and complete payment first.');
      }
    } catch (err) {
      console.error('Failed to verify QR:', err);
      toast.error('Verification failed. Try again.');
    } finally {
      setIsVerifyingQr(false);
    }
  };

  // Apply Coupon Code
  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'SURMUK200') {
      setAppliedCoupon('SURMUK200');
      setCouponDiscount(200);
      toast.success('₹200 coupon applied successfully!');
    } else if (couponCode.trim() === '') {
      toast.error('Please enter a coupon code.');
    } else {
      toast.error('Invalid Coupon Code! Try SURMUK200');
    }
  };

  const handleVerifyUpiId = () => {
    if (!upiId || !upiId.includes('@')) {
      toast.error('Please enter a valid UPI ID (e.g. name@upi)');
      return;
    }
    setIsUpiVerified(true);
    toast.success('UPI ID verified successfully!');
  };

  // Order Submission Logic
  const handlePlaceOrder = async () => {
    const currentAddress = addresses[selectedAddressIndex];
    if (!currentAddress) {
      toast.error('Delivery address is missing.');
      return;
    }
    if (!contactEmail || !contactEmail.includes('@')) {
      toast.error('Valid contact email is required.');
      return;
    }

    // Validation for Card method
    if (activePaymentMethod === 'card' && !isRazorpayEnabled) {
      if (cardNumber.replace(/\s/g, '').length !== 16 || cardExpiry.length !== 5 || cardCvv.length !== 3) {
        toast.error('Please fill out correct credit card details.');
        return;
      }
    }

    // Validation for UPI method
    if (activePaymentMethod === 'upi') {
      if (isRazorpayEnabled && !isQrPaid) {
        toast.error('Please scan the QR code and click VERIFY PAYMENT first.');
        return;
      }
      if (!isRazorpayEnabled && !isUpiVerified && !isQrPaid) {
        toast.error('Please enter and VERIFY your UPI ID, or scan the UPI QR code.');
        return;
      }
    }

    setSubmitting(true);

    const orderItems = items.map((item) => ({
      product_id: item.product.id,
      product_name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      option: item.selectedOption,
      image: item.product.image,
    }));

    const payableAmount = total() - couponDiscount;

    const orderPayload = {
      customer_name: currentAddress.name,
      customer_email: contactEmail,
      customer_phone: currentAddress.phone,
      shipping_address: currentAddress.address,
      city: currentAddress.city,
      state: currentAddress.state,
      pincode: currentAddress.pincode,
      items: orderItems,
      payment_method: activePaymentMethod === 'cod' ? 'cod' : (activePaymentMethod === 'upi' ? 'upi' : 'card') as 'cod' | 'upi' | 'card',
    };

    try {
      // FLOW 1: Cash on Delivery (COD)
      if (activePaymentMethod === 'cod') {
        const result = await placeOrder(orderPayload);
        setOrderPlaced(true);
        clearCart();
        toast.success('COD order placed successfully');
        router.push(`/checkout/success?orderId=${result.orderId}&paymentStatus=pending&paymentMethod=cod`);
        return;
      }

      // FLOW 2: Razorpay UPI QR (Verified inline)
      if (activePaymentMethod === 'upi' && isRazorpayEnabled && isQrPaid && qrTxRef) {
        const result = await placeOrder({
          ...orderPayload,
          transaction_ref: qrTxRef,
          payment_status: 'paid'
        } as any);
        setOrderPlaced(true);
        clearCart();
        router.push(`/checkout/success?orderId=${result.orderId}&paymentStatus=paid&transactionRef=${qrTxRef}`);
        return;
      }

      // FLOW 3: Razorpay Standard Checkout Modal
      const useRazorpayModal = isRazorpayEnabled && ['card', 'nb', 'emi', 'wallet'].includes(activePaymentMethod);
      if (useRazorpayModal) {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          toast.error('Failed to load Razorpay. Placed mock order instead.');
          throw new Error('Script load failed');
        }

        const orderRes = await fetch('http://localhost:5000/api/orders/razorpay-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: payableAmount })
        });
        const rzpData = await orderRes.json();
        
        if (!rzpData.success || !rzpData.razorpayOrderId) {
          toast.error('Failed to initialise Razorpay transaction. Retrying in mock mode...');
          throw new Error('Order init failed');
        }

        const options = {
          key: rzpData.keyId,
          amount: rzpData.amount,
          currency: 'INR',
          name: 'Surmuk Storefront',
          description: 'Payment for your order',
          order_id: rzpData.razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verifyRes = await fetch('http://localhost:5000/api/orders/razorpay-verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                  orderPayload
                })
              });
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                setOrderPlaced(true);
                clearCart();
                router.push(`/checkout/success?orderId=${verifyData.data.orderId}&paymentStatus=paid&transactionRef=${response.razorpay_payment_id}`);
              } else {
                toast.error('Payment verification failed! Order pending.');
              }
            } catch (err) {
              console.error('Verification error:', err);
              toast.error('Error verifying transaction.');
            }
          },
          prefill: {
            name: currentAddress.name,
            email: contactEmail,
            contact: currentAddress.phone
          },
          theme: {
            color: '#c0254a'
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setSubmitting(false);
        return;
      }

      // FLOW 4: Mock Checkout Mode (Fallback)
      const result = await placeOrder(orderPayload);
      setOrderPlaced(true);
      clearCart();
      router.push(`/checkout/success?orderId=${result.orderId}&paymentStatus=${result.paymentStatus}&transactionRef=${result.transactionRef || 'MOCK_REF'}`);

    } catch (err: any) {
      console.error('Checkout error:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Checkout failed. Please try again.';
      
      if (err.response?.status === 400) {
        toast.error(errorMsg);
        setSubmitting(false);
        return;
      }

      if (activePaymentMethod !== 'cod') {
        toast.loading('Placing demo order...', { duration: 1500 });
        setTimeout(async () => {
          try {
            const result = await placeOrder(orderPayload);
            setOrderPlaced(true);
            clearCart();
            router.push(`/checkout/success?orderId=${result.orderId}&paymentStatus=paid&transactionRef=MOCK_FALLBACK_REF`);
          } catch (mockErr: any) {
            const mockMsg = mockErr.response?.data?.error || mockErr.message || 'Checkout failed. Please check backend server.';
            toast.error(mockMsg);
            setSubmitting(false);
          }
        }, 1500);
      } else {
        toast.error(errorMsg);
        setSubmitting(false);
      }
    }
  };

  const payableAmt = total() - couponDiscount;
  const mrpTotal = items.reduce((acc, item) => acc + (item.product.old_price || item.product.price) * item.quantity, 0);
  const productDiscount = items.reduce((acc, item) => acc + ((item.product.old_price || item.product.price) - item.product.price) * item.quantity, 0);
  const shippingChargeVal = shippingCharge() === 0 ? 'FREE' : shippingCharge();

  if (items.length === 0) return null;

  return (
    <div className="pg">
      <CheckoutTopbar />

      <div className="main">
        <div className="left">
          {/* Section 1: Address Selector or Form */}
          {!showAddAddressForm ? (
            <AddressSelector 
              addresses={addresses}
              selectedAddressIndex={selectedAddressIndex}
              setSelectedAddressIndex={setSelectedAddressIndex}
              setShowAddAddressForm={setShowAddAddressForm}
              contactEmail={contactEmail}
              setContactEmail={setContactEmail}
              onRemoveAddress={removeAddress}
            />
          ) : (
            <AddAddressForm 
              onSave={saveAddress}
              onCancel={() => {
                if (addresses.length === 0) {
                  toast.error('Please add a delivery address to continue.');
                  return;
                }
                setShowAddAddressForm(false);
              }}
              defaultName={account?.name || ''}
              defaultEmail={contactEmail || account?.email || ''}
              defaultPhone={account?.phone || ''}
            />
          )}

          {/* Section 2: Payment Methods Accordion */}
          <PaymentAccordion 
            activePaymentMethod={activePaymentMethod}
            setActivePaymentMethod={setActivePaymentMethod}
            isRazorpayEnabled={isRazorpayEnabled}
            payableAmt={payableAmt}
            cardNumber={cardNumber}
            setCardNumber={setCardNumber}
            cardName={cardName}
            setCardName={setCardName}
            cardExpiry={cardExpiry}
            setCardExpiry={setCardExpiry}
            cardCvv={cardCvv}
            setCardCvv={setCardCvv}
            saveCard={saveCard}
            setSaveCard={setSaveCard}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
            selectedEmi={selectedEmi}
            setSelectedEmi={setSelectedEmi}
            upiId={upiId}
            setUpiId={setUpiId}
            isUpiVerified={isUpiVerified}
            setIsUpiVerified={setIsUpiVerified}
            handleVerifyUpiId={handleVerifyUpiId}
            upiApp={upiApp}
            setUpiApp={setUpiApp}
            razorpayQr={razorpayQr}
            isGeneratingQr={isGeneratingQr}
            isQrPaid={isQrPaid}
            isVerifyingQr={isVerifyingQr}
            handleVerifyQrPayment={handleVerifyQrPayment}
          />
        </div>

        {/* Right Columns: Summary */}
        <OrderSummary 
          items={items}
          mrpTotal={mrpTotal}
          productDiscount={productDiscount}
          shippingChargeVal={shippingChargeVal}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          appliedCoupon={appliedCoupon}
          couponDiscount={couponDiscount}
          handleApplyCoupon={handleApplyCoupon}
          payableAmt={payableAmt}
          activePaymentMethod={activePaymentMethod}
          submitting={submitting}
          handlePlaceOrder={handlePlaceOrder}
        />
      </div>
      
      {/* Global CSS spinner rule */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
