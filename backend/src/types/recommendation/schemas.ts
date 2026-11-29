import { z } from 'zod';
import type { GeminiRecommendationResponse } from './models';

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
