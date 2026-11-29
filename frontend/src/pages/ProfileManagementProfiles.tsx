import { ProfileBadge } from '../components/profile/ProfileBadge';
import type { Profile } from '../types';

interface ProfileManagementProfilesProps {
  profiles: Profile[];
  activeProfileId: string | null;
  deleteConfirmId: string | null;
  onSwitch: (id: string) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (id: string) => void;
  onRequestDelete: (id: string) => void;
  onCreate: () => void;
}

/** Render the household profile list and its empty state. */
export function ProfileManagementProfiles({
  profiles,
  activeProfileId,
  deleteConfirmId,
  onSwitch,
  onEdit,
  onDelete,
  onRequestDelete,
  onCreate,
}: ProfileManagementProfilesProps) {
  return (
    <>
      {/* Profiles List */}
      {profiles.length > 0 ? (
        <div className="space-y-3" role="list" aria-label="Household profiles">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className={`card flex items-center justify-between ${
                profile.id === activeProfileId ? 'ring-2 ring-blue-500' : ''
              }`}
              role="listitem"
            >
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSwitch(profile.id)}
                  className="text-left"
                  aria-label={`Switch to ${profile.name}'s profile`}
                >
                  <ProfileBadge
                    profile={profile}
                    isActive={profile.id === activeProfileId}
                  />
                </button>

                <div className="hidden sm:block text-sm text-gray-500">
                  {profile.subProfileType === 'child' &&
                    '👶 Special care for young children'}
                  {profile.subProfileType === 'senior' &&
                    '👴 Elderly care requirements'}
                  {profile.subProfileType === 'commuter' &&
                    '🚗 Commute optimization'}
                  {profile.subProfileType === 'general' &&
                    '👤 Standard adult profile'}
                  {profile.hasRespiratoryCondition && (
                    <span className="ml-2 text-red-600 font-medium">
                      ⚠️ Respiratory condition
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(profile)}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                  aria-label={`Edit ${profile.name}`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>

                {deleteConfirmId === profile.id ? (
                  <button
                    type="button"
                    onClick={() => onDelete(profile.id)}
                    className="px-3 py-1.5 rounded bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                  >
                    Confirm Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(profile.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600"
                    aria-label={`Delete ${profile.name}`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4" role="img" aria-label="Family">
            👨‍👩‍👧‍👦
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No profiles yet
          </h3>
          <p className="text-gray-500 mb-6">
            Create a profile for each household member to get personalized air
            quality recommendations.
          </p>
          <button type="button" onClick={onCreate} className="btn btn-primary">
            Create Your First Profile
          </button>
        </div>
      )}
    </>
  );
}
