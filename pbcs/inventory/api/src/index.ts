import express from 'express';
import cors from 'cors';
import { initDatabase } from '../../db';
import inventoryRoutes from './routes/inventory';
import { registerOrderCreatedHandler } from './handlers/on-order-created';
import { registerOrderFulfilledHandler } from './handlers/on-order-fulfilled';
import { registerOrderCancelledHandler } from './handlers/on-order-cancelled';

const app = express();
const PORT = 4002;

app.use(cors());
app.use(express.json());
app.use(inventoryRoutes);

app.get('/health', (_req, res) => {
  res.json({ service: 'inventory-pbc', status: 'ok' });
});

export async function startInventoryService() {
  await initDatabase();
  registerOrderCreatedHandler();
  registerOrderFulfilledHandler();
  registerOrderCancelledHandler();
  app.listen(PORT, () => {
    console.log(`[Inventory API] Running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startInventoryService();
}

export { app };
