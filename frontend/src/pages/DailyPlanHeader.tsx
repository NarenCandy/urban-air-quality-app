import { Link } from 'react-router-dom';
import type { Location, Profile } from '../types';
interface DailyPlanHeaderProps {
  selectedLocation: Location | null;
  activeProfile: Profile | null;
}
/** Render the daily plan heading and context. */
export function DailyPlanHeader({
  selectedLocation,
  activeProfile,
}: DailyPlanHeaderProps) {
  return (
    <>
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
    </>
  );
}
