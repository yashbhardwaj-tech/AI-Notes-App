import { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

/** POST /api/auth/signup */
export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body ?? {};
  if (!name?.trim() || !EMAIL_PATTERN.test(email ?? '') || (password ?? '').length < 6) {
    throw new AppError(400, 'Name, a valid email and a password of at least 6 characters are required');
  }
  const result = await authService.signup(name.trim(), email.toLowerCase(), password);
  res.status(201).json(result);
};

/** POST /api/auth/login */
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    throw new AppError(400, 'Email and password are required');
  }
  const result = await authService.login(email.toLowerCase(), password);
  res.status(200).json(result);
};

/** GET /api/auth/me (needs login) */
export const me = async (req: Request, res: Response) => {
  const user = await authService.getUserById(req.userId as number);
  res.status(200).json({ user });
};
