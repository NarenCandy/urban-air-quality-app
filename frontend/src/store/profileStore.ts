import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  Profile,
  Location,
  AQIData,
  GeminiRecommendationResponse,
} from '../types';

interface ProfileState {
  // Profile state
  profiles: Profile[];
  activeProfileId: string | null;

  // AQI state
  currentAQI: AQIData | null;
  selectedLocation: Location | null;
  isLoadingAQI: boolean;
  aqiError: string | null;

  // Recommendations state
  recommendations: GeminiRecommendationResponse | null;
  isLoadingRecommendations: boolean;
  recommendationsError: string | null;

  // Actions - Profiles
  addProfile: (
    profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>,
  ) => void;
  updateProfile: (id: string, updates: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;

  // Actions - AQI
  setCurrentAQI: (aqi: AQIData | null) => void;
  setSelectedLocation: (location: Location | null) => void;
  setLoadingAQI: (loading: boolean) => void;
  setAQIErrror: (error: string | null) => void;

  // Actions - Recommendations
  setRecommendations: (
    recommendations: GeminiRecommendationResponse | null,
  ) => void;
  setLoadingRecommendations: (loading: boolean) => void;
  setRecommendationsError: (error: string | null) => void;

  // Getters
  getActiveProfile: () => Profile | null;
  getActiveProfileId: () => string | null;
}

/** Provide persisted profile state and its update actions. */
export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      // Initial state
      profiles: [],
      activeProfileId: null,
      currentAQI: null,
      selectedLocation: null,
      isLoadingAQI: false,
      aqiError: null,
      recommendations: null,
      isLoadingRecommendations: false,
      recommendationsError: null,

      // Profile actions
      addProfile: (profileData) => {
        const now = new Date().toISOString();
        const newProfile: Profile = {
          ...profileData,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
        } as Profile;

        set((state) => ({
          profiles: [...state.profiles, newProfile],
          activeProfileId:
            state.activeProfileId === null
              ? newProfile.id
              : state.activeProfileId,
        }));
      },

      updateProfile: (id, updates) => {
        set((state) => ({
          profiles: state.profiles.map((profile) =>
            profile.id === id
              ? { ...profile, ...updates, updatedAt: new Date().toISOString() }
              : profile,
          ),
        }));
      },

      deleteProfile: (id) => {
        set((state) => ({
          profiles: state.profiles.filter((profile) => profile.id !== id),
          activeProfileId:
            state.activeProfileId === id
              ? state.profiles.length > 1
                ? state.profiles.find((p) => p.id !== id)?.id || null
                : null
              : state.activeProfileId,
        }));
      },

      setActiveProfile: (id) => {
        set({ activeProfileId: id });
      },

      // AQI actions
      setCurrentAQI: (aqi) => set({ currentAQI: aqi }),
      setSelectedLocation: (location) => set({ selectedLocation: location }),
      setLoadingAQI: (loading) => set({ isLoadingAQI: loading }),
      setAQIErrror: (error) => set({ aqiError: error }),

      // Recommendation actions
      setRecommendations: (recommendations) => set({ recommendations }),
      setLoadingRecommendations: (loading) =>
        set({ isLoadingRecommendations: loading }),
      setRecommendationsError: (error) => set({ recommendationsError: error }),

      // Getters
      getActiveProfile: () => {
        const state = get();
        if (!state.activeProfileId) return null;
        return (
          state.profiles.find((p) => p.id === state.activeProfileId) || null
        );
      },

      getActiveProfileId: () => get().activeProfileId,
    }),
    {
      name: 'uaqa-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profiles: state.profiles,
        activeProfileId: state.activeProfileId,
        selectedLocation: state.selectedLocation,
      }),
    },
  ),
);
