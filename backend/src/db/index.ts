import { readFile } from 'node:fs/promises';
import pg from 'pg';

/**
 * One shared pool of database connections.
 * A pool reuses connections, so each request doesn't open a new one (faster).
 */
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

// Same path from src/db (npm run dev) and dist/db (npm start)
const SCHEMA_FILE = new URL('../../src/db/schema.sql', import.meta.url);

/**
 * Checks the database is reachable, then creates the tables if they are missing.
 * schema.sql only uses "IF NOT EXISTS", so running it on every start is safe:
 * a new database (like Neon in production) gets its tables automatically.
 */
export const checkDbConnection = async () => {
  const result = await pool.query('SELECT NOW()');
  console.log('Database connected at', result.rows[0].now);

  await pool.query(await readFile(SCHEMA_FILE, 'utf8'));
  console.log('Database tables are ready');
};
