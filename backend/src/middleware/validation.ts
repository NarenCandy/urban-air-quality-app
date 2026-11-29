import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { ZodError } from 'zod';
import {
  sanitizeInput,
  validateLocationName,
  validateAQIThreshold,
} from '../utils/validation';
import type { ApiError } from '../types';
import { HTTP_STATUS, ERROR_CODES } from '../utils/constants';

/**
 * Create a validation middleware for Zod schemas
 */
export function createValidationMiddleware<T>(
  schema: ZodSchema<T>,
  target: 'body' | 'query' | 'params' = 'body',
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const data = req[target];
      schema.parse(data);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const apiError: ApiError = {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Validation failed',
          statusCode: HTTP_STATUS.BAD_REQUEST,
          details: error.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        };

        res.status(apiError.statusCode).json({
          success: false,
          error: apiError,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Re-throw non-Zod errors
      next(error);
    }
  };
}

/**
 * Input sanitization middleware
 */
export function sanitizationMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  // Sanitize string fields in body, query, and params
  const sanitizeObject = (
    obj: Record<string, unknown>,
  ): Record<string, unknown> => {
    const sanitized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = sanitizeInput(value);
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = sanitizeObject(value as Record<string, unknown>);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  };

  if (req.body && typeof req.body === 'object') {
    const sanitizedBody = sanitizeObject(req.body as Record<string, unknown>);
    Object.assign(req.body, sanitizedBody);
  }

  if (req.query && typeof req.query === 'object') {
    const sanitizedQuery = sanitizeObject(req.query as Record<string, unknown>);
    Object.assign(req.query, sanitizedQuery);
  }

  if (req.params && typeof req.params === 'object') {
    const sanitizedParams = sanitizeObject(
      req.params as Record<string, unknown>,
    );
    Object.assign(req.params, sanitizedParams);
  }

  next();
}

/**
 * Location name validation middleware
 */
export function validateLocationMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const location = req.params.location || (req.query.location as string);

  if (location) {
    try {
      const validated = validateLocationName(location);
      if (req.params.location) {
        req.params.location = validated;
      }
      if (req.query.location) {
        req.query.location = validated;
      }
    } catch (error) {
      const apiError: ApiError = {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: (error as Error).message,
        statusCode: HTTP_STATUS.BAD_REQUEST,
      };

      _res.status(apiError.statusCode).json({
        success: false,
        error: apiError,
        timestamp: new Date().toISOString(),
      });
      return;
    }
  }

  next();
}

/**
 * AQI threshold validation middleware
 */
export function validateAQIThresholdMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const threshold = req.query.threshold;

  if (threshold !== undefined) {
    try {
      const value = parseInt(threshold as string, 10);
      validateAQIThreshold(value);
    } catch (error) {
      const apiError: ApiError = {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: (error as Error).message,
        statusCode: HTTP_STATUS.BAD_REQUEST,
      };

      _res.status(apiError.statusCode).json({
        success: false,
        error: apiError,
        timestamp: new Date().toISOString(),
      });
      return;
    }
  }

  next();
}
