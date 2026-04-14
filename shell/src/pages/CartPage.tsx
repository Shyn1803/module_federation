import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore, CartItem } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

const CartPage: React.FC = () => {
  const { items, removeItem, updateQuantity, totalAmount, clearCart } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', paddingTop: '60px' }}>
        <h2 style={{ fontSize: '1.25rem', color: '#71717a' }}>Your cart is empty</h2>
        <button onClick={() => navigate('/')} style={{ marginTop: '16px', padding: '10px 20px', background: '#6366f1', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#e4e4e7' }}>Shopping Cart</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {items.map((item: CartItem) => (
          <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#18181b', padding: '16px', borderRadius: '10px', border: '1px solid #27272a' }}>
            <img src={item.image} alt={item.productName} style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover', background: '#27272a' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, color: '#e4e4e7' }}>{item.productName}</div>
              <div style={{ color: '#a1a1aa', fontSize: '0.85rem' }}>${item.price}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} style={qtyBtn}>-</button>
              <span style={{ color: '#e4e4e7', minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} style={qtyBtn}>+</button>
            </div>
            <div style={{ minWidth: '80px', textAlign: 'right', fontWeight: 600, color: '#e4e4e7' }}>
              ${(item.price * item.quantity).toFixed(2)}
            </div>
            <button onClick={() => removeItem(item.productId)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '1.1rem' }}>
              ×
            </button>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#18181b', padding: '20px', borderRadius: '10px', border: '1px solid #27272a' }}>
        <div>
          <span style={{ color: '#a1a1aa' }}>Total: </span>
          <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e4e4e7' }}>${totalAmount().toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={clearCart} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #3f3f46', borderRadius: '8px', color: '#a1a1aa', cursor: 'pointer' }}>
            Clear Cart
          </button>
          <button
            onClick={() => { if (!user) { navigate('/login'); } else { navigate('/checkout'); } }}
            style={{ padding: '10px 24px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

const qtyBtn: React.CSSProperties = { width: '28px', height: '28px', background: '#27272a', border: 'none', borderRadius: '6px', color: '#e4e4e7', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' };

export default CartPage;
