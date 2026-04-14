import { eq } from 'drizzle-orm';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerOrderCancelledHandler() {
  eventBus.on(
    EventTopics.ORDER_CANCELLED_BY_ADMIN as any,
    async (event: any) => {
      const { orderId, paymentIntentId } = event.payload;
      console.log(`[Payment Handler] Order cancelled, processing refund for ${paymentIntentId || orderId}`);

      try {
        const tx = paymentIntentId
          ? await db.query.stripeTransactions.findFirst({ where: eq(schema.stripeTransactions.stripePaymentIntentId, paymentIntentId) })
          : await db.query.stripeTransactions.findFirst({ where: eq(schema.stripeTransactions.orderId, orderId) });

        if (tx) {
          await db.update(schema.stripeTransactions)
            .set({ status: 'refunded' })
            .where(eq(schema.stripeTransactions.id, tx.id));

          console.log(`[Payment Handler] Refund processed for transaction ${tx.id}`);

          eventBus.emit(
            EventTopics.REFUND_COMPLETED as any,
            { orderId, transactionId: tx.id, amount: tx.amount },
            'payment-pbc',
          );
        }
      } catch (error) {
        console.error('[Payment Handler] Refund error:', error);
      }
    },
  );
}
