import { Pool } from '@neondatabase/serverless';
import { drizzle, type NeonDatabase } from 'drizzle-orm/neon-serverless';
import * as schema from './schema';

export type Database = NeonDatabase<typeof schema>;

let _pool: Pool | null = null;
let _db: Database | null = null;

/**
 * Lazily initializes the Neon serverless Pool + Drizzle client.
 * `new Pool(...)` does not connect until a query executes, keeping `next build`
 * and schema generation safe when `DATABASE_URL` is not yet configured.
 */
export function getDb(): Database {
  if (!_db) {
    _pool = new Pool({ connectionString: process.env.DATABASE_URL });
    _db = drizzle(_pool, { schema });
  }
  return _db;
}

export const db = getDb();
