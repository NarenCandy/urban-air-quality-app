// Re-export all types from their modules
export * from './aqi';
export * from './profile';
export * from './recommendation';

// API Response Types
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

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: unknown;
  requestId?: string;
}

// Controller Types
export interface ControllerContext {
  requestId: string;
  ip: string;
  userAgent?: string;
}

// Cache Key Types
export interface CacheKeyParts {
  type: 'aqi' | 'location' | 'recommendations';
  location: string;
  profileId?: string;
  query?: string;
}
