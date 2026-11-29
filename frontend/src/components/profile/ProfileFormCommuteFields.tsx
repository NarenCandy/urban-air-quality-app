import type { CommuteHours, CommuteMode } from '../../types';
import type { ProfileFormData } from './ProfileForm';

const commuteModes: { value: CommuteMode; label: string; icon: string }[] = [
  { value: 'walking', label: 'Walking', icon: '🚶' },
  { value: 'cycling', label: 'Cycling', icon: '🚴' },
  { value: 'two-wheeler', label: 'Two-wheeler', icon: '🛵' },
  { value: 'four-wheeler', label: 'Four-wheeler', icon: '🚗' },
  { value: 'public_transport', label: 'Public Transport', icon: '🚌' },
];
interface ProfileFormCommuteFieldsProps {
  formData: ProfileFormData;
  errors: Record<string, string>;
  commuteHours: CommuteHours;
  onChange: <K extends keyof ProfileFormData>(
    field: K,
    value: ProfileFormData[K],
  ) => void;
}
/** Render commute settings when the selected profile is a commuter. */
export function ProfileFormCommuteFields({
  formData,
  errors,
  commuteHours,
  onChange,
}: ProfileFormCommuteFieldsProps) {
  return (
    <>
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
                onChange('commuteMode', e.target.value as CommuteMode)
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
                    onChange('commuteHours', {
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
                    onChange('commuteHours', {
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
                    onChange('commuteHours', {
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
                    onChange('commuteHours', {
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
    </>
  );
}
