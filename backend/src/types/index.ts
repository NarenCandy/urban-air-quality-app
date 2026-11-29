// Re-export all types from their modules
export * from './aqi';
export * from './profile';
export * from './recommendation';

// API Response Types
/** Describe the success, data, error, and timestamp fields returned by an API. */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

/** Add pagination metadata to a list response. */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Error Types
/** Represent a structured API error and its HTTP status. */
export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: unknown;
  requestId?: string;
}

// Controller Types
/** Carry request metadata shared by controller operations. */
export interface ControllerContext {
  requestId: string;
  ip: string;
  userAgent?: string;
}

// Cache Key Types
/** Provide the parts used to construct a cache key. */
export interface CacheKeyParts {
  type: 'aqi' | 'location' | 'recommendations';
  location: string;
  profileId?: string;
  query?: string;
}
