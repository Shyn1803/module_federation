import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import Stripe from 'stripe';
import { db, schema } from '../../../db';
import { eventBus } from '@pbc/event-bus';
import { EventTopics } from '@pbc/types';

const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY || 'sk_test_PLACEHOLDER';
const stripe = new Stripe(STRIPE_SECRET, { apiVersion: '2025-03-31.basil' as any });

const router = Router();

router.post('/checkout/create-intent', async (req, res) => {
  try {
    const { userId, cartItems, totalAmount } = req.body;
    if (!userId || !cartItems?.length || !totalAmount) {
      res.status(400).json({ error: 'userId, cartItems, and totalAmount are required' });
      return;
    }

    let clientSecret: string;
    let paymentIntentId: string;

    if (STRIPE_SECRET === 'sk_test_PLACEHOLDER') {
      paymentIntentId = `pi_sim_${uuidv4().slice(0, 12)}`;
      clientSecret = `${paymentIntentId}_secret_simulated`;
    } else {
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100),
        currency: 'usd',
        metadata: { userId },
      });
      paymentIntentId = intent.id;
      clientSecret = intent.client_secret!;
    }

    const txId = uuidv4();
    await db.insert(schema.stripeTransactions).values({
      id: txId,
      userId,
      stripePaymentIntentId: paymentIntentId,
      amount: totalAmount,
      status: 'pending',
      cartSnapshot: JSON.stringify(cartItems),
      createdAt: new Date(),
    });

    res.json({ clientSecret, paymentIntentId, transactionId: txId });
  } catch (error) {
    console.error('[Payment API] Create intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

router.post('/checkout/confirm', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    if (!paymentIntentId) {
      res.status(400).json({ error: 'paymentIntentId is required' });
      return;
    }

    const tx = await db.query.stripeTransactions.findFirst({
      where: eq(schema.stripeTransactions.stripePaymentIntentId, paymentIntentId),
    });
    if (!tx) {
      res.status(404).json({ error: 'Transaction not found' });
      return;
    }

    await db.update(schema.stripeTransactions)
      .set({ status: 'succeeded' })
      .where(eq(schema.stripeTransactions.id, tx.id));

    const cartItems = JSON.parse(tx.cartSnapshot);

    eventBus.emit(
      EventTopics.PAYMENT_COMPLETED,
      {
        orderId: '',
        userId: tx.userId,
        amount: tx.amount,
        transactionId: tx.id,
        paymentIntentId: tx.stripePaymentIntentId,
        cartItems,
      },
      'payment-pbc',
    );

    res.json({ status: 'succeeded', transactionId: tx.id });
  } catch (error) {
    console.error('[Payment API] Confirm error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

router.get('/transactions', async (_req, res) => {
  try {
    const all = await db.query.stripeTransactions.findMany({
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
    res.json(all);
  } catch (error) {
    res.status(500).json({ error: 'Failed to list transactions' });
  }
});

export default router;
