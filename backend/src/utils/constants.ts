/**
 * Application constants
 */

// API Configuration
/** Configure external provider endpoints and request behavior. */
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
/** Set expiration durations for cached responses. */
export const CACHE_TTL = {
  AQI: 300, // 5 minutes
  LOCATION_SEARCH: 86400, // 24 hours
  RECOMMENDATIONS: 900, // 15 minutes
};

// Rate limiting
/** Set global and route-specific request limits. */
export const RATE_LIMIT = {
  WINDOW_MS: 60000, // 1 minute
  MAX_REQUESTS: 60, // per window
  ROUTE_MAX_REQUESTS: 30,
};

// Server configuration
/** Configure the server port and allowed browser origins. */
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
/** Map named HTTP responses to their standard status codes. */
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
/** Define stable error identifiers used in API responses. */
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
/** Define the numeric boundaries for AQI categories. */
export const AQI_THRESHOLDS = {
  GOOD: 50,
  MODERATE: 100,
  UNHEALTHY_SENSITIVE: 150,
  UNHEALTHY: 200,
  VERY_UNHEALTHY: 300,
  HAZARDOUS: 500,
};

// Valid pollutants
/** List pollutant identifiers accepted by the AQI domain. */
export const VALID_POLLUTANTS = [
  'pm25',
  'pm10',
  'o3',
  'no2',
  'so2',
  'co',
] as const;

// Profile types
/** List supported household profile categories. */
export const PROFILE_TYPES = {
  CHILD: 'child',
  SENIOR: 'senior',
  COMMUTER: 'commuter',
  GENERAL: 'general',
} as const;

// Commute modes
/** List commute modes accepted for commuter profiles. */
export const COMMUTE_MODES = [
  'walking',
  'cycling',
  'two-wheeler',
  'four-wheeler',
  'public_transport',
] as const;

// Recommendation categories
/** List categories used to organize recommendations. */
export const RECOMMENDATION_CATEGORIES = [
  'outdoor',
  'indoor',
  'commute',
  'health',
  'general',
] as const;

// Recommendation priorities
/** Order recommendation urgency levels from highest to lowest. */
export const RECOMMENDATION_PRIORITIES = ['high', 'medium', 'low'] as const;

// Risk levels
/** List risk labels used in health recommendations. */
export const RISK_LEVELS = [
  'low',
  'moderate',
  'high',
  'severe',
  'emergency',
] as const;

// Supported countries for location search (ISO 2-letter codes)
/** List ISO country codes supported by location search. */
export const SUPPORTED_COUNTRIES = ['IN'] as const; // India only by default

// Default country filter
/** Select India as the default location-search country. */
export const DEFAULT_COUNTRY = 'IN';

// File paths
/** Define project paths used by scripts and runtime configuration. */
export const PATHS = {
  ROOT: './',
  SRC: './src',
  DIST: './dist',
  TESTS: './tests',
  COVERAGE: './coverage',
};
