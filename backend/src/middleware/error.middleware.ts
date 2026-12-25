import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError.js';

/** Catches every error in one place and sends a clean JSON message. */
export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};
