import React, { useState } from 'react';

interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

interface StripeCheckoutProps {
  cartItems: CartItem[];
  userId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const sdk = () => (window as any).__PBC_SDK__;

const StripeCheckout: React.FC<StripeCheckoutProps> = ({ cartItems, userId, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cardNumber, setCardNumber] = useState('4242424242424242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('123');
  const [step, setStep] = useState<'form' | 'processing' | 'done'>('form');

  const totalAmount = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handlePay = async () => {
    setLoading(true);
    setError('');
    try {
      const intentResult = await sdk().callAPI('payment', 'POST', '/checkout/create-intent', {
        userId,
        cartItems,
        totalAmount,
      }) as { paymentIntentId: string; transactionId: string };

      setStep('processing');
      await new Promise((r) => setTimeout(r, 1500));

      await sdk().callAPI('payment', 'POST', '/checkout/confirm', {
        paymentIntentId: intentResult.paymentIntentId,
      });

      setStep('done');
      sdk().emit('PAY:PAYMENT_COMPLETED', {
        userId,
        amount: totalAmount,
        transactionId: intentResult.transactionId,
      });

      setTimeout(onSuccess, 1500);
    } catch (err: any) {
      setError(err.message || 'Payment failed');
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'done') {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>&#10003;</div>
        <h3 style={{ color: '#4ade80', fontSize: '1.25rem', marginBottom: '8px' }}>Payment Successful!</h3>
        <p style={{ color: '#a1a1aa', fontSize: '0.85rem' }}>Your order is being processed...</p>
      </div>
    );
  }

  if (step === 'processing') {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '1.25rem', color: '#fbbf24', marginBottom: '12px' }}>Processing payment...</div>
        <p style={{ color: '#71717a', fontSize: '0.85rem' }}>Please do not close this page.</p>
      </div>
    );
  }

  return (
    <div style={{ background: '#18181b', borderRadius: '12px', border: '1px solid #27272a', padding: '24px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e4e4e7', marginBottom: '20px' }}>
        Payment Details (Test Mode)
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={labelStyle}>Card Number</label>
          <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} style={inputStyle} placeholder="4242 4242 4242 4242" />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Expiry</label>
            <input value={expiry} onChange={(e) => setExpiry(e.target.value)} style={inputStyle} placeholder="MM/YY" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>CVC</label>
            <input value={cvc} onChange={(e) => setCvc(e.target.value)} style={inputStyle} placeholder="123" />
          </div>
        </div>
        {error && <div style={{ color: '#f87171', fontSize: '0.8rem' }}>{error}</div>}
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid #3f3f46', borderRadius: '8px', color: '#a1a1aa', cursor: 'pointer', fontSize: '0.9rem' }}>
            Cancel
          </button>
          <button onClick={handlePay} disabled={loading} style={{ flex: 2, padding: '12px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontSize: '0.9rem', opacity: loading ? 0.6 : 1 }}>
            Pay ${totalAmount.toFixed(2)}
          </button>
        </div>
      </div>
      <p style={{ marginTop: '14px', fontSize: '0.7rem', color: '#52525b', textAlign: 'center' }}>
        Test mode: Use card 4242 4242 4242 4242 with any future expiry and CVC.
      </p>
    </div>
  );
};

const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.75rem', color: '#a1a1aa', marginBottom: '4px' };
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: '#09090b', border: '1px solid #27272a', borderRadius: '6px', color: '#e4e4e7', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' as const };

export default StripeCheckout;
