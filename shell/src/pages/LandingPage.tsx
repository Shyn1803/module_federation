import React, { Suspense, lazy } from 'react';
import { useCartStore } from '../store/cartStore';

const ProductGrid = lazy(() => import('inventory_ui/ProductGrid'));

const LandingPage: React.FC = () => {
  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = (item: { productId: string; productName: string; price: number; image: string }) => {
    addItem(item);
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#e4e4e7' }}>All Products</h1>
      <Suspense fallback={<div style={{ color: '#71717a', textAlign: 'center', padding: '40px' }}>Loading products...</div>}>
        <ProductGrid onAddToCart={handleAddToCart} />
      </Suspense>
    </div>
  );
};

export default LandingPage;
