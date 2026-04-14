import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db, schema } from '../../../db';

const router = Router();

router.get('/products', async (_req, res) => {
  try {
    const items = await db.query.inventory.findMany();
    res.json(items);
  } catch (error) {
    console.error('[Inventory API] Error listing products:', error);
    res.status(500).json({ error: 'Failed to list products' });
  }
});

router.get('/inventory', async (_req, res) => {
  try {
    const items = await db.query.inventory.findMany();
    res.json(items);
  } catch (error) {
    console.error('[Inventory API] Error listing inventory:', error);
    res.status(500).json({ error: 'Failed to list inventory' });
  }
});

router.post('/inventory/seed', async (_req, res) => {
  try {
    const now = new Date();
    const products = [
      { id: uuidv4(), productId: 'PROD-001', productName: 'Laptop Pro 16"', description: 'High-performance laptop with M3 chip, 16GB RAM, 512GB SSD.', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop', price: 1500, stock: 10, reservedStock: 0, updatedAt: now },
      { id: uuidv4(), productId: 'PROD-002', productName: 'Wireless Mouse', description: 'Ergonomic wireless mouse with precision tracking.', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop', price: 50, stock: 100, reservedStock: 0, updatedAt: now },
      { id: uuidv4(), productId: 'PROD-003', productName: 'Mechanical Keyboard', description: 'RGB mechanical keyboard with Cherry MX switches.', image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400&h=300&fit=crop', price: 120, stock: 50, reservedStock: 0, updatedAt: now },
      { id: uuidv4(), productId: 'PROD-004', productName: 'USB-C Hub', description: '7-in-1 USB-C hub with HDMI, USB-A, and SD card reader.', image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=300&fit=crop', price: 80, stock: 30, reservedStock: 0, updatedAt: now },
      { id: uuidv4(), productId: 'PROD-005', productName: '4K Monitor 27"', description: '27-inch 4K IPS monitor with HDR support.', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop', price: 600, stock: 5, reservedStock: 0, updatedAt: now },
      { id: uuidv4(), productId: 'PROD-006', productName: 'Wireless Headphones', description: 'Active noise cancelling over-ear headphones.', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop', price: 250, stock: 25, reservedStock: 0, updatedAt: now },
    ];

    for (const product of products) {
      await db.insert(schema.inventory).values(product).onConflictDoNothing({ target: schema.inventory.productId });
    }

    const all = await db.query.inventory.findMany();
    res.json({ message: 'Inventory seeded', items: all });
  } catch (error) {
    console.error('[Inventory API] Error seeding:', error);
    res.status(500).json({ error: 'Failed to seed inventory' });
  }
});

export default router;
