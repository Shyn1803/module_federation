import { eq, sql } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerOrderCreatedHandler() {
  eventBus.on(EventTopics.ORDER_CREATED, async (event: any) => {
    const { orderId, userId, items, totalAmount } = event.payload;
    console.log(`[Inventory Handler] Order created: ${orderId}, reserving stock for ${items?.length || 0} items`);

    try {
      const itemsList = Array.isArray(items) ? items : [];

      for (const item of itemsList) {
        const inv = await db.query.inventory.findFirst({
          where: eq(schema.inventory.productId, item.productId),
        });

        if (!inv || inv.stock - inv.reservedStock < item.quantity) {
          console.log(`[Inventory Handler] Insufficient stock for ${item.productId}`);
          eventBus.emit(
            EventTopics.STOCK_FAILED,
            { orderId, reason: `Insufficient stock for product ${item.productId}` },
            'inventory-pbc',
          );
          return;
        }
      }

      for (const item of itemsList) {
        await db.update(schema.inventory)
          .set({
            reservedStock: sql`reserved_stock + ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(schema.inventory.productId, item.productId));
      }

      eventBus.emit(
        EventTopics.STOCK_RESERVED,
        { orderId, userId, items: itemsList.map((i: any) => ({ productId: i.productId, quantity: i.quantity })), totalAmount },
        'inventory-pbc',
      );
    } catch (error) {
      console.error('[Inventory Handler] Reserve error:', error);
      eventBus.emit(EventTopics.STOCK_FAILED, { orderId, reason: 'Internal inventory error' }, 'inventory-pbc');
    }
  });
}
