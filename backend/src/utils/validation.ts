import CryptoJS from 'crypto-js';
import { z } from 'zod';

/**
 * Common validation schemas
 */
export const locationQuerySchema = z.object({
  q: z
    .string()
    .transform((value) => sanitizeInput(value))
    .pipe(
      z
        .string()
        .min(2)
        .max(80)
        .regex(/^[a-zA-Z0-9\s,.'()&-]+$/),
    ),
  country: z.string().length(2).optional().default('IN'),
});

/** Validate location path and query values for AQI requests. */
export const aqiLocationSchema = z.object({
  location: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9\s,.'()&-]+$/)
    .optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  includeNearby: z.boolean().optional().default(false),
});

/** Validate optional location or coordinates for recommendation requests. */
export const recommendationQuerySchema = z
  .object({
    location: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[a-zA-Z0-9\s,.'()&-]+$/)
      .optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lon: z.coerce.number().min(-180).max(180).optional(),
    profileId: z.string().uuid(),
  })
  .refine(
    (query) =>
      Boolean(query.location) ||
      (query.lat !== undefined && query.lon !== undefined),
    { message: 'A location or both coordinates are required' },
  );

/** Validate the profile identifier used by profile routes. */
export const profileIdSchema = z.object({
  id: z.string().uuid(),
});

/** Validate page and page-size query values. */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

/**
 * Validate and sanitize location name
 * Allows alphanumeric, spaces, commas, hyphens, and standard punctuation
 */
export function validateLocationName(input: string): string {
  const sanitized = input.trim();
  const locationPattern = /^[a-zA-Z0-9\s,\-\.'()&]+$/;

  if (!sanitized) {
    throw new Error('Location name cannot be empty');
  }

  if (sanitized.length > 80) {
    throw new Error('Location name is too long (max 80 characters)');
  }

  if (!locationPattern.test(sanitized)) {
    throw new Error(
      'Location name contains invalid characters. Only alphanumeric, spaces, commas, hyphens, and basic punctuation are allowed.',
    );
  }

  return sanitized;
}

/**
 * Validate AQI threshold (0-500)
 */
export function validateAQIThreshold(value: number): number {
  if (!Number.isInteger(value)) {
    throw new Error('AQI threshold must be an integer');
  }

  if (value < 0 || value > 500) {
    throw new Error('AQI threshold must be between 0 and 500');
  }

  return value;
}

/**
 * Sanitize user input to prevent injection attacks
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

/**
 * Generate a hash for cache keys
 */
export function generateCacheKey(...parts: string[]): string {
  const combined = parts.join(':');
  return CryptoJS.SHA256(combined).toString(CryptoJS.enc.Hex);
}

/**
 * Parse location string (city name, coordinates, or station ID)
 */
export function parseLocation(location: string): {
  type: 'city' | 'coordinates' | 'station';
  value: string;
} {
  // Check if it's coordinates (e.g., "28.6139,77.209")
  const coordPattern = /^(-?\d+\.?\d*),(-?\d+\.?\d*)$/;
  const coordMatch = location.match(coordPattern);

  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lon = parseFloat(coordMatch[2]);

    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      throw new Error('Invalid coordinates');
    }

    return { type: 'coordinates', value: location };
  }

  // Check if it looks like a station ID (numeric)
  if (/^\d+$/.test(location)) {
    return { type: 'station', value: location };
  }

  // Otherwise, treat as city name
  return { type: 'city', value: location.trim() };
}

/**
 * Format time difference for display
 */
export function formatTimeDiff(date1: Date, date2: Date): string {
  const diffMs = Math.abs(date2.getTime() - date1.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60)
    return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
  if (diffHours < 24)
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 1000,
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries - 1) {
        const delay = baseDelayMs * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
