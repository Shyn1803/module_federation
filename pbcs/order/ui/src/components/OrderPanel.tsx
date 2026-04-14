import React, { useState, useEffect, useCallback } from 'react';

interface Order {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  totalAmount: number;
  status: string;
  reason: string | null;
  createdAt: string;
}

interface InventoryItem {
  productId: string;
  productName: string;
  price: number;
  stock: number;
}

const sdk = () => (window as any).__PBC_SDK__;

const OrderPanel: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [userId, setUserId] = useState('user-001');
  const [loading, setLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await sdk().callAPI('order', 'GET', '/orders');
      setOrders(data as Order[]);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const data = await sdk().callAPI('inventory', 'GET', '/inventory');
      const items = data as InventoryItem[];
      setProducts(items);
      if (items.length > 0 && !selectedProduct) {
        setSelectedProduct(items[0].productId);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  }, [selectedProduct]);

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, [fetchOrders, fetchProducts]);

  useEffect(() => {
    if (!sdk()) return;
    const unsubs = [
      sdk().subscribe('PAY:PAYMENT_COMPLETED', () => setTimeout(fetchOrders, 300)),
      sdk().subscribe('PAY:PAYMENT_FAILED', () => setTimeout(fetchOrders, 300)),
      sdk().subscribe('INVEN:STOCK_FAILED', () => setTimeout(fetchOrders, 300)),
    ];
    return () => unsubs.forEach((u: () => void) => u());
  }, [fetchOrders]);

  const handleCreateOrder = async () => {
    if (!selectedProduct) return;
    const product = products.find((p) => p.productId === selectedProduct);
    if (!product) return;

    setLoading(true);
    try {
      const totalAmount = product.price * quantity;
      const result = await sdk().callAPI('order', 'POST', '/orders', {
        userId,
        productId: selectedProduct,
        quantity,
        totalAmount,
      }) as { id: string };

      sdk().emit('ORDER:ORDER_CREATED', {
        orderId: result.id,
        userId,
        productId: selectedProduct,
        quantity,
        totalAmount,
      });

      setTimeout(fetchOrders, 500);
    } catch (err) {
      console.error('Failed to create order:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'COMPLETED': return { background: '#052e16', color: '#4ade80', border: '1px solid #166534' };
      case 'CANCELLED': return { background: '#2a0a0a', color: '#f87171', border: '1px solid #7f1d1d' };
      default: return { background: '#1c1917', color: '#fbbf24', border: '1px solid #78350f' };
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px', color: '#818cf8' }}>
        Order PBC
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
            User
          </label>
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            style={selectStyle}
          >
            <option value="user-001">user-001 ($5000)</option>
            <option value="user-002">user-002 ($200)</option>
            <option value="user-003">user-003 ($50)</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
            Product
          </label>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            style={selectStyle}
          >
            {products.map((p) => (
              <option key={p.productId} value={p.productId}>
                {p.productName} - ${p.price}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.75rem', color: '#a1a1aa', display: 'block', marginBottom: '4px' }}>
            Quantity
          </label>
          <input
            type="number"
            min={1}
            max={99}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            style={inputStyle}
          />
        </div>

        <button
          onClick={handleCreateOrder}
          disabled={loading || !selectedProduct}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.5 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Creating...' : 'Place Order (Start Saga)'}
        </button>
      </div>

      <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#a1a1aa', marginBottom: '8px' }}>
        Recent Orders
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
        {orders.length === 0 && (
          <p style={{ color: '#52525b', fontSize: '0.8rem', textAlign: 'center', padding: '16px' }}>
            No orders yet
          </p>
        )}
        {orders.map((order) => (
          <div
            key={order.id}
            style={{
              background: '#09090b',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '0.8rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'monospace', color: '#71717a' }}>
                {order.id.slice(0, 8)}...
              </span>
              <span
                style={{
                  ...getStatusStyle(order.status),
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                }}
              >
                {order.status}
              </span>
            </div>
            <div style={{ marginTop: '4px', color: '#a1a1aa' }}>
              {order.productId} &times; {order.quantity} = ${order.totalAmount}
            </div>
            {order.reason && (
              <div style={{ marginTop: '4px', color: '#f87171', fontSize: '0.7rem' }}>
                {order.reason}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  background: '#09090b',
  border: '1px solid #27272a',
  borderRadius: '6px',
  color: '#e4e4e7',
  fontSize: '0.875rem',
  outline: 'none',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  background: '#09090b',
  border: '1px solid #27272a',
  borderRadius: '6px',
  color: '#e4e4e7',
  fontSize: '0.875rem',
  outline: 'none',
};

const buttonStyle: React.CSSProperties = {
  padding: '10px 16px',
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  border: 'none',
  borderRadius: '8px',
  color: '#fff',
  fontWeight: 600,
  fontSize: '0.875rem',
};

export default OrderPanel;
