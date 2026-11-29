/** Hold the measured concentration for each supported pollutant. */
export interface AQIPollutants {
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
}

/** Represent a current AQI reading, station, and pollutant measurements. */
export interface AQIData {
  aqi: number;
  city: string;
  station: {
    name: string;
    id: string;
    coordinates: {
      lat: number;
      lon: number;
    };
  };
  dominantPollutant: string;
  pollutants: AQIPollutants;
  timestamp: string;
  iaqi: {
    [key: string]: { v: number };
  };
}

// AQI Category types based on requirement 12.4
export type AQICategory =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'veryUnhealthy'
  | 'hazardous';

/** Describe the text and colors associated with an AQI category. */
export interface AQICategoryInfo {
  label: string;
  range: string;
  color: string;
  bgColor: string;
  healthMessage: string;
}

/** Map every AQI band to its display range and health guidance. */
export const AQI_CATEGORIES: Record<AQICategory, AQICategoryInfo> = {
  good: {
    label: 'Good',
    range: '0-50',
    color: 'text-aqi-good-800',
    bgColor: 'bg-aqi-good-500',
    healthMessage: 'Air quality is satisfactory',
  },
  moderate: {
    label: 'Moderate',
    range: '51-100',
    color: 'text-aqi-moderate-800',
    bgColor: 'bg-aqi-moderate-500',
    healthMessage: 'Sensitive individuals should limit outdoor exertion',
  },
  sensitive: {
    label: 'Unhealthy for Sensitive Groups',
    range: '101-150',
    color: 'text-aqi-orange-800',
    bgColor: 'bg-aqi-orange-500',
    healthMessage:
      'Children, elderly, and those with respiratory conditions should limit outdoor exertion',
  },
  unhealthy: {
    label: 'Unhealthy',
    range: '151-200',
    color: 'text-aqi-unhealthy-800',
    bgColor: 'bg-aqi-unhealthy-500',
    healthMessage: 'Everyone may begin to experience health effects',
  },
  veryUnhealthy: {
    label: 'Very Unhealthy',
    range: '201-300',
    color: 'text-aqi-very-unhealthy-800',
    bgColor: 'bg-aqi-very-unhealthy-500',
    healthMessage: 'Health warnings of emergency conditions',
  },
  hazardous: {
    label: 'Hazardous',
    range: '301+',
    color: 'text-aqi-hazardous-800',
    bgColor: 'bg-aqi-hazardous-500',
    healthMessage:
      'Health alert: everyone may experience serious health effects',
  },
};

/** Classify a numeric AQI value into its display band. */
export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'sensitive';
  if (aqi <= 200) return 'unhealthy';
  if (aqi <= 300) return 'veryUnhealthy';
  return 'hazardous';
}

// Location Types
/** Represent a city or monitoring station and its coordinates. */
export interface Location {
  id: string;
  name: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

// Profile Types based on requirement 3 and Appendix A
export type SubProfileType = 'child' | 'senior' | 'commuter' | 'general';

export type CommuteMode =
  'walking' | 'cycling' | 'two-wheeler' | 'four-wheeler' | 'public_transport';

/** Store the morning and evening commute time ranges. */
export interface CommuteHours {
  morningStart: string; // HH:MM
  morningEnd: string;
  eveningStart: string;
  eveningEnd: string;
}

/** Define the shared identity and sensitivity fields of a profile. */
export interface BaseProfile {
  id: string;
  name: string;
  subProfileType: SubProfileType;
  hasRespiratoryCondition: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Add transport and commute schedule details to a commuter profile. */
export interface CommuterProfile extends BaseProfile {
  subProfileType: 'commuter';
  commuteMode: CommuteMode;
  commuteHours: CommuteHours;
}

export type Profile = BaseProfile | CommuterProfile;

// Recommendation Types based on requirements 5, 6, 7, 8
export type RecommendationCategory =
  'outdoor' | 'indoor' | 'commute' | 'health' | 'general';
export type RecommendationPriority = 'high' | 'medium' | 'low';
export type RiskLevel = 'low' | 'moderate' | 'high' | 'severe' | 'emergency';

/** Summarize the expected health benefit of a recommendation. */
export interface HealthImpact {
  exposureReduction: string;
  equivalentDays: string;
}

/** Describe an action and the AQI/profile conditions it addresses. */
export interface Recommendation {
  category: RecommendationCategory;
  title: string;
  action: string;
  justification: string;
  priority: RecommendationPriority;
  aqiThreshold: number;
  profileTarget: SubProfileType;
  healthImpact?: HealthImpact;
}

/** Represent the recommendation summary returned by Gemini. */
export interface GeminiRecommendationResponse {
  recommendations: Recommendation[];
  dominantPollutant: string;
  overallRiskLevel: RiskLevel;
  summary: string;
}

// API Response Types
/** Describe an API error that may be retried by the client. */
export interface ApiErrorResponse {
  error: string;
  message: string;
  retryable: boolean;
}

/** Wrap a successful payload or structured API error. */
export interface APIResponse<T> {
  data: T;
  success: boolean;
  error?: ApiErrorResponse;
}

// Search result types
/** Represent a selectable location-search result. */
export interface SearchResult {
  id: string;
  name: string;
  type: string;
  country: string;
  city?: string;
}

// Props Types for Components
/** Configure the AQI indicator's value, size, and presentation. */
export interface AQIIndicatorProps {
  aqi: number;
  showDetails?: boolean;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

/** Supply profile data and optional interaction state to a profile badge. */
export interface ProfileBadgeProps {
  profile: Profile;
  isActive?: boolean;
  onClick?: () => void;
}

/** Define profile choices and actions used by the profile selector. */
export interface ProfileSelectorProps {
  profiles: Profile[];
  activeProfileId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

/** Supply a recommendation card's content and optional dismissal action. */
export interface RecommendationCardProps {
  recommendation: Recommendation;
  onDismiss?: () => void;
}

/** Provide dashboard data and status values to dashboard consumers. */
export interface DashboardProps {
  location: Location | null;
  aqi: AQIData | null;
  recommendations: GeminiRecommendationResponse | null;
  activeProfile: Profile | null;
  isLoading: boolean;
  error: string | null;
}
