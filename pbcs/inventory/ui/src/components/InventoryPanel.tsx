import React, { useState, useEffect, useCallback } from 'react';

interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  stock: number;
  reservedStock: number;
}

const sdk = () => (window as any).__PBC_SDK__;

const InventoryPanel: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [seeding, setSeeding] = useState(false);

  const fetchInventory = useCallback(async () => {
    try {
      const data = await sdk().callAPI('inventory', 'GET', '/inventory');
      setItems(data as InventoryItem[]);
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  useEffect(() => {
    if (!sdk()) return;
    const unsubs = [
      sdk().subscribe('ORDER:ORDER_CREATED', () => setTimeout(fetchInventory, 500)),
      sdk().subscribe('INVEN:STOCK_RESERVED', () => setTimeout(fetchInventory, 300)),
      sdk().subscribe('INVEN:STOCK_FAILED', () => setTimeout(fetchInventory, 300)),
      sdk().subscribe('INVEN:STOCK_RELEASED', () => setTimeout(fetchInventory, 300)),
    ];
    return () => unsubs.forEach((u: () => void) => u());
  }, [fetchInventory]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await sdk().callAPI('inventory', 'POST', '/inventory/seed');
      await fetchInventory();
    } catch (err) {
      console.error('Failed to seed inventory:', err);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#34d399' }}>
          Inventory PBC
        </h2>
        <button
          onClick={handleSeed}
          disabled={seeding}
          style={{
            padding: '6px 12px',
            background: '#052e16',
            border: '1px solid #166534',
            borderRadius: '6px',
            color: '#4ade80',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: seeding ? 'not-allowed' : 'pointer',
          }}
        >
          {seeding ? 'Seeding...' : 'Seed Data'}
        </button>
      </div>

      {items.length === 0 ? (
        <p style={{ color: '#52525b', fontSize: '0.8rem', textAlign: 'center', padding: '32px' }}>
          No products. Click &quot;Seed Data&quot; to populate.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {items.map((item) => {
            const available = item.stock - item.reservedStock;
            const stockPercent = item.stock > 0 ? (available / item.stock) * 100 : 0;

            return (
              <div
                key={item.id}
                style={{
                  background: '#09090b',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '0.8rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#e4e4e7' }}>{item.productName}</span>
                  <span style={{ fontFamily: 'monospace', color: '#71717a', fontSize: '0.7rem' }}>
                    {item.productId}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                  <span style={{ color: '#a1a1aa' }}>${item.price}</span>
                  <span style={{ color: available > 0 ? '#4ade80' : '#f87171' }}>
                    {available} / {item.stock} available
                    {item.reservedStock > 0 && (
                      <span style={{ color: '#fbbf24', marginLeft: '4px' }}>
                        ({item.reservedStock} reserved)
                      </span>
                    )}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: '6px',
                    height: '4px',
                    background: '#27272a',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${stockPercent}%`,
                      background: stockPercent > 50 ? '#22c55e' : stockPercent > 20 ? '#f59e0b' : '#ef4444',
                      borderRadius: '2px',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InventoryPanel;
