import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

let redis: Redis;

try {
  redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on('connect', () => {
    logger.info('Redis connected');
  });

  redis.on('error', (err) => {
    logger.error('Redis connection error:', err.message);
  });
} catch (err) {
  logger.warn('Redis not available, using in-memory fallback');
  // Create a mock redis for development without Redis
  redis = {
    get: async () => null,
    set: async () => 'OK',
    del: async () => 0,
    setex: async () => 'OK',
    incr: async () => 1,
    expire: async () => 1,
    ttl: async () => -1,
    sadd: async () => 0,
    srem: async () => 0,
    smembers: async () => [],
    sismember: async () => 0,
    on: () => redis,
    connect: async () => {},
    disconnect: async () => {},
    quit: async () => 'OK',
  } as unknown as Redis;
}

export { redis };
export default redis;

// BullMQ requires maxRetriesPerRequest: null
let bullRedis: Redis;
try {
  bullRedis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });
} catch {
  bullRedis = redis;
}
export { bullRedis };
