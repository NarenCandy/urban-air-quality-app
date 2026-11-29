import { v4 as uuidv4 } from 'uuid';
import type { CommuterProfile, Profile, ProfileCreateInput } from './models';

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
