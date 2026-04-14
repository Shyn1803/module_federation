import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db, schema } from '../../../db';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';

const router = Router();

router.post('/orders', async (req, res) => {
  try {
    const { userId, items, totalAmount, stripePaymentIntentId, transactionId } = req.body;
    if (!userId || !items?.length || !totalAmount) {
      res.status(400).json({ error: 'userId, items, and totalAmount are required' });
      return;
    }

    const orderId = uuidv4();
    const now = new Date();

    await db.insert(schema.orders).values({
      id: orderId,
      userId,
      items: JSON.stringify(items),
      totalAmount,
      status: 'PENDING',
      stripePaymentIntentId: stripePaymentIntentId || null,
      transactionId: transactionId || null,
      createdAt: now,
      updatedAt: now,
    });

    eventBus.emit(
      EventTopics.ORDER_CREATED,
      { orderId, userId, items, totalAmount },
      'order-pbc',
    );

    res.status(201).json({ id: orderId, status: 'PENDING' });
  } catch (error) {
    console.error('[Order API] Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const userId = req.query.userId as string | undefined;
    let allOrders;

    if (userId) {
      allOrders = await db.query.orders.findMany({
        where: eq(schema.orders.userId, userId),
        orderBy: (orders, { desc }) => [desc(orders.createdAt)],
      });
    } else {
      allOrders = await db.query.orders.findMany({
        orderBy: (orders, { desc }) => [desc(orders.createdAt)],
      });
    }

    res.json(allOrders);
  } catch (error) {
    console.error('[Order API] Error listing orders:', error);
    res.status(500).json({ error: 'Failed to list orders' });
  }
});

router.get('/orders/:id', async (req, res) => {
  try {
    const order = await db.query.orders.findFirst({
      where: eq(schema.orders.id, req.params.id),
    });
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

router.patch('/orders/:id/approve', async (req, res) => {
  try {
    const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, req.params.id) });
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    if (order.status !== 'PROCESSING') {
      res.status(400).json({ error: `Cannot approve order with status ${order.status}` });
      return;
    }

    await db.update(schema.orders)
      .set({ status: 'COMPLETED', updatedAt: new Date() })
      .where(eq(schema.orders.id, order.id));

    eventBus.emit(
      EventTopics.ORDER_FULFILLED as any,
      { orderId: order.id, userId: order.userId, items: JSON.parse(order.items) },
      'order-pbc',
    );

    res.json({ id: order.id, status: 'COMPLETED' });
  } catch (error) {
    console.error('[Order API] Approve error:', error);
    res.status(500).json({ error: 'Failed to approve order' });
  }
});

router.patch('/orders/:id/reject', async (req, res) => {
  try {
    const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, req.params.id) });
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    if (order.status !== 'PROCESSING') {
      res.status(400).json({ error: `Cannot reject order with status ${order.status}` });
      return;
    }

    const reason = req.body.reason || 'Rejected by admin';
    await db.update(schema.orders)
      .set({ status: 'CANCELLED', reason, updatedAt: new Date() })
      .where(eq(schema.orders.id, order.id));

    eventBus.emit(
      EventTopics.ORDER_CANCELLED_BY_ADMIN as any,
      { orderId: order.id, userId: order.userId, items: JSON.parse(order.items), paymentIntentId: order.stripePaymentIntentId },
      'order-pbc',
    );

    res.json({ id: order.id, status: 'CANCELLED', reason });
  } catch (error) {
    console.error('[Order API] Reject error:', error);
    res.status(500).json({ error: 'Failed to reject order' });
  }
});

export default router;
