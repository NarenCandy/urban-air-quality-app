import { useState, useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchLocations, getCurrentLocation } from '../services/aqiService';
import { useProfileStore } from '../store/profileStore';
import { Location, SearchResult } from '../types';

export function LocationSearch() {
  const navigate = useNavigate();
  const { setSelectedLocation } = useProfileStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchTimeoutRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceMs = 300;

  // Debounced search
  useEffect(() => {
    const controller = new AbortController();
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (query.trim().length < 2) {
      setResults([]);
      setShowSuggestions(false);
      setIsLoading(false);
      return;
    }

    searchTimeoutRef.current = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const locationResults = await searchLocations(query, controller.signal);
        setResults(locationResults);
        setShowSuggestions(locationResults.length > 0);
      } catch {
        if (!controller.signal.aborted) {
          setError('Failed to search locations. Please try again.');
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, debounceMs);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      controller.abort();
    };
  }, [query]);

  const handleLocationSelect = useCallback(
    async (location: SearchResult) => {
      setShowSuggestions(false);
      setIsLoading(true);
      setError(null);

      try {
        // Get detailed location with coordinates
        const fullLocation: Location = {
          id: location.id,
          name: location.name,
          city: location.city || location.name,
          country: location.country || 'IN',
          coordinates: { lat: 0, lon: 0 }, // Will be filled by backend
        };

        // For now, just store the location and navigate back
        // In a real app, we'd fetch coordinates based on the station ID
        setSelectedLocation({
          ...fullLocation,
          name: location.name,
        });

        navigate('/');
      } catch {
        setError('Failed to select location. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [setSelectedLocation, navigate],
  );

  const handleDetectLocation = useCallback(async () => {
    setIsDetecting(true);
    setError(null);

    try {
      const location = await getCurrentLocation();
      if (location) {
        setSelectedLocation(location);
        navigate('/');
      } else {
        setError('Unable to detect your location. Please search manually.');
      }
    } catch {
      setError('Location detection failed. Please search manually.');
    } finally {
      setIsDetecting(false);
    }
  }, [setSelectedLocation, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0) {
      handleLocationSelect(results[0]);
    }
  };

  return (
    <div className="space-y-6">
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
        <h1 className="text-2xl font-bold text-gray-900">Search Location</h1>
        <p className="text-gray-500 mt-1">
          Find air quality data for your area
        </p>
      </header>

      <div className="space-y-4">
        {/* Search Form */}
        <form onSubmit={handleSubmit} className="relative">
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
              onChange={(e) => setQuery(e.target.value)}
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
                  setQuery('');
                  setResults([]);
                  setShowSuggestions(false);
                  inputRef.current?.focus();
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

          {/* Suggestions Dropdown */}
          {showSuggestions && (
            <div
              id="location-suggestions"
              className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto"
              role="listbox"
            >
              {results.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  onClick={() => handleLocationSelect(result)}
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
        </form>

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

        {/* Detect Location Button */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-gray-50 text-sm text-gray-500">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={isDetecting}
          className="w-full btn btn-secondary flex items-center justify-center gap-2"
        >
          {isDetecting ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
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
              Detecting your location...
            </>
          ) : (
            <>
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
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Use My Current Location
            </>
          )}
        </button>

        {/* Popular Cities */}
        {query.length === 0 && !isLoading && (
          <div className="mt-8">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
              Popular Indian Cities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                'Delhi',
                'Mumbai',
                'Bangalore',
                'Kolkata',
                'Chennai',
                'Hyderabad',
              ].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setQuery(city)}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-left hover:bg-gray-50 hover:border-gray-300 transition-colors"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Help Text */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Enter your city name, town, or nearby air
            quality monitoring station to get personalized recommendations for
            your area.
          </p>
        </div>
      </div>
    </div>
  );
}

export default LocationSearch;
