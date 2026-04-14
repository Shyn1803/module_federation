import express from 'express';
import cors from 'cors';
import { initDatabase } from '../../db';
import paymentRoutes from './routes/payment';
import { registerOrderCancelledHandler } from './handlers/on-order-cancelled';

const app = express();
const PORT = 4003;

app.use(cors());
app.use(express.json());
app.use(paymentRoutes);

app.get('/health', (_req, res) => {
  res.json({ service: 'payment-pbc', status: 'ok' });
});

export async function startPaymentService() {
  await initDatabase();
  registerOrderCancelledHandler();
  app.listen(PORT, () => {
    console.log(`[Payment API] Running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startPaymentService();
}

export { app };
