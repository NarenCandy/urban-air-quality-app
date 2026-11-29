interface LocationSearchActionsProps {
  query: string;
  isLoading: boolean;
  isDetecting: boolean;
  onDetectLocation: () => void;
  onPopularCitySelect: (city: string) => void;
}

/** Render device-location, popular-city, and search-help actions. */
export function LocationSearchActions({
  query,
  isLoading,
  isDetecting,
  onDetectLocation,
  onPopularCitySelect,
}: LocationSearchActionsProps) {
  return (
    <>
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
        onClick={onDetectLocation}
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
                onClick={() => onPopularCitySelect(city)}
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
    </>
  );
}
