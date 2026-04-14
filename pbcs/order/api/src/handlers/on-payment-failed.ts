import { eq } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerPaymentFailedHandler() {
  eventBus.on(EventTopics.PAYMENT_FAILED, async (event: any) => {
    const { orderId, reason } = event.payload;
    console.log(`[Order Handler] Payment failed for order ${orderId}: ${reason}`);

    await db.update(schema.orders)
      .set({ status: 'CANCELLED', reason: `Payment failed: ${reason}`, updatedAt: new Date() })
      .where(eq(schema.orders.id, orderId));
  });
}
