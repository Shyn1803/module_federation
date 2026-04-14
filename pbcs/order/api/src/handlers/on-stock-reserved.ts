import { eq } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerStockReservedHandler() {
  eventBus.on(EventTopics.STOCK_RESERVED, async (event: any) => {
    const { orderId } = event.payload;
    console.log(`[Order Handler] Stock reserved for order ${orderId} -> PROCESSING`);

    await db.update(schema.orders)
      .set({ status: 'PROCESSING', updatedAt: new Date() })
      .where(eq(schema.orders.id, orderId));
  });
}
