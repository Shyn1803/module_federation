import React, { useState, useEffect } from 'react';

interface Order {
  id: string;
  userId: string;
  items: string;
  totalAmount: number;
  status: string;
  reason?: string;
  createdAt: string;
}

const sdk = () => (window as any).__PBC_SDK__;

function getUser() {
  try {
    const stored = localStorage.getItem('pbc-auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed?.state?.user;
    }
  } catch { }
  return null;
}

const statusColors: Record<string, { bg: string; color: string }> = {
  PENDING: { bg: '#422006', color: '#fbbf24' },
  PROCESSING: { bg: '#172554', color: '#60a5fa' },
  COMPLETED: { bg: '#052e16', color: '#4ade80' },
  CANCELLED: { bg: '#450a0a', color: '#f87171' },
  REFUNDED: { bg: '#3b0764', color: '#c084fc' },
};

const UserOrderHistory: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const user = getUser();
      if (!user) return;
      const data = await sdk().callAPI('order', 'GET', `/orders?userId=${user.id}`);
      setOrders(data as Order[]);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  if (loading) return <div style={{ color: '#71717a', padding: '20px' }}>Loading orders...</div>;
  if (!orders.length) return <div style={{ color: '#71717a', padding: '20px', textAlign: 'center' }}>No orders yet.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {orders.map((order) => {
        const items = JSON.parse(order.items);
        const colors = statusColors[order.status] || statusColors.PENDING;
        return (
          <div key={order.id} style={{ background: '#18181b', borderRadius: '10px', border: '1px solid #27272a', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: '#71717a', fontFamily: 'monospace' }}>#{order.id.slice(0, 8)}</span>
              <span style={{ padding: '3px 10px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700, background: colors.bg, color: colors.color }}>
                {order.status}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#a1a1aa', marginBottom: '8px' }}>
              {items.map((it: any, i: number) => (
                <span key={i}>{it.productName} ×{it.quantity}{i < items.length - 1 ? ', ' : ''}</span>
              ))}
            </div>
            {order.reason && <div style={{ fontSize: '0.75rem', color: '#f87171', marginBottom: '4px' }}>Reason: {order.reason}</div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: '#71717a' }}>{new Date(order.createdAt).toLocaleString()}</span>
              <span style={{ fontWeight: 600, color: '#e4e4e7' }}>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default UserOrderHistory;
