import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DashboardAQISection } from '../components/dashboard/DashboardAQISection';
import { DashboardRecommendations } from '../components/dashboard/DashboardRecommendations';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DashboardErrorNotice } from '../components/dashboard/DashboardErrorNotice';
import { DashboardQuickLinks } from '../components/dashboard/DashboardQuickLinks';
import { useAQI } from '../hooks/useAQI';
import { useProfiles } from '../hooks/useProfiles';
import { useRecommendations } from '../hooks/useRecommendations';
import { useProfileStore } from '../store/profileStore';

/** Compose the dashboard's AQI, recommendations, and navigation sections. */
export function Dashboard() {
  const [dismissedRecommendations, setDismissedRecommendations] = useState<
    Set<string>
  >(new Set());

  const {
    selectedLocation,
    currentAQI,
    isLoadingAQI,
    aqiError,
    fetchCurrentAQI,
    detectCurrentLocation,
    clearError: clearAQIError,
  } = useAQI();

  const {
    profiles,
    activeProfileId,
    createProfile,
    editProfile,
    removeProfile,
    switchProfile,
  } = useProfiles();

  const {
    recommendations,
    isLoadingRecommendations,
    recommendationsError,
    fetchRecommendations,
    clearError: clearRecError,
  } = useRecommendations();

  const { selectedLocation: storedLocation, getActiveProfile } =
    useProfileStore();
  const activeProfile = getActiveProfile();

  // Start independent AQI and recommendation requests together to avoid a request waterfall.
  useEffect(() => {
    const location = storedLocation || selectedLocation;
    if (!location) {
      return;
    }

    const requests: Promise<unknown>[] = [fetchCurrentAQI(location)];
    if (activeProfile && activeProfileId) {
      requests.push(
        fetchRecommendations(location, activeProfileId).catch(() => null),
      );
    }
    void Promise.all(requests);
  }, [
    activeProfile,
    activeProfileId,
    fetchCurrentAQI,
    fetchRecommendations,
    selectedLocation,
    storedLocation,
  ]);

  const handleRefresh = useCallback(() => {
    if (selectedLocation) {
      fetchCurrentAQI(selectedLocation);
    }
  }, [selectedLocation, fetchCurrentAQI]);

  const handleDismissRecommendation = (title: string) => {
    setDismissedRecommendations((prev) => new Set([...prev, title]));
  };

  const filteredRecommendations = useMemo(
    () =>
      recommendations?.recommendations.filter(
        (rec) => !dismissedRecommendations.has(rec.title),
      ),
    [dismissedRecommendations, recommendations],
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        selectedLocation={selectedLocation}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={switchProfile}
        onCreateProfile={() =>
          createProfile({
            name: '',
            subProfileType: 'general',
            hasRespiratoryCondition: false,
          })
        }
        onEditProfile={(id) => {
          const profile = profiles.find((item) => item.id === id);
          if (profile) editProfile(id, profile);
        }}
        onDeleteProfile={removeProfile}
      />

      <DashboardErrorNotice
        aqiError={aqiError}
        recommendationsError={recommendationsError}
        hasRecommendations={Boolean(recommendations)}
        onRefresh={handleRefresh}
        onDismiss={() => {
          clearAQIError();
          clearRecError();
        }}
      />

      {/* Main content */}
      <div className="space-y-6">
        {/* Location Search Link */}
        {!selectedLocation && (
          <div className="card text-center py-8">
            <p className="text-gray-500 mb-4">
              No location selected. Search for your city or a nearby city to
              view local air quality.
            </p>
            <Link
              to="/search"
              className="btn btn-primary inline-flex items-center gap-2"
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Search Location
            </Link>
          </div>
        )}

        <DashboardAQISection
          selectedLocation={selectedLocation}
          currentAQI={currentAQI}
          isLoadingAQI={isLoadingAQI}
          activeProfile={activeProfile}
          onRefresh={handleRefresh}
          onDetectLocation={detectCurrentLocation}
        />

        <DashboardRecommendations
          selectedLocation={selectedLocation}
          currentAQI={currentAQI}
          activeProfile={activeProfile}
          isLoadingRecommendations={isLoadingRecommendations}
          filteredRecommendations={filteredRecommendations}
          recommendations={recommendations}
          dismissedCount={dismissedRecommendations.size}
          onDismiss={handleDismissRecommendation}
        />

        <DashboardQuickLinks />
      </div>
    </div>
  );
}

export default Dashboard;
