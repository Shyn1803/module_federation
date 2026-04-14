import { mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

const dbPath = resolve(__dirname, 'data', 'order.db');
mkdirSync(dirname(dbPath), { recursive: true });

const client = createClient({ url: `file:${dbPath}` });
export const db = drizzle(client, { schema });

export async function initDatabase() {
  await client.execute(`DROP TABLE IF EXISTS orders`);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      items TEXT NOT NULL DEFAULT '[]',
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      stripe_payment_intent_id TEXT,
      transaction_id TEXT,
      reason TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
  console.log('[Order DB] Initialized');
}

export { schema };
