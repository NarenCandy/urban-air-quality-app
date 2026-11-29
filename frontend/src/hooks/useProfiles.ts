import { useCallback } from 'react';
import { useProfileStore } from '../store/profileStore';
import { Profile } from '../types';
import apiService from '../services/api';

/** Expose profile state and profile-management actions to components. */
export function useProfiles() {
  const {
    profiles,
    activeProfileId,
    addProfile,
    updateProfile,
    deleteProfile,
    setActiveProfile,
    getActiveProfile,
  } = useProfileStore();

  const activeProfile = getActiveProfile();

  const createProfile = useCallback(
    async (profileData: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        // Add to local store first (optimistic update)
        addProfile(profileData);

        // Sync with backend
        const response = await apiService.post<Profile>(
          '/profiles',
          profileData,
        );
        if (response.success && response.data) {
          // Update with server response (may have additional fields)
          updateProfile(profileData.name, { id: response.data.id });
        }
      } catch (error) {
        // Rollback on error
        const newProfile = profiles.find((p) => p.name === profileData.name);
        if (newProfile) {
          deleteProfile(newProfile.id);
        }
        throw error;
      }
    },
    [addProfile, updateProfile, deleteProfile, profiles],
  );

  const editProfile = useCallback(
    async (id: string, updates: Partial<Profile>) => {
      try {
        // Optimistic update
        updateProfile(id, updates);

        // Sync with backend
        const response = await apiService.put<Profile>(
          `/profiles/${id}`,
          updates,
        );
        if (!response.success) {
          // Rollback on error - would need to refetch original state
          console.error('Failed to sync profile with server');
        }
      } catch (error) {
        console.error('Failed to update profile:', error);
        throw error;
      }
    },
    [updateProfile],
  );

  const removeProfile = useCallback(
    async (id: string) => {
      const profile = profiles.find((p) => p.id === id);
      if (!profile) return;

      try {
        // Optimistic delete
        deleteProfile(id);

        // Sync with backend
        const response = await apiService.delete<{ success: boolean }>(
          `/profiles/${id}`,
        );
        if (!response.success) {
          // Rollback
          addProfile(profile);
        }
      } catch (error) {
        // Rollback
        addProfile(profile);
        throw error;
      }
    },
    [profiles, deleteProfile, addProfile],
  );

  const switchProfile = useCallback(
    (id: string) => {
      if (profiles.some((p) => p.id === id)) {
        setActiveProfile(id);
      }
    },
    [profiles, setActiveProfile],
  );

  const hasProfiles = profiles.length > 0;
  const profileCount = profiles.length;

  return {
    profiles,
    activeProfile,
    activeProfileId,
    hasProfiles,
    profileCount,
    createProfile,
    editProfile,
    removeProfile,
    switchProfile,
  };
}
