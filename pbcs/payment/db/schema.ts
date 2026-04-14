import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const stripeTransactions = sqliteTable('stripe_transactions', {
  id: text('id').primaryKey(),
  orderId: text('order_id'),
  userId: text('user_id').notNull(),
  stripePaymentIntentId: text('stripe_payment_intent_id').notNull(),
  amount: real('amount').notNull(),
  currency: text('currency').notNull().default('usd'),
  status: text('status', { enum: ['pending', 'succeeded', 'failed', 'refunded'] }).notNull().default('pending'),
  cartSnapshot: text('cart_snapshot').notNull().default('[]'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type StripeTransaction = typeof stripeTransactions.$inferSelect;
export type NewStripeTransaction = typeof stripeTransactions.$inferInsert;
