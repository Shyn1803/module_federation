import React, { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

const StripeCheckout = lazy(() => import('payment_ui/StripeCheckout'));

const CheckoutPage: React.FC = () => {
  const { items, clearCart, totalAmount } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  if (!items.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '20px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '16px', color: '#e4e4e7' }}>Checkout</h1>
      <div style={{ background: '#18181b', borderRadius: '10px', border: '1px solid #27272a', padding: '16px', marginBottom: '24px' }}>
        {items.map((item) => (
          <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #1e1e21' }}>
            <span style={{ color: '#d4d4d8' }}>{item.productName} × {item.quantity}</span>
            <span style={{ color: '#e4e4e7', fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', marginTop: '8px' }}>
          <span style={{ fontWeight: 700, color: '#e4e4e7' }}>Total</span>
          <span style={{ fontWeight: 700, color: '#e4e4e7', fontSize: '1.1rem' }}>${totalAmount().toFixed(2)}</span>
        </div>
      </div>
      <Suspense fallback={<div style={{ color: '#71717a', textAlign: 'center' }}>Loading payment form...</div>}>
        <StripeCheckout
          cartItems={items}
          userId={user!.id}
          onSuccess={() => { clearCart(); navigate('/orders'); }}
          onCancel={() => navigate('/cart')}
        />
      </Suspense>
    </div>
  );
};

export default CheckoutPage;
