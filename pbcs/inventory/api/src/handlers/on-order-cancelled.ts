import { eq, sql } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerOrderCancelledHandler() {
  eventBus.on(EventTopics.ORDER_CANCELLED_BY_ADMIN as any, async (event: any) => {
    const { orderId, items } = event.payload;
    console.log(`[Inventory Handler] Order cancelled by admin: ${orderId}, releasing stock`);

    try {
      const itemsList = Array.isArray(items) ? items : [];
      for (const item of itemsList) {
        await db.update(schema.inventory)
          .set({
            reservedStock: sql`MAX(reserved_stock - ${item.quantity}, 0)`,
            updatedAt: new Date(),
          })
          .where(eq(schema.inventory.productId, item.productId));
      }

      eventBus.emit(
        EventTopics.STOCK_RELEASED,
        { orderId, items: itemsList.map((i: any) => ({ productId: i.productId, quantity: i.quantity })) },
        'inventory-pbc',
      );
    } catch (error) {
      console.error('[Inventory Handler] Release error:', error);
    }
  });
}
