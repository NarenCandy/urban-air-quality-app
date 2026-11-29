import type { AQIData } from '../types';
interface DailyPlanAdviceProps {
  currentAQI: AQIData | null;
}
/** Render ventilation and mask advice for the current AQI band. */
export function DailyPlanAdvice({ currentAQI }: DailyPlanAdviceProps) {
  return (
    <>
      {/* Ventilation recommendations */}
      {currentAQI && currentAQI.aqi < 100 && (
        <div className="card bg-green-50 border-green-200">
          <h3 className="font-semibold text-green-900 mb-3">
            🌬️ Good Time for Natural Ventilation
          </h3>
          <p className="text-sm text-green-800">
            With current air quality ({currentAQI.aqi} AQI), it's a good time to
            open windows for natural ventilation. Best during cooler hours of
            early morning or evening.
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
    </>
  );
}
