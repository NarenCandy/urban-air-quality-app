import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { RATE_LIMIT, ERROR_CODES, HTTP_STATUS } from '../utils/constants';

/**
 * Rate limiter configuration
 */
export const rateLimiter = rateLimit({
  windowMs: RATE_LIMIT.WINDOW_MS,
  max: RATE_LIMIT.MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    return req.ip || 'unknown';
  },
  handler: (
    _req: Request,
    res: Response,
    // eslint-disable-next-next @typescript-eslint/no-unused-vars
    _next: NextFunction,
    options
  ): void => {
    res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
      success: false,
      error: {
        code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
        message: `Rate limit exceeded. Please try again in ${Math.round(options.windowMs / 1000)} seconds.`,
        statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
      },
      timestamp: new Date().toISOString(),
    });
  },
  skip: (_req: Request): boolean => {
    // Could add logic to skip rate limiting for certain paths
    return false;
  },
});