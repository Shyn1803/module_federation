import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const inventory = sqliteTable('inventory', {
  id: text('id').primaryKey(),
  productId: text('product_id').notNull().unique(),
  productName: text('product_name').notNull(),
  description: text('description').notNull().default(''),
  image: text('image').notNull().default(''),
  price: integer('price').notNull(),
  stock: integer('stock').notNull().default(0),
  reservedStock: integer('reserved_stock').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type InventoryItem = typeof inventory.$inferSelect;
export type NewInventoryItem = typeof inventory.$inferInsert;
