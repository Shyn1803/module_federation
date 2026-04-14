import { mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { hashSync } from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import * as schema from './schema';

const dbPath = resolve(__dirname, 'data', 'auth.db');
mkdirSync(dirname(dbPath), { recursive: true });

const client = createClient({ url: `file:${dbPath}` });
export const db = drizzle(client, { schema });

export async function initDatabase() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at INTEGER NOT NULL
    )
  `);

  const admin = await db.query.users.findFirst({
    where: eq(schema.users.role, 'admin'),
  });

  if (!admin) {
    await db.insert(schema.users).values({
      id: uuidv4(),
      email: 'admin@shop.com',
      passwordHash: hashSync('admin123', 10),
      name: 'Admin',
      role: 'admin',
      createdAt: new Date(),
    });
    console.log('[Auth DB] Default admin seeded: admin@shop.com / admin123');
  }

  console.log('[Auth DB] Initialized');
}

export { schema };
