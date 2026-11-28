import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AQIIndicatorDetailed } from '../components/common/AQIIndicator';
import { ProfileSelector } from '../components/profile/ProfileSelector';
import { RecommendationCard } from '../components/recommendations/RecommendationCard';
import { useAQI } from '../hooks/useAQI';
import { useProfiles } from '../hooks/useProfiles';
import { useRecommendations } from '../hooks/useRecommendations';
import { useProfileStore } from '../store/profileStore';

export function Dashboard() {
  const [dismissedRecommendations, setDismissedRecommendations] = useState<Set<string>>(new Set());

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

  const { selectedLocation: storedLocation, getActiveProfile } = useProfileStore();

  // Load initial data
  useEffect(() => {
    const location = storedLocation || selectedLocation;
    if (location) {
      fetchCurrentAQI(location);
    }
  }, [storedLocation, selectedLocation, fetchCurrentAQI]);

  // Fetch recommendations when AQI and profile are available
  useEffect(() => {
    const activeProfile = getActiveProfile();
    if (currentAQI && activeProfile && activeProfileId) {
      const location = {
        id: currentAQI.station.id,
        name: currentAQI.station.name,
        city: currentAQI.city,
        country: 'IN',
        coordinates: currentAQI.station.coordinates,
      };
      fetchRecommendations(location, activeProfileId);
    }
  }, [currentAQI, activeProfileId, fetchRecommendations, getActiveProfile]);

  const handleRefresh = useCallback(() => {
    if (selectedLocation) {
      fetchCurrentAQI(selectedLocation);
    }
  }, [selectedLocation, fetchCurrentAQI]);

  const activeProfile = getActiveProfile();

  const handleDismissRecommendation = (title: string) => {
    setDismissedRecommendations((prev) => new Set([...prev, title]));
  };

  const filteredRecommendations = recommendations?.recommendations.filter(
    (rec) => !dismissedRecommendations.has(rec.title)
  );

  return (
    <div className="space-y-6">
      {/* Skip link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header with profile selector */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Air Quality Dashboard</h1>
          <p className="text-gray-500 mt-1">
            {selectedLocation?.name || 'Select a location to see air quality data'}
          </p>
        </div>
        <ProfileSelector
          profiles={profiles}
          activeProfileId={activeProfileId}
          onSelect={switchProfile}
          onCreate={() => {
            const defaultProfile = {
              name: '',
              subProfileType: 'general' as const,
              hasRespiratoryCondition: false,
            };
            createProfile(defaultProfile);
          }}
          onEdit={(id) => {
            const profile = profiles.find((p) => p.id === id);
            editProfile(id, profile!);
          }}
          onDelete={removeProfile}
        />
      </header>

      {/* Error display */}
      {(aqiError || (recommendations && recommendationsError)) && (
        <div
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-600 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="flex-1">
              <p className="font-medium text-red-800">Unable to load data</p>
              <p className="text-sm text-red-700 mt-1">{aqiError || recommendationsError}</p>
              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="px-3 py-1.5 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAQIError();
                    clearRecError();
                  }}
                  className="px-3 py-1.5 text-sm text-red-700 hover:text-red-800"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main id="main-content" className="space-y-6">
        {/* Location Search Link */}
        {!selectedLocation && (
          <div className="card text-center py-8">
            <p className="text-gray-500 mb-4">Start by selecting your location</p>
            <Link
              to="/search"
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search Location
            </Link>
          </div>
        )}

        {/* AQI Display */}
        {isLoadingAQI ? (
          <div className="card animate-pulse">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gray-200"></div>
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          </div>
        ) : currentAQI ? (
          <AQIIndicatorDetailed
            aqi={currentAQI.aqi}
            pollutants={currentAQI.pollutants}
            dominantPollutant={currentAQI.dominantPollutant}
            timestamp={currentAQI.timestamp}
            city={currentAQI.city}
            stationName={currentAQI.station.name}
          />
        ) : null}

        {/* Quick Actions */}
        {selectedLocation && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              className="btn btn-secondary"
              disabled={isLoadingAQI}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>

            <button
              type="button"
              onClick={detectCurrentLocation}
              className="btn btn-secondary"
              disabled={isLoadingAQI}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Use My Location
            </button>

            <Link to="/search" className="btn btn-secondary">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Change Location
            </Link>
          </div>
        )}

        {/* Recommendations */}
        {selectedLocation && currentAQI && (
          <section aria-labelledby="recommendations-heading">
            <div className="flex items-center justify-between mb-4">
              <h2 id="recommendations-heading" className="text-xl font-semibold text-gray-900">
                Personalized Recommendations
              </h2>
              {activeProfile && (
                <span className="text-sm text-gray-500">
                  For {activeProfile.name}
                </span>
              )}
            </div>

            {isLoadingRecommendations ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : filteredRecommendations && filteredRecommendations.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredRecommendations.map((rec, index) => (
                  <RecommendationCard
                    key={`${rec.title}-${index}`}
                    recommendation={rec}
                    onDismiss={() => handleDismissRecommendation(rec.title)}
                  />
                ))}
              </div>
            ) : (
              <div className="card text-center py-8">
                <p className="text-gray-500">
                  {dismissedRecommendations.size === recommendations?.recommendations.length
                    ? 'All recommendations dismissed'
                    : 'No recommendations available at this time'}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Quick Links */}
        <nav aria-label="Quick links" className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
          <Link
            to="/daily-plan"
            className="btn btn-secondary flex items-center gap-2"
          >
            <span aria-hidden="true">📅</span>
            Daily Plan
          </Link>
          <Link
            to="/profiles"
            className="btn btn-secondary flex items-center gap-2"
          >
            <span aria-hidden="true">👥</span>
            Manage Profiles
          </Link>
        </nav>
      </main>
    </div>
  );
}

export default Dashboard;