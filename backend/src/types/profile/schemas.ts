import { z } from 'zod';

/**
 * Zod schema for HouseholdProfile validation
 */
export const householdProfileSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  subProfileType: z.enum(['child', 'senior', 'commuter', 'general']),
  hasRespiratoryCondition: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

/**
 * Zod schema for CommuterProfile validation
 */
export const commuterProfileSchema = householdProfileSchema.extend({
  subProfileType: z.literal('commuter'),
  commuteMode: z.enum([
    'walking',
    'cycling',
    'two-wheeler',
    'four-wheeler',
    'public_transport',
  ]),
  commuteHours: z.object({
    morningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    morningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    eveningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    eveningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  }),
});

/**
 * Zod schema for Profile (discriminated union)
 */
export const profileSchema = z.union([householdProfileSchema, commuterProfileSchema]);

/**
 * Zod schema for ProfileCreateInput validation
 */
export const profileCreateInputSchema = z.object({
  name: z.string().min(1).max(100),
  subProfileType: z.enum(['child', 'senior', 'commuter', 'general']),
  hasRespiratoryCondition: z.boolean(),
  commuteMode: z
    .enum([
      'walking',
      'cycling',
      'two-wheeler',
      'four-wheeler',
      'public_transport',
    ])
    .optional(),
  commuteHours: z
    .object({
      morningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      morningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      eveningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      eveningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    })
    .optional(),
});

/**
 * Zod schema for ProfileUpdateInput validation
 */
export const profileUpdateInputSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  hasRespiratoryCondition: z.boolean().optional(),
  commuteMode: z
    .enum([
      'walking',
      'cycling',
      'two-wheeler',
      'four-wheeler',
      'public_transport',
    ])
    .optional(),
  commuteHours: z
    .object({
      morningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      morningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      eveningStart: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      eveningEnd: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    })
    .optional(),
});
