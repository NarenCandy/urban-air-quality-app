import type {
  Recommendation,
  RecommendationCategory,
  RecommendationPriority,
  RecommendationProfileTarget,
  RiskLevel,
} from './models';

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
