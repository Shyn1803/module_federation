import React, { useState, useEffect } from 'react';

interface Product {
  productId: string;
  productName: string;
  description: string;
  image: string;
  price: number;
  stock: number;
  reservedStock: number;
}

interface ProductGridProps {
  onAddToCart?: (item: { productId: string; productName: string; price: number; image: string }) => void;
}

const sdk = () => (window as any).__PBC_SDK__;

const ProductGrid: React.FC<ProductGridProps> = ({ onAddToCart }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await sdk().callAPI('inventory', 'GET', '/products');
        setProducts(data as Product[]);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAdd = (p: Product) => {
    if (onAddToCart) {
      onAddToCart({ productId: p.productId, productName: p.productName, price: p.price, image: p.image });
      setAddedId(p.productId);
      setTimeout(() => setAddedId(null), 1200);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '40px', color: '#71717a' }}>Loading products...</div>;

  if (!products.length) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#71717a' }}>
        <p>No products available.</p>
        <p style={{ fontSize: '0.8rem', marginTop: '8px' }}>Admin needs to seed inventory data first.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
      {products.map((p) => {
        const available = p.stock - p.reservedStock;
        return (
          <div key={p.productId} style={{ background: '#18181b', borderRadius: '12px', border: '1px solid #27272a', overflow: 'hidden', transition: 'border-color 0.2s' }}>
            <img src={p.image} alt={p.productName} style={{ width: '100%', height: '200px', objectFit: 'cover', background: '#27272a' }} />
            <div style={{ padding: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#e4e4e7', marginBottom: '4px' }}>{p.productName}</h3>
              <p style={{ fontSize: '0.8rem', color: '#71717a', marginBottom: '12px', lineHeight: 1.4 }}>{p.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#e4e4e7' }}>${p.price}</span>
                <span style={{ fontSize: '0.75rem', color: available > 0 ? '#4ade80' : '#f87171' }}>
                  {available > 0 ? `${available} in stock` : 'Out of stock'}
                </span>
              </div>
              <button
                onClick={() => handleAdd(p)}
                disabled={available <= 0}
                style={{
                  width: '100%', marginTop: '12px', padding: '10px', border: 'none', borderRadius: '8px',
                  fontWeight: 600, fontSize: '0.85rem', cursor: available > 0 ? 'pointer' : 'not-allowed',
                  background: addedId === p.productId ? '#22c55e' : available > 0 ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#27272a',
                  color: available > 0 ? '#fff' : '#52525b',
                  transition: 'background 0.2s',
                }}
              >
                {addedId === p.productId ? 'Added!' : available > 0 ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductGrid;
