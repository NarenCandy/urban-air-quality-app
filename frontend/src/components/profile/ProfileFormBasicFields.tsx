import type { ProfileFormData } from './ProfileForm';
import type { SubProfileType } from '../../types';
import type { RefObject } from 'react';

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
interface ProfileFormBasicFieldsProps {
  formData: ProfileFormData;
  errors: Record<string, string>;
  nameInputRef: RefObject<HTMLInputElement>;
  onChange: <K extends keyof ProfileFormData>(
    field: K,
    value: ProfileFormData[K],
  ) => void;
}
/** Render profile type, name, and health-condition fields. */
export function ProfileFormBasicFields({
  formData,
  errors,
  onChange,
  nameInputRef,
}: ProfileFormBasicFieldsProps) {
  return (
    <>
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
              onClick={() => onChange('subProfileType', type.value)}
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
          onChange={(e) => onChange('name', e.target.value)}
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
              onChange('hasRespiratoryCondition', e.target.checked)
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
    </>
  );
}
