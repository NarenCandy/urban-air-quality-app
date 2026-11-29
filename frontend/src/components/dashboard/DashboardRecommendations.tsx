import { RecommendationCard } from '../recommendations/RecommendationCard';
import type {
  GeminiRecommendationResponse,
  Profile,
  Recommendation,
} from '../../types';

interface DashboardRecommendationsProps {
  selectedLocation: unknown | null;
  currentAQI: unknown | null;
  activeProfile: Profile | null;
  isLoadingRecommendations: boolean;
  filteredRecommendations: Recommendation[] | undefined;
  recommendations: GeminiRecommendationResponse | null;
  dismissedCount: number;
  onDismiss: (title: string) => void;
}

/** Render loading, available, and empty personalized recommendation states. */
export function DashboardRecommendations({
  selectedLocation,
  currentAQI,
  activeProfile,
  isLoadingRecommendations,
  filteredRecommendations,
  recommendations,
  dismissedCount,
  onDismiss,
}: DashboardRecommendationsProps) {
  return (
    <>
      {/* Recommendations */}
      {selectedLocation && currentAQI && (
        <section aria-labelledby="recommendations-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="recommendations-heading"
              className="text-xl font-semibold text-gray-900"
            >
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
                  onDismiss={() => onDismiss(rec.title)}
                />
              ))}
            </div>
          ) : (
            <div className="card text-center py-8">
              <p className="text-gray-500">
                {dismissedCount === recommendations?.recommendations.length
                  ? 'All recommendations dismissed'
                  : 'No recommendations available at this time'}
              </p>
            </div>
          )}
        </section>
      )}
    </>
  );
}
