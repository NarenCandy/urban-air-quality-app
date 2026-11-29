import { useState, useEffect, useRef } from 'react';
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

export interface ProfileFormData {
  name: string;
  subProfileType: SubProfileType;
  hasRespiratoryCondition: boolean;
  commuteMode?: CommuteMode;
  commuteHours?: CommuteHours;
}

const profileTypes: {
  value: SubProfileType;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    value: 'child',
    label: 'Child',
    icon: '👶',
    description: 'Age 0-12, special care needed',
  },
  {
    value: 'senior',
    label: 'Senior',
    icon: '👴',
    description: 'Age 65+, elderly care needs',
  },
  {
    value: 'commuter',
    label: 'Commuter',
    icon: '🚗',
    description: 'Regular commute, commute times',
  },
  {
    value: 'general',
    label: 'General Adult',
    icon: '👤',
    description: 'General adult profile',
  },
];

const commuteModes: { value: CommuteMode; label: string; icon: string }[] = [
  { value: 'walking', label: 'Walking', icon: '🚶' },
  { value: 'cycling', label: 'Cycling', icon: '🚴' },
  { value: 'two-wheeler', label: 'Two-wheeler', icon: '🛵' },
  { value: 'four-wheeler', label: 'Four-wheeler', icon: '🚗' },
  { value: 'public_transport', label: 'Public Transport', icon: '🚌' },
];

const DEFAULT_COMMUTE_HOURS: CommuteHours = {
  morningStart: '07:00',
  morningEnd: '09:00',
  eveningStart: '17:00',
  eveningEnd: '19:00',
};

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
      {/* Profile Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Profile Type <span className="text-red-500">*</span>
        </label>
        <div
          className="grid grid-cols-2 gap-3"
          role="radiogroup"
          aria-label="Select profile type"
        >
          {profileTypes.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => handleChange('subProfileType', type.value)}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                formData.subProfileType === type.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              role="radio"
              aria-checked={formData.subProfileType === type.value}
              aria-label={`${type.label}: ${type.description}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl" aria-hidden="true">
                  {type.icon}
                </span>
                <span className="font-medium">{type.label}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{type.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Name Input */}
      <div>
        <label
          htmlFor="profile-name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Name or Identifier <span className="text-red-500">*</span>
        </label>
        <input
          ref={nameInputRef}
          type="text"
          id="profile-name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className={`input ${errors.name ? 'input-error' : ''}`}
          placeholder="e.g., My Child, Dad, Myself"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && (
          <p id="name-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      {/* Respiratory Condition Toggle */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.hasRespiratoryCondition}
            onChange={(e) =>
              handleChange('hasRespiratoryCondition', e.target.checked)
            }
            className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            aria-describedby="respiratory-help"
          />
          <div>
            <span className="font-medium text-gray-900">
              Has Respiratory Condition
            </span>
            <p id="respiratory-help" className="text-sm text-gray-500">
              Asthma, COPD, or other breathing difficulties
            </p>
          </div>
        </label>
      </div>

      {/* Commuter-specific fields */}
      {formData.subProfileType === 'commuter' && (
        <div
          className="p-4 bg-gray-50 rounded-lg space-y-4"
          role="group"
          aria-labelledby="commuter-fields"
        >
          <h3 id="commuter-fields" className="font-medium text-gray-900">
            Commute Details
          </h3>

          {/* Commute Mode */}
          <div>
            <label
              htmlFor="commute-mode"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Primary Commute Mode
            </label>
            <select
              id="commute-mode"
              value={formData.commuteMode || ''}
              onChange={(e) =>
                handleChange('commuteMode', e.target.value as CommuteMode)
              }
              className={`input ${errors.commuteMode ? 'input-error' : ''}`}
              aria-invalid={!!errors.commuteMode}
              aria-describedby={
                errors.commuteMode ? 'commute-error' : undefined
              }
            >
              <option value="">Select commute mode</option>
              {commuteModes.map((mode) => (
                <option key={mode.value} value={mode.value}>
                  {mode.icon} {mode.label}
                </option>
              ))}
            </select>
            {errors.commuteMode && (
              <p
                id="commute-error"
                className="mt-1 text-sm text-red-600"
                role="alert"
              >
                {errors.commuteMode}
              </p>
            )}
          </div>

          {/* Morning Commute */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              Morning Commute Hours
            </p>
            <div className="flex gap-2">
              <div className="flex-1">
                <label htmlFor="morning-start" className="sr-only">
                  Morning commute start time
                </label>
                <input
                  type="time"
                  id="morning-start"
                  value={formData.commuteHours?.morningStart}
                  onChange={(e) =>
                    handleChange('commuteHours', {
                      ...commuteHours,
                      morningStart: e.target.value,
                    })
                  }
                  className="input"
                  aria-label="Morning commute start time"
                />
              </div>
              <span className="flex items-center text-gray-500">to</span>
              <div className="flex-1">
                <label htmlFor="morning-end" className="sr-only">
                  Morning commute end time
                </label>
                <input
                  type="time"
                  id="morning-end"
                  value={formData.commuteHours?.morningEnd}
                  onChange={(e) =>
                    handleChange('commuteHours', {
                      ...commuteHours,
                      morningEnd: e.target.value,
                    })
                  }
                  className="input"
                  aria-label="Morning commute end time"
                />
              </div>
            </div>
          </div>

          {/* Evening Commute */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              Evening Commute Hours
            </p>
            <div className="flex gap-2">
              <div className="flex-1">
                <label htmlFor="evening-start" className="sr-only">
                  Evening commute start time
                </label>
                <input
                  type="time"
                  id="evening-start"
                  value={formData.commuteHours?.eveningStart}
                  onChange={(e) =>
                    handleChange('commuteHours', {
                      ...commuteHours,
                      eveningStart: e.target.value,
                    })
                  }
                  className="input"
                  aria-label="Evening commute start time"
                />
              </div>
              <span className="flex items-center text-gray-500">to</span>
              <div className="flex-1">
                <label htmlFor="evening-end" className="sr-only">
                  Evening commute end time
                </label>
                <input
                  type="time"
                  id="evening-end"
                  value={formData.commuteHours?.eveningEnd}
                  onChange={(e) =>
                    handleChange('commuteHours', {
                      ...commuteHours,
                      eveningEnd: e.target.value,
                    })
                  }
                  className="input"
                  aria-label="Evening commute end time"
                />
              </div>
            </div>
          </div>
        </div>
      )}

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
