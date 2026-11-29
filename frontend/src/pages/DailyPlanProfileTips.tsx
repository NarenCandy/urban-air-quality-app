import type { AQIData, Profile } from '../types';
interface DailyPlanProfileTipsProps {
  activeProfile: Profile | null;
  currentAQI: AQIData | null;
}
/** Display profile-specific actions for reducing pollution exposure. */
export function DailyPlanProfileTips({
  activeProfile,
  currentAQI,
}: DailyPlanProfileTipsProps) {
  return (
    <>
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
                    Check school outdoor activity schedule - keep child indoors
                    when AQI &gt; 100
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
                  Lower threshold for all outdoor activities - be more cautious
                </span>
              </li>
            )}
          </ul>
        </div>
      )}
    </>
  );
}
