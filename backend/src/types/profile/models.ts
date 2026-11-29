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
