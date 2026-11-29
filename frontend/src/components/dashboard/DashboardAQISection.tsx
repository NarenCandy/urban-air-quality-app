import { Link } from 'react-router-dom';
import { AQIIndicatorDetailed } from '../common/AQIIndicator';
import type { AQIData, Location, Profile } from '../../types';
import { getAQICategory } from '../../types';

interface DashboardAQISectionProps {
  selectedLocation: Location | null;
  currentAQI: AQIData | null;
  isLoadingAQI: boolean;
  activeProfile: Profile | null;
  onRefresh: () => void;
  onDetectLocation: () => void;
}

/** Render the current AQI, profile warnings, and location actions. */
export function DashboardAQISection({
  selectedLocation,
  currentAQI,
  isLoadingAQI,
  activeProfile,
  onRefresh,
  onDetectLocation,
}: DashboardAQISectionProps) {
  const isSensitiveProfile =
    activeProfile?.subProfileType === 'child' ||
    activeProfile?.subProfileType === 'senior' ||
    activeProfile?.hasRespiratoryCondition === true;
  const aqiCategory = currentAQI ? getAQICategory(currentAQI.aqi) : null;

  return (
    <>
      {/* AQI Display */}
      {isLoadingAQI ? (
        <div className="card animate-pulse" role="status" aria-live="polite">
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

      {selectedLocation && !isLoadingAQI && !currentAQI && (
        <section className="card" role="status" aria-live="polite">
          <h2 className="text-xl font-semibold">AQI data is unavailable</h2>
          <p className="mt-2">
            We could not retrieve monitoring data for {selectedLocation.name}.
            Try a nearby city or check again later.
          </p>
          <Link to="/search" className="btn btn-primary inline-block mt-4">
            Choose another city
          </Link>
        </section>
      )}

      {currentAQI &&
        isSensitiveProfile &&
        aqiCategory !== null &&
        currentAQI.aqi > 100 && (
          <aside
            className="card border-l-4 border-amber-500"
            role="alert"
            aria-live="polite"
          >
            <h2 className="text-lg font-semibold">
              Sensitive-group health warning
            </h2>
            <p className="mt-2">
              {activeProfile?.name} may be more affected by this air quality.
              Limit prolonged outdoor exertion and follow the health advice
              shown with the AQI.
            </p>
          </aside>
        )}

      {/* Quick Actions */}
      {selectedLocation && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="btn btn-secondary"
            disabled={isLoadingAQI}
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>

          <button
            type="button"
            onClick={onDetectLocation}
            className="btn btn-secondary"
            disabled={isLoadingAQI}
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Use My Location
          </button>

          <Link to="/search" className="btn btn-secondary">
            <svg
              className="w-4 h-4 mr-2"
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
            Change Location
          </Link>
        </div>
      )}
    </>
  );
}
