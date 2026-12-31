import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../db/index.js';
import { DEMO_NOTES } from '../data/demoNotes.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 10;      // how strong the bcrypt hashing is
const TOKEN_EXPIRY = '7d';   // the user must log in again after 7 days

export interface PublicUser {
  id: number;
  name: string;
  email: string;
}

const DEMO_EMAIL_DOMAIN = '@demo.ai-notes.local';
const DEMO_EXPIRY = '1d'; // demo accounts are deleted after 1 day

const createToken = (userId: number, expiresIn: '7d' | '1d' = TOKEN_EXPIRY) =>
  jwt.sign({ userId }, process.env.JWT_SECRET as string, { expiresIn });

/** Returns the user id inside a valid token, or throws 401. */
export const verifyToken = (token: string): number => {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { userId: number };
    return payload.userId;
  } catch {
    throw new AppError(401, 'Session expired, please log in again');
  }
};

export const signup = async (name: string, email: string, password: string) => {
  if (email.endsWith(DEMO_EMAIL_DOMAIN)) throw new AppError(400, 'Please use your own email');
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount) {
    throw new AppError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const result = await pool.query<PublicUser>(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, passwordHash],
  );
  const user = result.rows[0];
  return { user, token: createToken(user.id) };
};

export const login = async (email: string, password: string) => {
  const result = await pool.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
  const row = result.rows[0];

  // Same message for "no user" and "wrong password", so attackers can't find which emails exist
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    throw new AppError(401, 'Invalid email or password');
  }

  const user: PublicUser = { id: row.id, name: row.name, email: row.email };
  return { user, token: createToken(user.id) };
};

export const getUserById = async (id: number) => {
  const result = await pool.query<PublicUser>('SELECT id, name, email FROM users WHERE id = $1', [id]);
  if (!result.rows[0]) {
    throw new AppError(404, 'User not found');
  }
  return result.rows[0];
};

/**
 * "Try the demo": a fresh account with sample notes for each visitor,
 * so visitors never see or change each other's notes.
 * Nobody knows its random password, so only this button can open it.
 * Demo accounts older than 1 day are deleted here (their notes go too: ON DELETE CASCADE).
 */
export const createDemoUser = async () => {
  await pool.query(
    `DELETE FROM users WHERE email LIKE '%' || $1 AND created_at < NOW() - INTERVAL '1 day'`,
    [DEMO_EMAIL_DOMAIN],
  );

  const email = `demo-${randomUUID()}${DEMO_EMAIL_DOMAIN}`;
  const passwordHash = await bcrypt.hash(randomUUID(), SALT_ROUNDS);
  const result = await pool.query<PublicUser>(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    ['Demo User', email, passwordHash],
  );
  const user = result.rows[0];

  // All sample notes in one INSERT. unnest turns the 3 arrays into rows.
  const notes = await pool.query<{ id: number; title: string; content: string }>(
    `INSERT INTO notes (user_id, title, content, tag)
     SELECT $1, * FROM unnest($2::text[], $3::text[], $4::text[])
     RETURNING id, title, content`,
    [user.id, DEMO_NOTES.map((n) => n.title), DEMO_NOTES.map((n) => n.content), DEMO_NOTES.map((n) => n.tag)],
  );
  return { user, token: createToken(user.id, DEMO_EXPIRY), notes: notes.rows };
};
