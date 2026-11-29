import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ProfileForm,
  ProfileFormData,
} from '../components/profile/ProfileForm';
import { ProfileBadge } from '../components/profile/ProfileBadge';
import { useProfiles } from '../hooks/useProfiles';
import { ProfileManagementProfiles } from './ProfileManagementProfiles';
import { Profile } from '../types';

/** Manage household profiles and their personalization settings. */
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

            <ProfileManagementProfiles
              profiles={profiles}
              activeProfileId={activeProfileId}
              deleteConfirmId={deleteConfirmId}
              onSwitch={switchProfile}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onRequestDelete={setDeleteConfirmId}
              onCreate={handleCreate}
            />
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
