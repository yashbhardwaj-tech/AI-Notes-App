import { Request } from 'express';
import { rateLimit } from 'express-rate-limit';

const MINUTE = 60 * 1000;

/**
 * Rate limiting = a maximum number of requests per person per time window.
 * Over the limit, the API answers 429 "Too Many Requests" until the window resets.
 * Counts are kept in server memory (fine for one server; with many servers, use Redis).
 */
const limiter = (windowMs: number, limit: number, message: string, options = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8', // sends RateLimit headers so the client knows how many are left
    legacyHeaders: false,
    message: { message }, // same { message } shape as all our other errors
    ...options,
  });

/** Login: 10 WRONG passwords per 15 minutes per IP. Stops password guessing (brute force). */
export const loginLimiter = limiter(15 * MINUTE, 10, 'Too many failed logins, please try again in 15 minutes', {
  skipSuccessfulRequests: true, // correct logins don't count
});

/** Signup and demo accounts: per IP, so one person can't create thousands of accounts. */
export const signupLimiter = limiter(60 * MINUTE, 10, 'Too many new accounts, please try again later');

/** By user, not IP: each logged-in user gets their own count (runs after requireAuth). */
const byUser = { keyGenerator: (req: Request) => `user-${req.userId}` };

/** AI calls cost money, so each user gets a fair share. */
export const aiLimiter = limiter(MINUTE, 20, 'Too many AI requests, please wait a minute', byUser);

/** Search runs while typing, so it gets a higher limit. */
export const searchLimiter = limiter(MINUTE, 60, 'Too many searches, please wait a minute', byUser);
