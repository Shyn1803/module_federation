import { eq, sql } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerOrderFulfilledHandler() {
  eventBus.on(EventTopics.ORDER_FULFILLED as any, async (event: any) => {
    const { orderId, items } = event.payload;
    console.log(`[Inventory Handler] Order fulfilled: ${orderId}, deducting stock`);

    try {
      const itemsList = Array.isArray(items) ? items : [];
      for (const item of itemsList) {
        await db.update(schema.inventory)
          .set({
            stock: sql`stock - ${item.quantity}`,
            reservedStock: sql`reserved_stock - ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(schema.inventory.productId, item.productId));
      }
      console.log(`[Inventory Handler] Stock deducted for order ${orderId}`);
    } catch (error) {
      console.error('[Inventory Handler] Fulfillment deduction error:', error);
    }
  });
}
