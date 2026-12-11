import { NextFunction, Request, Response } from 'express';

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  skipInTest?: boolean;
}

/**
 * Lightweight in-memory sliding-window rate limiter to protect auth and booking
 * endpoints from burst spam / brute-force attacks.
 */
export function createRateLimiter({
  windowMs,
  maxRequests,
  skipInTest = true,
}: RateLimitOptions) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    if (skipInTest && process.env.NODE_ENV === 'test') {
      next();
      return;
    }

    const key = req.user?.userId ?? req.ip ?? 'anonymous';
    const now = Date.now();
    const windowStart = now - windowMs;

    const recent = (hits.get(key) ?? []).filter((ts) => ts > windowStart);
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please slow down and try again shortly.',
      });
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
