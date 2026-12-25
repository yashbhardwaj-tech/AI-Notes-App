import { Request, Response } from 'express';

/** Tells us the server is running. */
export const getHealth = (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
};
