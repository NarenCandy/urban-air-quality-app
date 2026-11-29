import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import type { ApiError } from '../types';
import { HTTP_STATUS, ERROR_CODES } from '../utils/constants';

/**
 * Error handler middleware with request ID tracking
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const requestId =
    (req as unknown as { requestId?: string }).requestId || uuidv4();

  console.error(`[${requestId}] Error:`, {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const error: ApiError = {
    code: ERROR_CODES.INTERNAL_ERROR,
    message: isProduction
      ? 'An unexpected error occurred'
      : err.message || 'An unexpected error occurred',
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    requestId,
  };

  res.status(error.statusCode).json({
    success: false,
    error,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Not found handler middleware
 */
export function notFoundHandler(req: Request, res: Response): void {
  const requestId = uuidv4();

  const error: ApiError = {
    code: ERROR_CODES.NOT_FOUND,
    message: `Route ${req.method} ${req.path} not found`,
    statusCode: HTTP_STATUS.NOT_FOUND,
    requestId,
  };

  res.status(error.statusCode).json({
    success: false,
    error,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Request ID middleware
 */
export function requestIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();
  (req as unknown as { requestId: string }).requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}
