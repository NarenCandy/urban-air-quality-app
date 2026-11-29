import { useState, useEffect, useRef } from 'react';
import { ProfileFormBasicFields } from './ProfileFormBasicFields';
import { ProfileFormCommuteFields } from './ProfileFormCommuteFields';
import {
  CommuteHours,
  CommuteMode,
  CommuterProfile,
  Profile,
  SubProfileType,
} from '../../types';

interface ProfileFormProps {
  profile?: Profile | null;
  onSubmit: (data: ProfileFormData) => void;
  onCancel: () => void;
}

/** Describe the user-entered values needed to create or update a profile. */
export interface ProfileFormData {
  name: string;
  subProfileType: SubProfileType;
  hasRespiratoryCondition: boolean;
  commuteMode?: CommuteMode;
  commuteHours?: CommuteHours;
}

const DEFAULT_COMMUTE_HOURS: CommuteHours = {
  morningStart: '07:00',
  morningEnd: '09:00',
  eveningStart: '17:00',
  eveningEnd: '19:00',
};

/** Validate and submit profile details through the accessible profile form. */
export function ProfileForm({ profile, onSubmit, onCancel }: ProfileFormProps) {
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    subProfileType: 'general',
    hasRespiratoryCondition: false,
    commuteMode: undefined,
    commuteHours: DEFAULT_COMMUTE_HOURS,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name,
        subProfileType: profile.subProfileType,
        hasRespiratoryCondition: profile.hasRespiratoryCondition,
        commuteMode:
          profile.subProfileType === 'commuter'
            ? (profile as CommuterProfile).commuteMode
            : undefined,
        commuteHours:
          profile.subProfileType === 'commuter'
            ? (profile as CommuterProfile).commuteHours
            : undefined,
      });
    }
    // Focus name input after a short delay for accessibility
    setTimeout(() => nameInputRef.current?.focus(), 100);
  }, [profile]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (formData.subProfileType === 'commuter') {
      if (!formData.commuteMode) {
        newErrors.commuteMode = 'Please select a commute mode';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = <K extends keyof ProfileFormData>(
    field: K,
    value: ProfileFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts correcting
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };
  const commuteHours = formData.commuteHours ?? DEFAULT_COMMUTE_HOURS;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <ProfileFormBasicFields
        formData={formData}
        errors={errors}
        onChange={handleChange}
        nameInputRef={nameInputRef}
      />

      <ProfileFormCommuteFields
        formData={formData}
        errors={errors}
        commuteHours={commuteHours}
        onChange={handleChange}
      />

      {/* Form Actions */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary flex-1"
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary flex-1">
          {profile ? 'Save Changes' : 'Create Profile'}
        </button>
      </div>
    </form>
  );
}

export default ProfileForm;
