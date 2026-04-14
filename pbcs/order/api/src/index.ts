import express from 'express';
import cors from 'cors';
import { initDatabase } from '../../db';
import orderRoutes from './routes/orders';
import { registerPaymentCompletedHandler } from './handlers/on-payment-completed';
import { registerStockFailedHandler } from './handlers/on-stock-failed';
import { registerPaymentFailedHandler } from './handlers/on-payment-failed';
import { registerStockReservedHandler } from './handlers/on-stock-reserved';

const app = express();
const PORT = 4001;

app.use(cors());
app.use(express.json());
app.use(orderRoutes);

app.get('/health', (_req, res) => {
  res.json({ service: 'order-pbc', status: 'ok' });
});

export async function startOrderService() {
  await initDatabase();
  registerPaymentCompletedHandler();
  registerStockFailedHandler();
  registerPaymentFailedHandler();
  registerStockReservedHandler();
  app.listen(PORT, () => { console.log(`[Order API] Running on http://localhost:${PORT}`); });
}

if (require.main === module) { startOrderService(); }
export { app };
