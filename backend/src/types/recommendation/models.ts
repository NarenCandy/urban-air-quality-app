/**
 * Recommendation categories
 */
export type RecommendationCategory =
  | 'outdoor'
  | 'indoor'
  | 'commute'
  | 'health'
  | 'general';

/**
 * Recommendation priority levels
 */
export type RecommendationPriority = 'high' | 'medium' | 'low';

/**
 * Profile target types for recommendations
 */
export type RecommendationProfileTarget =
  | 'child'
  | 'senior'
  | 'commuter'
  | 'general';

/**
 * Overall risk level from Gemini response
 */
export type RiskLevel = 'low' | 'moderate' | 'high' | 'severe' | 'emergency';

/**
 * Individual recommendation interface
 */
export interface Recommendation {
  category: RecommendationCategory;
  title: string;
  action: string;
  justification: string;
  priority: RecommendationPriority;
  aqiThreshold: number;
  profileTarget: RecommendationProfileTarget;
  healthImpact?: {
    exposureReduction: string;
    equivalentDays: string;
  };
}

/**
 * Health impact interface
 */
export interface HealthImpact {
  exposureReduction: string;
  equivalentDays: string;
}

/**
 * Gemini response containing recommendations
 */
export interface GeminiRecommendationResponse {
  recommendations: Recommendation[];
  dominantPollutant: string;
  overallRiskLevel: RiskLevel;
  summary: string;
}
