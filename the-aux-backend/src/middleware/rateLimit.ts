import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';
import { TooManyRequestsError } from '../utils/errors';

interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  general: { windowMs: 60_000, max: 100, message: 'Too many requests' },
  spotify: { windowMs: 60_000, max: 30, message: 'Spotify rate limit reached' },
  create: { windowMs: 60_000, max: 20, message: 'Too many creation requests' },
  songDrop: { windowMs: 60_000, max: 10, message: 'Too many song drops' },
  warCreate: { windowMs: 3_600_000, max: 5, message: 'Too many war creations' },
  search: { windowMs: 60_000, max: 60, message: 'Search rate limit reached' },
};

export function rateLimit(limitName: keyof typeof RATE_LIMITS = 'general') {
  const config = RATE_LIMITS[limitName] || RATE_LIMITS.general;

  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const userId = req.userId || req.ip || 'anonymous';
      const key = `ratelimit:${userId}:${limitName}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, Math.ceil(config.windowMs / 1000));
      }

      if (current > config.max) {
        throw new TooManyRequestsError(config.message);
      }

      next();
    } catch (error) {
      if (error instanceof TooManyRequestsError) {
        next(error);
      } else {
        // If Redis is down, allow the request
        next();
      }
    }
  };
}
