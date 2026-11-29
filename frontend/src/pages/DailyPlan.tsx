import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AQIIndicator } from '../components/common/AQIIndicator';
import { useAQI } from '../hooks/useAQI';
import { useProfileStore } from '../store/profileStore';
import { getAQICategory, AQI_CATEGORIES } from '../types';

export function DailyPlan() {
  const navigate = useNavigate();
  const { currentAQI, selectedLocation, isLoadingAQI } = useAQI();
  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile();

  const aqiCategory = useMemo(() => {
    if (!currentAQI) return null;
    return getAQICategory(currentAQI.aqi);
  }, [currentAQI]);

  const aqiInfo = aqiCategory ? AQI_CATEGORIES[aqiCategory] : null;

  // Generate hourly schedule based on AQI
  const schedule = useMemo(() => {
    if (!currentAQI) return [];

    const hours = [];
    const aqi = currentAQI.aqi;

    // Determine safe/unsafe windows based on typical pollution patterns
    // This would be more sophisticated with real hourly data
    const isHighPollution = aqi > 150;
    const isVeryHighPollution = aqi > 200;

    for (let hour = 5; hour <= 23; hour++) {
      let status: 'good' | 'caution' | 'avoid' = 'good';
      let activity = '';
      let recommendation = '';

      // Morning commute hours (6-9)
      if (hour >= 6 && hour <= 9) {
        if (isVeryHighPollution) {
          status = 'avoid';
          activity = 'Morning Commute';
          recommendation = 'Use N95 mask or avoid outdoor commute if possible';
        } else if (isHighPollution) {
          status = 'caution';
          activity = 'Morning Commute';
          recommendation = 'Use mask, prefer protected transport';
        } else {
          status = 'good';
          activity = 'Morning Commute';
          recommendation = 'Normal commute, but consider timing';
        }
      }
      // Mid-morning (9-12)
      else if (hour >= 9 && hour < 12) {
        if (isVeryHighPollution) {
          status = 'caution';
          activity = 'School/Work Hours';
          recommendation = 'Stay indoors, use air purifier if available';
        } else {
          status = 'good';
          activity = 'School/Work Hours';
          recommendation = 'Normal activities indoors';
        }
      }
      // Lunch hours (12-14)
      else if (hour >= 12 && hour < 14) {
        if (aqi > 100) {
          status = 'caution';
          activity = 'Lunch Break';
          recommendation = 'Indoor lunch recommended';
        } else {
          status = 'good';
          activity = 'Lunch Break';
          recommendation = 'Brief outdoor time OK';
        }
      }
      // Afternoon (14-17)
      else if (hour >= 14 && hour < 17) {
        status = isHighPollution ? 'caution' : 'good';
        activity = 'Afternoon';
        recommendation = isHighPollution
          ? 'Limit outdoor exposure'
          : 'Good time for outdoor activities';
      }
      // Evening commute (17-20)
      else if (hour >= 17 && hour < 20) {
        if (isVeryHighPollution) {
          status = 'avoid';
          activity = 'Evening Commute';
          recommendation = 'Delay commute or use N95 mask';
        } else if (isHighPollution) {
          status = 'caution';
          activity = 'Evening Commute';
          recommendation = 'Use mask, minimize outdoor time';
        } else {
          status = 'good';
          activity = 'Evening Commute';
          recommendation = 'Normal commute';
        }
      }
      // Evening (20-23)
      else {
        status = isVeryHighPollution ? 'caution' : 'good';
        activity = 'Evening';
        recommendation = isVeryHighPollution
          ? 'Keep windows closed'
          : 'Good time for ventilation';
      }

      hours.push({
        hour,
        timeLabel:
          hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`,
        status,
        activity,
        recommendation,
      });
    }

    return hours;
  }, [currentAQI]);

  const statusColors = {
    good: {
      bg: 'bg-green-100',
      border: 'border-green-500',
      text: 'text-green-800',
      dot: 'bg-green-500',
    },
    caution: {
      bg: 'bg-yellow-100',
      border: 'border-yellow-500',
      text: 'text-yellow-800',
      dot: 'bg-yellow-500',
    },
    avoid: {
      bg: 'bg-red-100',
      border: 'border-red-500',
      text: 'text-red-800',
      dot: 'bg-red-500',
    },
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
        <h1 className="text-2xl font-bold text-gray-900">Daily Plan</h1>
        <p className="text-gray-500 mt-1">
          {selectedLocation?.name || 'Select a location'} •{' '}
          {activeProfile
            ? `For ${activeProfile.name}`
            : 'Create a profile for personalized plan'}
        </p>
      </header>

      <div className="space-y-6">
        {/* AQI Summary Card */}
        {isLoadingAQI ? (
          <div className="card animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gray-200"></div>
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-24"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
          </div>
        ) : currentAQI ? (
          <div className="card">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <AQIIndicator aqi={currentAQI.aqi} size="large" />
              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold text-gray-900">
                  Current AQI: {currentAQI.aqi}
                </h2>
                {aqiInfo && (
                  <>
                    <p className={`font-medium ${aqiInfo.color}`}>
                      {aqiInfo.label}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {aqiInfo.healthMessage}
                    </p>
                  </>
                )}
                {activeProfile && (
                  <p className="text-sm text-blue-600 mt-2">
                    Optimized for {activeProfile.name} (
                    {activeProfile.subProfileType})
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-500 mb-4">
              Select a location to see your daily plan
            </p>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="btn btn-primary"
            >
              Search Location
            </button>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full bg-green-500"
              aria-hidden="true"
            ></span>
            <span className="text-gray-600">Safe for outdoor activity</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full bg-yellow-500"
              aria-hidden="true"
            ></span>
            <span className="text-gray-600">Caution advised</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full bg-red-500"
              aria-hidden="true"
            ></span>
            <span className="text-gray-600">Avoid outdoor exposure</span>
          </div>
        </div>

        {/* Timeline Schedule */}
        {schedule.length > 0 && (
          <div className="card overflow-hidden">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Today's Schedule
            </h2>

            <div
              className="space-y-2"
              role="list"
              aria-label="Hourly activity schedule"
            >
              {schedule.map((slot) => {
                const colors = statusColors[slot.status];

                return (
                  <div
                    key={slot.hour}
                    className={`flex items-center gap-4 p-3 rounded-lg ${colors.bg} border-l-4 ${colors.border}`}
                    role="listitem"
                  >
                    <div className="w-16 text-sm font-medium text-gray-600">
                      {slot.timeLabel}
                    </div>

                    <div className="flex-1">
                      <p className={`font-medium ${colors.text}`}>
                        {slot.activity}
                      </p>
                      <p className="text-sm text-gray-600">
                        {slot.recommendation}
                      </p>
                    </div>

                    <div
                      className={`w-3 h-3 rounded-full ${colors.dot}`}
                      aria-label={`Status: ${slot.status}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Profile-specific tips */}
        {activeProfile && currentAQI && (
          <div className="card bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">
              {activeProfile.name}'s Personalized Tips
            </h3>
            <ul className="space-y-2 text-sm text-blue-800">
              {activeProfile.subProfileType === 'child' && (
                <>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🏫</span>
                    <span>
                      Check school outdoor activity schedule - keep child
                      indoors when AQI &gt; 100
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">😷</span>
                    <span>
                      Use N95 mask for outdoor exposure when AQI &gt; 150
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🏠</span>
                    <span>Consider air purifier for child's bedroom</span>
                  </li>
                </>
              )}
              {activeProfile.subProfileType === 'senior' && (
                <>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">💊</span>
                    <span>
                      Take respiratory medications before outdoor exposure
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🏠</span>
                    <span>Keep windows closed and use air filtration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🩺</span>
                    <span>Consult doctor if breathing difficulties occur</span>
                  </li>
                </>
              )}
              {activeProfile.subProfileType === 'commuter' && (
                <>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">⏰</span>
                    <span>
                      Consider shifting commute to avoid peak pollution hours
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🚗</span>
                    <span>
                      Use vehicle cabin air filter and keep windows closed
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span aria-hidden="true">🎭</span>
                    <span>Wear mask during outdoor commute segments</span>
                  </li>
                </>
              )}
              {activeProfile.hasRespiratoryCondition && (
                <li className="flex items-start gap-2">
                  <span aria-hidden="true">⚠️</span>
                  <span>
                    Lower threshold for all outdoor activities - be more
                    cautious
                  </span>
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Ventilation recommendations */}
        {currentAQI && currentAQI.aqi < 100 && (
          <div className="card bg-green-50 border-green-200">
            <h3 className="font-semibold text-green-900 mb-3">
              🌬️ Good Time for Natural Ventilation
            </h3>
            <p className="text-sm text-green-800">
              With current air quality ({currentAQI.aqi} AQI), it's a good time
              to open windows for natural ventilation. Best during cooler hours
              of early morning or evening.
              <br />
              <strong>Recommended duration:</strong> 15-30 minutes of
              cross-ventilation.
            </p>
          </div>
        )}

        {currentAQI && currentAQI.aqi >= 100 && (
          <div className="card bg-yellow-50 border-yellow-200">
            <h3 className="font-semibold text-yellow-900 mb-3">
              🌬️ Ventilation Caution
            </h3>
            <p className="text-sm text-yellow-800">
              With current air quality ({currentAQI.aqi} AQI), limit natural
              ventilation. Consider using air purifiers instead of opening
              windows.
              <br />
              <strong>When AQI improves:</strong> Ventilate during 5-7 AM and
              after 7 PM.
            </p>
          </div>
        )}

        {/* Mask recommendations for high AQI */}
        {currentAQI && currentAQI.aqi > 150 && (
          <div className="card bg-red-50 border-red-200">
            <h3 className="font-semibold text-red-900 mb-3">
              😷 Mask Guidance for AQI {currentAQI.aqi}
            </h3>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-red-800">N95 / KN95</p>
                <p className="text-gray-600 mt-1">
                  Recommended for outdoor exposure
                </p>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-red-800">N99 / P100</p>
                <p className="text-gray-600 mt-1">For sensitive individuals</p>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-red-800">Surgical Mask</p>
                <p className="text-gray-600 mt-1">
                  Minimal protection, better than nothing
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DailyPlan;
