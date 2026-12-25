// Adds userId to every request, set by the auth middleware after the JWT is checked.
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export {};
