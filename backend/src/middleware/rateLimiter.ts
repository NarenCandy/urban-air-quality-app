import type { Request, Response, NextFunction, RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { RATE_LIMIT, ERROR_CODES, HTTP_STATUS } from '../utils/constants';

function createLimiter(maxRequests: number): RequestHandler {
  return rateLimit({
    windowMs: RATE_LIMIT.WINDOW_MS,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (
      _req: Request,
      res: Response,
      _next: NextFunction,
      options,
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
  });
}

/** Limit all API traffic by client IP. */
export const rateLimiter = createLimiter(RATE_LIMIT.MAX_REQUESTS);

/** Create a dedicated per-IP limiter for one route group. */
export function createRouteRateLimiter(): RequestHandler {
  return createLimiter(RATE_LIMIT.ROUTE_MAX_REQUESTS);
}
