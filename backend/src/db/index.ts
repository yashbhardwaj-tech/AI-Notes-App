import pg from 'pg';

/**
 * One shared pool of database connections.
 * A pool reuses connections, so each request doesn't open a new one (faster).
 */
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

/** Checks the database is reachable when the server starts. */
export const checkDbConnection = async () => {
  const result = await pool.query('SELECT NOW()');
  console.log('Database connected at', result.rows[0].now);
};
