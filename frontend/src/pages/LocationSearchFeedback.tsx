import type { SearchResult } from '../types';

interface LocationSearchFeedbackProps {
  error: string | null;
  isLoading: boolean;
  query: string;
  results: SearchResult[];
}

/** Announce search errors, loading progress, and result counts accessibly. */
export function LocationSearchFeedback({
  error,
  isLoading,
  query,
  results,
}: LocationSearchFeedbackProps) {
  return (
    <>
      {/* Error Message */}
      {error && (
        <div
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
          role="alert"
        >
          <p className="text-red-800">{error}</p>
        </div>
      )}
      <p
        id="location-search-status"
        className="sr-only"
        role="status"
        aria-live="polite"
      >
        {isLoading
          ? 'Searching locations'
          : error ||
            (query.trim().length >= 2 && results.length === 0
              ? 'No locations found. Try a nearby city.'
              : results.length > 0
                ? `${results.length} locations found`
                : '')}
      </p>
    </>
  );
}
