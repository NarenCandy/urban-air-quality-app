import { memo, useState } from 'react';
import { RecommendationCardProps } from '../../types';

const priorityStyles = {
  high: {
    border: 'border-l-red-500',
    badge: 'bg-red-100 text-red-800',
  },
  medium: {
    border: 'border-l-yellow-500',
    badge: 'bg-yellow-100 text-yellow-800',
  },
  low: {
    border: 'border-l-green-500',
    badge: 'bg-green-100 text-green-800',
  },
};

const categoryIcons: Record<string, string> = {
  outdoor: '🏃',
  indoor: '🏠',
  commute: '🚗',
  health: '🏥',
  general: '📋',
};

const categoryLabels: Record<string, string> = {
  outdoor: 'Outdoor',
  indoor: 'Indoor',
  commute: 'Commute',
  health: 'Health',
  general: 'General',
};

/** Display one personalized health recommendation and its actions. */
export const RecommendationCard = memo(function RecommendationCard({
  recommendation,
  onDismiss,
}: RecommendationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const styles = priorityStyles[recommendation.priority];
  const categoryIcon = categoryIcons[recommendation.category] || '📋';
  const categoryLabel = categoryLabels[recommendation.category] || 'General';

  return (
    <article
      className={`bg-white rounded-lg shadow-sm border-l-4 ${styles.border} p-4 transition-shadow hover:shadow-md`}
      role="article"
      aria-labelledby={`rec-title-${recommendation.title.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          {/* Category and Priority */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <span aria-hidden="true">{categoryIcon}</span>
              {categoryLabel}
            </span>
            <span
              className={`px-2 py-0.5 text-xs rounded-full font-medium ${styles.badge}`}
              aria-label={`Priority: ${recommendation.priority}`}
            >
              {recommendation.priority.charAt(0).toUpperCase() +
                recommendation.priority.slice(1)}
            </span>
          </div>

          {/* Title */}
          <h3
            id={`rec-title-${recommendation.title.replace(/\s+/g, '-').toLowerCase()}`}
            className="font-semibold text-gray-900 text-lg"
          >
            {recommendation.title}
          </h3>
        </div>

        {/* Dismiss button */}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Dismiss this recommendation"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Action */}
      <p className="mt-2 text-gray-700 leading-relaxed">
        {recommendation.action}
      </p>

      {/* Expandable justification */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="mt-3 text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
        aria-expanded={expanded}
        aria-controls={`justification-${recommendation.title.replace(/\s+/g, '-').toLowerCase()}`}
      >
        <span>Why this matters</span>
        <svg
          className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {expanded && (
        <div
          id={`justification-${recommendation.title.replace(/\s+/g, '-').toLowerCase()}`}
          className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-800"
          role="region"
          aria-label="Recommendation justification"
        >
          <p className="font-medium mb-1">Justification:</p>
          <p>{recommendation.justification}</p>

          {recommendation.healthImpact && (
            <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
              <p className="text-green-800 font-medium flex items-center gap-1">
                <span aria-hidden="true">💚</span>
                Health Impact
              </p>
              <p className="text-green-700 mt-1">
                {recommendation.healthImpact.exposureReduction}
              </p>
              <p className="text-green-600 text-xs mt-1">
                Equivalent to {recommendation.healthImpact.equivalentDays}
              </p>
            </div>
          )}

          {recommendation.aqiThreshold > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              Applies when AQI exceeds {recommendation.aqiThreshold}
            </p>
          )}
        </div>
      )}

      {/* Profile target indicator */}
      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs text-gray-400">For:</span>
        <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded capitalize">
          {recommendation.profileTarget}
        </span>
      </div>
    </article>
  );
});

export default RecommendationCard;
