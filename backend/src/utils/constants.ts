/**
 * Application constants
 */

// API Configuration
export const API_CONFIG = {
  WAQI: {
    BASE_URL: 'https://api.waqi.info/feed',
    TIMEOUT_MS: 10000, // 10 seconds
    TOKEN_PARAM: 'token',
  },
  OPENAQ: {
    BASE_URL: 'https://api.openaq.org/v2/latest',
    TIMEOUT_MS: 10000, // 10 seconds
    DEFAULT_RADIUS: 100, // km
    DEFAULT_LIMIT: 1,
  },
  GEMINI: {
    TIMEOUT_MS: 5000, // 5 seconds
    MAX_RETRIES: 3,
    MODEL: 'gemini-3.5-flash-lite',
  },
};

// Cache TTL values (in seconds)
export const CACHE_TTL = {
  AQI: 300, // 5 minutes
  LOCATION_SEARCH: 86400, // 24 hours
  RECOMMENDATIONS: 900, // 15 minutes
};

// Rate limiting
export const RATE_LIMIT = {
  WINDOW_MS: 60000, // 1 minute
  MAX_REQUESTS: 60, // per window
  ROUTE_MAX_REQUESTS: 30,
};

// Server configuration
export const SERVER_CONFIG = {
  DEFAULT_PORT: 3000,
  CORS_ALLOWED_ORIGINS: [
    'https://urban-air-quality-app-kappa.vercel.app',
    'http://localhost:5173',
    'http://localhost:4173',
    'http://127.0.0.1:5173',
  ],
};

// HTTP Status codes
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  GATEWAY_TIMEOUT: 504,
};

// Error codes
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  API_ERROR: 'API_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  TIMEOUT: 'TIMEOUT',
  CACHE_ERROR: 'CACHE_ERROR',
} as const;

// AQI thresholds for different categories
export const AQI_THRESHOLDS = {
  GOOD: 50,
  MODERATE: 100,
  UNHEALTHY_SENSITIVE: 150,
  UNHEALTHY: 200,
  VERY_UNHEALTHY: 300,
  HAZARDOUS: 500,
};

// Valid pollutants
export const VALID_POLLUTANTS = [
  'pm25',
  'pm10',
  'o3',
  'no2',
  'so2',
  'co',
] as const;

// Profile types
export const PROFILE_TYPES = {
  CHILD: 'child',
  SENIOR: 'senior',
  COMMUTER: 'commuter',
  GENERAL: 'general',
} as const;

// Commute modes
export const COMMUTE_MODES = [
  'walking',
  'cycling',
  'two-wheeler',
  'four-wheeler',
  'public_transport',
] as const;

// Recommendation categories
export const RECOMMENDATION_CATEGORIES = [
  'outdoor',
  'indoor',
  'commute',
  'health',
  'general',
] as const;

// Recommendation priorities
export const RECOMMENDATION_PRIORITIES = ['high', 'medium', 'low'] as const;

// Risk levels
export const RISK_LEVELS = [
  'low',
  'moderate',
  'high',
  'severe',
  'emergency',
] as const;

// Supported countries for location search (ISO 2-letter codes)
export const SUPPORTED_COUNTRIES = ['IN'] as const; // India only by default

// Default country filter
export const DEFAULT_COUNTRY = 'IN';

// File paths
export const PATHS = {
  ROOT: './',
  SRC: './src',
  DIST: './dist',
  TESTS: './tests',
  COVERAGE: './coverage',
};
