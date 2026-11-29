import { useMemo } from 'react';
import { DailyPlanHeader } from './DailyPlanHeader';
import { DailyPlanAQISummary } from './DailyPlanAQISummary';
import { DailyPlanLegend } from './DailyPlanLegend';
import { DailyPlanSchedule } from './DailyPlanSchedule';
import { DailyPlanProfileTips } from './DailyPlanProfileTips';
import { DailyPlanAdvice } from './DailyPlanAdvice';
import { useNavigate } from 'react-router-dom';
import { useAQI } from '../hooks/useAQI';
import { useProfileStore } from '../store/profileStore';

/** Build and render an hourly activity plan for the selected location. */
export function DailyPlan() {
  const navigate = useNavigate();
  const { currentAQI, selectedLocation, isLoadingAQI } = useAQI();
  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile();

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

  return (
    <div className="space-y-6">
      <DailyPlanHeader
        selectedLocation={selectedLocation}
        activeProfile={activeProfile}
      />

      <div className="space-y-6">
        <DailyPlanAQISummary
          currentAQI={currentAQI}
          activeProfile={activeProfile}
          isLoadingAQI={isLoadingAQI}
          onSearch={() => navigate('/search')}
        />

        <DailyPlanLegend />

        <DailyPlanSchedule schedule={schedule} />

        <DailyPlanProfileTips
          activeProfile={activeProfile}
          currentAQI={currentAQI}
        />

        <DailyPlanAdvice currentAQI={currentAQI} />
      </div>
    </div>
  );
}

export default DailyPlan;
