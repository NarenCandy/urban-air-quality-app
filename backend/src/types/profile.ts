import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

/**
 * Sub-profile types for household members
 */
export type SubProfileType = 'child' | 'senior' | 'commuter' | 'general';

/**
 * Commute mode options
 */
export type CommuteMode =
  | 'walking'
  | 'cycling'
  | 'two-wheeler'
  | 'four-wheeler'
  | 'public_transport';

/**
 * Base household profile interface
 */
export interface HouseholdProfile {
  id: string;
  name: string;
  subProfileType: SubProfileType;
  hasRespiratoryCondition: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Commuter-specific profile with commute details
 */
export interface CommuterProfile extends HouseholdProfile {
  subProfileType: 'commuter';
  commuteMode: CommuteMode;
  commuteHours: {
    morningStart: string; // HH:MM format
    morningEnd: string;
    eveningStart: string;
    eveningEnd: string;
  };
}

/**
 * Union type for all profile types
 */
export type Profile = HouseholdProfile | CommuterProfile;

/**
 * Profile creation input (without generated fields)
 */
export interface ProfileCreateInput {
  name: string;
  subProfileType: SubProfileType;
  hasRespiratoryCondition: boolean;
  commuteMode?: CommuteMode;
  commuteHours?: {
    morningStart: string;
    morningEnd: string;
    eveningStart: string;
    eveningEnd: string;
  };
}

/**
 * Profile update input (partial)
 */
export interface ProfileUpdateInput {
  name?: string;
  hasRespiratoryCondition?: boolean;
  commuteMode?: CommuteMode;
  commuteHours?: {
    morningStart: string;
    morningEnd: string;
    eveningStart: string;
    eveningEnd: string;
  };
}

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

/**
 * Validate and create a new profile
 */
export function createProfile(input: ProfileCreateInput): Profile {
  const now = new Date().toISOString();
  const id = uuidv4();

  if (input.subProfileType === 'commuter') {
    if (!input.commuteMode || !input.commuteHours) {
      throw new Error(
        'Commuter profile requires commuteMode and commuteHours'
      );
    }
    return {
      id,
      name: input.name,
      subProfileType: 'commuter',
      hasRespiratoryCondition: input.hasRespiratoryCondition,
      commuteMode: input.commuteMode,
      commuteHours: input.commuteHours,
      createdAt: now,
      updatedAt: now,
    } as CommuterProfile;
  }

  return {
    id,
    name: input.name,
    subProfileType: input.subProfileType,
    hasRespiratoryCondition: input.hasRespiratoryCondition,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Check if a profile is a commuter profile
 */
export function isCommuterProfile(profile: Profile): profile is CommuterProfile {
  return profile.subProfileType === 'commuter';
}

/**
 * Check if a profile ID is a valid UUID
 */
export function isValidProfileId(id: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}