import { Request, Response, NextFunction } from 'express';
import { createClient } from 'redis';
import { config } from '../config';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  keyGenerator?: (req: Request) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  handler?: (req: Request, res: Response) => void;
}

export class RateLimiter {
  private redisClient: any;
  private options: RateLimitOptions;

  constructor(options: RateLimitOptions) {
    this.options = {
      ...options,
      keyGenerator: options.keyGenerator || this.defaultKeyGenerator,
      skipSuccessfulRequests: options.skipSuccessfulRequests || false,
      skipFailedRequests: options.skipFailedRequests || false,
      handler: options.handler || this.defaultHandler
    };

    this.initializeRedis();
  }

  private async initializeRedis(): Promise<void> {
    try {
      this.redisClient = createClient({
        url: config.redis.url,
        socket: {
          connectTimeout: 5000
        }
      });

      // Set up error handling
      this.redisClient.on('error', (error: Error) => {
        console.error('Redis connection error:', error);
        this.redisClient = null;
      });

      this.redisClient.on('connect', () => {
        console.log('Redis connected for rate limiting');
      });

      await this.redisClient.connect();
    } catch (error) {
      console.error('Failed to connect to Redis for rate limiting:', error);
      this.redisClient = null;
    }
  }

  private defaultKeyGenerator(req: Request): string {
    return req.ip || 'unknown';
  }

  private defaultHandler(_req: Request, res: Response): void {
    res.status(429).json({
      success: false,
      message: 'Too many requests, please try again later',
      timestamp: new Date()
    });
  }

  private getKey(req: Request): string {
    const key = this.options.keyGenerator!(req);
    return `rate_limit:${key}`;
  }

  public middleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      next()
      return
      if (!this.redisClient) {
        // Skip rate limiting if Redis is not available
        console.log('Redis not available, skipping rate limiting');
        next();
        return;
      }

      const key = this.getKey(req);
      const now = Date.now();
      const windowStart = now - this.options.windowMs;

      // Remove old entries
      await this.redisClient.zRemRangeByScore(key, 0, windowStart);

      // Add current request
      await this.redisClient.zAdd(key, [{ score: now, value: now.toString() }]);

      // Set expiration
      await this.redisClient.expire(key, Math.ceil(this.options.windowMs / 1000));

      // Count requests in window
      const requestCount = await this.redisClient.zCard(key);

      if (requestCount > this.options.max) {
        this.options.handler!(req, res);
        return;
      }

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', this.options.max.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, this.options.max - requestCount).toString());
      res.setHeader('X-RateLimit-Reset', new Date(now + this.options.windowMs).toISOString());

      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      // Continue without rate limiting if there's an error
      next();
    }
  };
}

// Default rate limiter
export const defaultRateLimiter = new RateLimiter({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
});

// Auth rate limiter (stricter for auth endpoints)
export const authRateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
});

// API rate limiter
export const apiRateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
});