/**
 * Rate limiting middleware for NewMusoPlug backend
 * Prevents abuse and ensures fair resource usage
 */

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum requests per window
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = {
      message: 'Too many requests, please try again later',
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      ...config,
    };

    // Cleanup old entries periodically
    setInterval(() => this.cleanup(), this.config.windowMs);
  }

  /**
   * Check if request is allowed
   */
  isAllowed(key: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const entry = this.store[key];

    // Initialize new entry
    if (!entry || now > entry.resetTime) {
      this.store[key] = {
        count: 1,
        resetTime: now + this.config.windowMs,
      };
      return { allowed: true };
    }

    // Check if limit exceeded
    if (entry.count >= this.config.max) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
      return { allowed: false, retryAfter };
    }

    // Increment counter
    entry.count++;
    return { allowed: true };
  }

  /**
   * Get current count for a key
   */
  getCount(key: string): number {
    const entry = this.store[key];
    if (!entry || Date.now() > entry.resetTime) {
      return 0;
    }
    return entry.count;
  }

  /**
   * Reset count for a key
   */
  reset(key: string): void {
    delete this.store[key];
  }

  /**
   * Cleanup expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    for (const key in this.store) {
      if (now > this.store[key].resetTime) {
        delete this.store[key];
      }
    }
  }
}

/**
 * Create rate limiter instances for different endpoints
 */
export const apiLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
});

export const authLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts per 15 minutes
});

export const uploadLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
});

export const paymentLimiter = new RateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 payment requests per hour
});

/**
 * Get rate limit key from request
 */
export function getRateLimitKey(
  userId?: number,
  ip?: string,
  endpoint?: string
): string {
  if (userId) {
    return `user:${userId}:${endpoint || 'api'}`;
  }
  return `ip:${ip}:${endpoint || 'api'}`;
}

/**
 * Check rate limit and throw error if exceeded
 */
export function checkRateLimit(
  limiter: RateLimiter,
  key: string
): void {
  const { allowed, retryAfter } = limiter.isAllowed(key);

  if (!allowed) {
    const error = new Error('Too many requests');
    (error as any).statusCode = 429;
    (error as any).retryAfter = retryAfter;
    throw error;
  }
}

/**
 * Get rate limit info for response headers
 */
export function getRateLimitHeaders(
  limiter: RateLimiter,
  key: string,
  maxRequests: number
): Record<string, string> {
  const count = limiter.getCount(key);
  const remaining = Math.max(0, maxRequests - count);

  return {
    'X-RateLimit-Limit': maxRequests.toString(),
    'X-RateLimit-Remaining': remaining.toString(),
    'X-RateLimit-Reset': new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}

/**
 * Distributed rate limiter using Redis (for production)
 * Use this when scaling to multiple instances
 */
export class DistributedRateLimiter {
  private redis: any; // Redis client
  private config: RateLimitConfig;

  constructor(redisClient: any, config: RateLimitConfig) {
    this.redis = redisClient;
    this.config = config;
  }

  async isAllowed(key: string): Promise<{ allowed: boolean; retryAfter?: number }> {
    const now = Date.now();
    const redisKey = `ratelimit:${key}`;

    try {
      // Get current count
      const count = await this.redis.incr(redisKey);

      // Set expiration on first request
      if (count === 1) {
        await this.redis.pexpire(redisKey, this.config.windowMs);
      }

      // Check if limit exceeded
      if (count > this.config.max) {
        const ttl = await this.redis.pttl(redisKey);
        const retryAfter = Math.ceil(ttl / 1000);
        return { allowed: false, retryAfter };
      }

      return { allowed: true };
    } catch (error) {
      // If Redis fails, allow request (fail open)
      console.error('Rate limiter error:', error);
      return { allowed: true };
    }
  }

  async reset(key: string): Promise<void> {
    const redisKey = `ratelimit:${key}`;
    await this.redis.del(redisKey);
  }
}

/**
 * Rate limit middleware for tRPC
 */
export function createRateLimitMiddleware(
  limiter: RateLimiter,
  keyGenerator: (ctx: any) => string
) {
  return async (opts: any) => {
    const key = keyGenerator(opts.ctx);
    checkRateLimit(limiter, key);
    return opts.next();
  };
}
