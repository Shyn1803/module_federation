import { mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

const dbPath = resolve(__dirname, 'data', 'payment.db');
mkdirSync(dirname(dbPath), { recursive: true });

const client = createClient({ url: `file:${dbPath}` });
export const db = drizzle(client, { schema });

export async function initDatabase() {
  await client.execute(`PRAGMA foreign_keys = OFF`);
  await client.execute(`DROP TABLE IF EXISTS wallets`);
  await client.execute(`DROP TABLE IF EXISTS transactions`);
  await client.execute(`PRAGMA foreign_keys = ON`);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS stripe_transactions (
      id TEXT PRIMARY KEY,
      order_id TEXT,
      user_id TEXT NOT NULL,
      stripe_payment_intent_id TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'usd',
      status TEXT NOT NULL DEFAULT 'pending',
      cart_snapshot TEXT NOT NULL DEFAULT '[]',
      created_at INTEGER NOT NULL
    )
  `);
  console.log('[Payment DB] Initialized (Stripe mode)');
}

export { schema };
