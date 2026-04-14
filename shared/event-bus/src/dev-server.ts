import { startOrderService } from '../../../pbcs/order/api/src/index';
import { startInventoryService } from '../../../pbcs/inventory/api/src/index';
import { startPaymentService } from '../../../pbcs/payment/api/src/index';
import { startAuthService } from '../../../pbcs/auth/api/src/index';
import { eventBus } from './index';

async function main() {
  console.log('='.repeat(60));
  console.log('  PBC Dev Server - E-commerce (All-in-One)');
  console.log('='.repeat(60));
  console.log();

  await startAuthService();
  await startOrderService();
  await startInventoryService();
  await startPaymentService();

  console.log();
  console.log('='.repeat(60));
  console.log('  All PBC API services started');
  console.log('  Auth API:      http://localhost:4004');
  console.log('  Order API:     http://localhost:4001');
  console.log('  Inventory API: http://localhost:4002');
  console.log('  Payment API:   http://localhost:4003');
  console.log('='.repeat(60));

  const express = await import('express');
  const cors = await import('cors');
  const gateway = express.default();
  gateway.use(cors.default());
  gateway.use(express.default.json());

  gateway.get('/events', (_req, res) => { res.json(eventBus.getLog()); });
  gateway.post('/events/clear', (_req, res) => { eventBus.clearLog(); res.json({ message: 'Event log cleared' }); });

  gateway.listen(4000, () => {
    console.log(`  Event Log API: http://localhost:4000/events`);
    console.log('='.repeat(60));
  });
}

main().catch(console.error);
