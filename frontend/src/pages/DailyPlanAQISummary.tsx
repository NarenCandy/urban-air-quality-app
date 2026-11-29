import { AQIIndicator } from '../components/common/AQIIndicator';
import type { AQIData, Profile } from '../types';
import { getAQICategory, AQI_CATEGORIES } from '../types';
interface DailyPlanAQISummaryProps {
  currentAQI: AQIData | null;
  activeProfile: Profile | null;
  isLoadingAQI: boolean;
  onSearch: () => void;
}
/** Display current AQI context or a prompt to choose a city. */
export function DailyPlanAQISummary({
  currentAQI,
  activeProfile,
  isLoadingAQI,
  onSearch,
}: DailyPlanAQISummaryProps) {
  const category = currentAQI ? getAQICategory(currentAQI.aqi) : null;
  const aqiInfo = category ? AQI_CATEGORIES[category] : null;
  return (
    <>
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
          <button type="button" onClick={onSearch} className="btn btn-primary">
            Search Location
          </button>
        </div>
      )}
    </>
  );
}
