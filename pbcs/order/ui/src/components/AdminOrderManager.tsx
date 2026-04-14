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

const statusColors: Record<string, { bg: string; color: string }> = {
  PENDING: { bg: '#422006', color: '#fbbf24' },
  PROCESSING: { bg: '#172554', color: '#60a5fa' },
  COMPLETED: { bg: '#052e16', color: '#4ade80' },
  CANCELLED: { bg: '#450a0a', color: '#f87171' },
  REFUNDED: { bg: '#3b0764', color: '#c084fc' },
};

const AdminOrderManager: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      const data = await sdk().callAPI('order', 'GET', '/orders');
      setOrders(data as Order[]);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  const handleApprove = async (orderId: string) => {
    setActionLoading(orderId);
    try {
      await sdk().callAPI('order', 'PATCH', `/orders/${orderId}/approve`);
      await loadOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (orderId: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    setActionLoading(orderId);
    try {
      await sdk().callAPI('order', 'PATCH', `/orders/${orderId}/reject`, { reason });
      await loadOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div style={{ color: '#71717a', padding: '20px' }}>Loading orders...</div>;

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{ fontSize: '0.85rem', color: '#71717a' }}>{orders.length} orders total</span>
        <button onClick={loadOrders} style={{ padding: '6px 14px', background: '#27272a', border: 'none', borderRadius: '6px', color: '#a1a1aa', cursor: 'pointer', fontSize: '0.8rem' }}>
          Refresh
        </button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #27272a' }}>
            <th style={thStyle}>Order ID</th>
            <th style={thStyle}>User</th>
            <th style={thStyle}>Items</th>
            <th style={thStyle}>Amount</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const items = JSON.parse(order.items);
            const colors = statusColors[order.status] || statusColors.PENDING;
            const isProcessing = order.status === 'PROCESSING';
            return (
              <tr key={order.id} style={{ borderBottom: '1px solid #1e1e21' }}>
                <td style={tdStyle}><span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>#{order.id.slice(0, 8)}</span></td>
                <td style={tdStyle}><span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{order.userId.slice(0, 8)}</span></td>
                <td style={tdStyle}>
                  {items.map((it: any, i: number) => <div key={i} style={{ fontSize: '0.8rem' }}>{it.productName} ×{it.quantity}</div>)}
                </td>
                <td style={tdStyle}>${order.totalAmount.toFixed(2)}</td>
                <td style={tdStyle}>
                  <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700, background: colors.bg, color: colors.color }}>
                    {order.status}
                  </span>
                  {order.reason && <div style={{ fontSize: '0.65rem', color: '#f87171', marginTop: '4px' }}>{order.reason}</div>}
                </td>
                <td style={tdStyle}>{new Date(order.createdAt).toLocaleString()}</td>
                <td style={tdStyle}>
                  {isProcessing && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleApprove(order.id)}
                        disabled={actionLoading === order.id}
                        style={{ padding: '4px 10px', background: '#052e16', border: '1px solid #16a34a', borderRadius: '4px', color: '#4ade80', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(order.id)}
                        disabled={actionLoading === order.id}
                        style={{ padding: '4px 10px', background: '#450a0a', border: '1px solid #dc2626', borderRadius: '4px', color: '#f87171', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const thStyle: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', color: '#a1a1aa', fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: '#d4d4d8', verticalAlign: 'top' };

export default AdminOrderManager;
