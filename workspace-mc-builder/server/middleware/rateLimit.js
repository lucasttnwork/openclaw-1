/**
 * Rate Limit Middleware
 * Uses Upstash Redis if configured, otherwise in-memory store
 * Limits: heartbeat 10/min, tasks 30/min, default 60/min
 */

import { logger } from '../utils/logger.js';

// In-memory store fallback (for development without Redis)
class MemoryStore {
  constructor() {
    this.data = new Map();
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000); // Clean every minute
  }

  async consume(key, limit, windowMs) {
    const now = Date.now();
    const record = this.data.get(key) || { count: 0, reset: now + windowMs };

    // Reset if window expired
    if (now > record.reset) {
      record.count = 0;
      record.reset = now + windowMs;
    }

    if (record.count >= limit) {
      return {
        remaining: 0,
        retryAfter: Math.ceil((record.reset - now) / 1000),
        limited: true,
      };
    }

    record.count++;
    this.data.set(key, record);

    return {
      remaining: limit - record.count,
      retryAfter: 0,
      limited: false,
    };
  }

  cleanup() {
    const now = Date.now();
    for (const [key, record] of this.data.entries()) {
      if (now > record.reset) {
        this.data.delete(key);
      }
    }
  }
}

// Upstash Redis store (if configured)
class RedisStore {
  constructor() {
    this.redis = null;
    this.initPromise = null;
  }

  async getRedis() {
    if (this.redis) return this.redis;

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        const { Redis } = await import('@upstash/redis');
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        this.redis = redis;
        logger.info('Upstash Redis connected for rate limiting');
        return redis;
      } catch (error) {
        logger.error('Failed to connect to Redis, falling back to memory store', { error: error.message });
        return null;
      }
    })();

    return this.initPromise;
  }

  async consume(key, limit, windowMs) {
    const redis = await this.getRedis();
    if (!redis) {
      // Fallback to memory store if Redis not available
      return fallbackStore.consume(key, limit, windowMs);
    }

    try {
      // Using Redis: INCR with expiry
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, Math.ceil(windowMs / 1000));
      }

      if (current > limit) {
        const ttl = await redis.ttl(key);
        return {
          remaining: 0,
          retryAfter: ttl,
          limited: true,
        };
      }

      return {
        remaining: limit - current,
        retryAfter: 0,
        limited: false,
      };
    } catch (error) {
      logger.error('Redis rate limit error, falling back', { error: error.message });
      return fallbackStore.consume(key, limit, windowMs);
    }
  }
}

const fallbackStore = new MemoryStore();
let storeInstance;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  storeInstance = new RedisStore();
} else {
  storeInstance = fallbackStore;
  logger.info('Using in-memory rate limit store (Redis not configured)');
}

// Route-specific limits
const ROUTE_LIMITS = {
  'POST /api/heartbeat': { limit: 10, windowMs: 60000 },
  'GET /api/tasks': { limit: 30, windowMs: 60000 },
  'POST /api/tasks': { limit: 30, windowMs: 60000 },
  'PATCH /api/tasks': { limit: 30, windowMs: 60000 },
  'DELETE /api/tasks': { limit: 30, windowMs: 60000 },
  'POST /api/tasks/:id/comments': { limit: 30, windowMs: 60000 },
  default: { limit: 60, windowMs: 60000 },
};

export function rateLimitMiddleware(req, res, next) {
  // Skip rate limiting in certain environments if needed
  if (process.env.SKIP_RATE_LIMIT === 'true') {
    return next();
  }

  const routeKey = `${req.method} ${req.baseUrl}${req.path}`;
  const limitConfig = ROUTE_LIMITS[routeKey] || ROUTE_LIMITS.default;

  // Use IP + route as key, or squadId if authenticated
  let keyPrefix = req.ip || req.connection.remoteAddress || 'unknown';
  if (req.squadId) {
    keyPrefix = `squad:${req.squadId}`;
  }
  const key = `ratelimit:${keyPrefix}:${routeKey}`;

  storeInstance.consume(key, limitConfig.limit, limitConfig.windowMs)
    .then(result => {
      // Set headers
      res.setHeader('X-RateLimit-Limit', limitConfig.limit);
      res.setHeader('X-RateLimit-Remaining', result.remaining);

      if (result.limited) {
        res.setHeader('Retry-After', result.retryAfter);
        return res.status(429).json({
          error: true,
          message: 'Too many requests',
          retryAfter: result.retryAfter,
        });
      }

      next();
    })
    .catch(error => {
      logger.error('Rate limit middleware error', { error: error.message });
      // On error, allow the request to proceed
      next();
    });
}
