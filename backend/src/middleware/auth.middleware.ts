import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Runs before protected routes.
 * Reads "Authorization: Bearer <token>", checks it, and saves the user's id on req.userId.
 */
export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new AppError(401, 'Please log in');
  }
  const token = header.slice('Bearer '.length);
  req.userId = verifyToken(token);
  next();
};
