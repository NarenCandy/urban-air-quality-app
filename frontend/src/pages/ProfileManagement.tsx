import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ProfileForm,
  ProfileFormData,
} from '../components/profile/ProfileForm';
import { ProfileBadge } from '../components/profile/ProfileBadge';
import { useProfiles } from '../hooks/useProfiles';
import { Profile } from '../types';

export function ProfileManagement() {
  const navigate = useNavigate();
  const {
    profiles,
    activeProfile,
    activeProfileId,
    createProfile,
    editProfile,
    removeProfile,
    switchProfile,
  } = useProfiles();

  const [isCreating, setIsCreating] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleCreate = () => {
    setIsCreating(true);
    setEditingProfile(null);
  };

  const handleEdit = (profile: Profile) => {
    setEditingProfile(profile);
    setIsCreating(false);
  };

  const handleSubmit = async (data: ProfileFormData) => {
    if (editingProfile) {
      await editProfile(editingProfile.id, data);
      setEditingProfile(null);
    } else {
      const profileData =
        data.subProfileType === 'commuter'
          ? {
              name: data.name,
              subProfileType: 'commuter' as const,
              hasRespiratoryCondition: data.hasRespiratoryCondition,
              commuteMode: data.commuteMode ?? 'public_transport',
              commuteHours: data.commuteHours ?? {
                morningStart: '08:00',
                morningEnd: '09:00',
                eveningStart: '17:00',
                eveningEnd: '18:00',
              },
            }
          : {
              name: data.name,
              subProfileType: data.subProfileType as
                'child' | 'senior' | 'general',
              hasRespiratoryCondition: data.hasRespiratoryCondition,
            };
      await createProfile(profileData);
      setIsCreating(false);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingProfile(null);
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirmId === id) {
      await removeProfile(id);
      setDeleteConfirmId(null);
      // If deleted active profile, navigate to dashboard
      if (activeProfileId === id) {
        navigate('/');
      }
    } else {
      setDeleteConfirmId(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Skip link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header>
        <Link
          to="/"
          className="text-blue-600 hover:text-blue-800 flex items-center gap-2 mb-4"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Manage Profiles</h1>
        <p className="text-gray-500 mt-1">
          Create and manage household member profiles for personalized
          recommendations
        </p>
      </header>

      <div className="space-y-6">
        {/* Active Profile Indicator */}
        {activeProfile && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-600 font-medium mb-2">
              Currently Active Profile
            </p>
            <ProfileBadge profile={activeProfile} isActive={true} />
          </div>
        )}

        {/* Form or List */}
        {isCreating || editingProfile ? (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingProfile ? 'Edit Profile' : 'Create New Profile'}
              </h2>
              <button
                type="button"
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Cancel"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <ProfileForm
              profile={editingProfile}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>
        ) : (
          <>
            {/* Add Profile Button */}
            <button
              type="button"
              onClick={handleCreate}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add New Profile
            </button>

            {/* Profiles List */}
            {profiles.length > 0 ? (
              <div
                className="space-y-3"
                role="list"
                aria-label="Household profiles"
              >
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className={`card flex items-center justify-between ${
                      profile.id === activeProfileId
                        ? 'ring-2 ring-blue-500'
                        : ''
                    }`}
                    role="listitem"
                  >
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => switchProfile(profile.id)}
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
                        onClick={() => handleEdit(profile)}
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
                          onClick={() => handleDelete(profile.id)}
                          className="px-3 py-1.5 rounded bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(profile.id)}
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
                  Create a profile for each household member to get personalized
                  air quality recommendations.
                </p>
                <button
                  type="button"
                  onClick={handleCreate}
                  className="btn btn-primary"
                >
                  Create Your First Profile
                </button>
              </div>
            )}
          </>
        )}

        {/* Info Card */}
        <div className="card bg-gray-50">
          <h3 className="font-medium text-gray-900 mb-2">
            Why create profiles?
          </h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start gap-2">
              <span aria-hidden="true">👶</span>
              <span>
                <strong>Children</strong> need different recommendations for
                outdoor activities and school
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true">👴</span>
              <span>
                <strong>Seniors</strong> may need medication reminders and
                indoor safety guidance
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true">🚗</span>
              <span>
                <strong>Commuters</strong> get route and timing optimization
                suggestions
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden="true">🏥</span>
              <span>
                <strong>Respiratory conditions</strong> trigger more cautious
                recommendations
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ProfileManagement;
