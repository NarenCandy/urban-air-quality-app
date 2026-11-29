import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocationSearchHeader } from './LocationSearchHeader';
import { LocationSearchFeedback } from './LocationSearchFeedback';
import { searchLocations, getCurrentLocation } from '../services/aqiService';
import { useProfileStore } from '../store/profileStore';
import { Location, SearchResult } from '../types';
import { LocationSearchForm } from './LocationSearchForm';
import { LocationSearchActions } from './LocationSearchActions';

/** Search for nearby monitoring locations and select a result. */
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
      <LocationSearchHeader />

      <div className="space-y-4">
        <LocationSearchForm
          query={query}
          isLoading={isLoading}
          isDetecting={isDetecting}
          results={results}
          showSuggestions={showSuggestions}
          error={error}
          inputRef={inputRef}
          onQueryChange={setQuery}
          onClear={() => {
            setQuery('');
            setResults([]);
            setShowSuggestions(false);
            inputRef.current?.focus();
          }}
          onSubmit={handleSubmit}
          onSelect={handleLocationSelect}
        />

        <LocationSearchFeedback
          error={error}
          isLoading={isLoading}
          query={query}
          results={results}
        />

        <LocationSearchActions
          query={query}
          isLoading={isLoading}
          isDetecting={isDetecting}
          onDetectLocation={handleDetectLocation}
          onPopularCitySelect={setQuery}
        />
      </div>
    </div>
  );
}

export default LocationSearch;
