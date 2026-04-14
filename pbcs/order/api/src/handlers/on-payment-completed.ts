import { v4 as uuidv4 } from 'uuid';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';
import { db, schema } from '../../../db';

export function registerPaymentCompletedHandler() {
  eventBus.on(EventTopics.PAYMENT_COMPLETED, async (event: any) => {
    const { userId, amount, transactionId, paymentIntentId, cartItems } = event.payload;
    console.log(`[Order Handler] Payment completed for user ${userId}, creating order`);

    const orderId = uuidv4();
    const now = new Date();

    await db.insert(schema.orders).values({
      id: orderId,
      userId,
      items: JSON.stringify(cartItems || []),
      totalAmount: amount,
      status: 'PENDING',
      stripePaymentIntentId: paymentIntentId || null,
      transactionId: transactionId || null,
      createdAt: now,
      updatedAt: now,
    });

    eventBus.emit(EventTopics.ORDER_CREATED, { orderId, userId, items: cartItems, totalAmount: amount }, 'order-pbc');
    console.log(`[Order Handler] Order ${orderId} created -> PENDING`);
  });
}
