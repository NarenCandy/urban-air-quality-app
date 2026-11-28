import { z } from 'zod';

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

/**
 * Zod schema for Recommendation validation
 */
export const recommendationSchema = z.object({
  category: z.enum(['outdoor', 'indoor', 'commute', 'health', 'general']),
  title: z.string().min(1),
  action: z.string().min(1),
  justification: z.string().min(1),
  priority: z.enum(['high', 'medium', 'low']),
  aqiThreshold: z.number().int().min(0).max(500),
  profileTarget: z.enum(['child', 'senior', 'commuter', 'general']),
  healthImpact: z
    .object({
      exposureReduction: z.string(),
      equivalentDays: z.string(),
    })
    .optional(),
});

/**
 * Zod schema for GeminiRecommendationResponse validation
 */
export const geminiResponseSchema = z.object({
  recommendations: z.array(recommendationSchema),
  dominantPollutant: z.string(),
  overallRiskLevel: z.enum(['low', 'moderate', 'high', 'severe', 'emergency']),
  summary: z.string().min(1),
});

/**
 * Validate Gemini response against schema
 */
export function validateGeminiResponse(
  response: unknown
): GeminiRecommendationResponse {
  const result = geminiResponseSchema.safeParse(response);

  if (!result.success) {
    throw new Error(
      `Invalid Gemini response: ${result.error.errors.map((e) => e.message).join(', ')}`
    );
  }

  return result.data;
}

/**
 * Check if a category is valid
 */
export function isValidCategory(category: string): category is RecommendationCategory {
  return ['outdoor', 'indoor', 'commute', 'health', 'general'].includes(category);
}

/**
 * Check if a priority is valid
 */
export function isValidPriority(priority: string): priority is RecommendationPriority {
  return ['high', 'medium', 'low'].includes(priority);
}

/**
 * Check if a profile target is valid
 */
export function isValidProfileTarget(
  target: string
): target is RecommendationProfileTarget {
  return ['child', 'senior', 'commuter', 'general'].includes(target);
}

/**
 * Check if a risk level is valid
 */
export function isValidRiskLevel(level: string): level is RiskLevel {
  return ['low', 'moderate', 'high', 'severe', 'emergency'].includes(level);
}

/**
 * Priority ordering for sorting
 */
export const PRIORITY_ORDER: Record<RecommendationPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Sort recommendations by priority
 */
export function sortByPriority(
  recommendations: Recommendation[]
): Recommendation[] {
  return [...recommendations].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}

/**
 * Filter recommendations for a specific profile target
 */
export function filterByProfileTarget(
  recommendations: Recommendation[],
  target: RecommendationProfileTarget
): Recommendation[] {
  // Return recommendations that target the specific profile or general
  return recommendations.filter(
    (r) => r.profileTarget === target || r.profileTarget === 'general'
  );
}

/**
 * Group recommendations by category
 */
export function groupByCategory(
  recommendations: Recommendation[]
): Map<RecommendationCategory, Recommendation[]> {
  const grouped = new Map<RecommendationCategory, Recommendation[]>();

  for (const category of [
    'outdoor',
    'indoor',
    'commute',
    'health',
    'general',
  ] as RecommendationCategory[]) {
    grouped.set(
      category,
      recommendations.filter((r) => r.category === category)
    );
  }

  return grouped;
}