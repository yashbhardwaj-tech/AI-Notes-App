import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../db/index.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 10;      // how strong the bcrypt hashing is
const TOKEN_EXPIRY = '7d';   // the user must log in again after 7 days

export interface PublicUser {
  id: number;
  name: string;
  email: string;
}

const createToken = (userId: number) =>
  jwt.sign({ userId }, process.env.JWT_SECRET as string, { expiresIn: TOKEN_EXPIRY });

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
