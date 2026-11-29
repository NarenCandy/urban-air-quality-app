import type { RefObject } from 'react';
import type { SearchResult } from '../types';
import { LocationSuggestions } from './LocationSuggestions';

interface LocationSearchFormProps {
  query: string;
  isLoading: boolean;
  isDetecting: boolean;
  results: SearchResult[];
  showSuggestions: boolean;
  error: string | null;
  inputRef: RefObject<HTMLInputElement>;
  onQueryChange: (query: string) => void;
  onClear: () => void;
  onSubmit: (event: React.FormEvent) => void;
  onSelect: (result: SearchResult) => void;
}

/** Render the accessible location search form and result suggestions. */
export function LocationSearchForm({
  query,
  isLoading,
  isDetecting,
  results,
  showSuggestions,
  error,
  inputRef,
  onQueryChange,
  onClear,
  onSubmit,
  onSelect,
}: LocationSearchFormProps) {
  return (
    <form onSubmit={onSubmit} className="relative">
      <label htmlFor="location-search" className="sr-only">
        Search for a location
      </label>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {isLoading ? (
            <svg
              className="animate-spin h-5 w-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ) : (
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          id="location-search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search for a city, town, or station..."
          className="input pl-10 pr-4 py-3 text-lg"
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls="location-suggestions"
          aria-expanded={showSuggestions}
          aria-invalid={Boolean(error)}
          aria-describedby="location-search-status"
          disabled={isDetecting}
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              onClear();
            }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            aria-label="Clear search"
          >
            <svg
              className="h-5 w-5 text-gray-400 hover:text-gray-600"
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

      <LocationSuggestions results={results} onSelect={onSelect} />
    </form>
  );
}
