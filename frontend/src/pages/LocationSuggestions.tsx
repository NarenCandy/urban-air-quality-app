import type { SearchResult } from '../types';

interface LocationSuggestionsProps {
  results: SearchResult[];
  onSelect: (result: SearchResult) => void;
}

/** Render the listbox of matching locations. */
export function LocationSuggestions({
  results,
  onSelect,
}: LocationSuggestionsProps) {
  return (
    <>
      {results.length > 0 && (
        <div
          id="location-suggestions"
          className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto"
          role="listbox"
        >
          {results.map((result) => (
            <button
              key={result.id}
              type="button"
              onClick={() => onSelect(result)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center gap-3"
              role="option"
            >
              <svg
                className="w-5 h-5 text-gray-400 flex-shrink-0"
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
              <div>
                <p className="font-medium text-gray-900">{result.name}</p>
                <p className="text-sm text-gray-500">
                  {result.city &&
                    result.city !== result.name &&
                    `${result.city}, `}
                  {result.country}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
