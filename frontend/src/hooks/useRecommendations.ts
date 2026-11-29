import { useCallback } from 'react';
import { useProfileStore } from '../store/profileStore';
import apiService from '../services/api';
import { Location, GeminiRecommendationResponse } from '../types';

const RECOMMENDATIONS_CACHE_KEY = 'uaqa_recommendations_cache';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

function getCachedRecommendations(
  locationKey: string,
  profileId: string,
): GeminiRecommendationResponse | null {
  try {
    const cache = localStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
    if (!cache) return null;

    const cached: Record<
      string,
      CacheEntry<GeminiRecommendationResponse>
    > = JSON.parse(cache);
    const key = `${locationKey}:${profileId}`;
    const entry = cached[key];

    if (!entry) return null;

    // Check if cache is expired
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      delete cached[key];
      localStorage.setItem(RECOMMENDATIONS_CACHE_KEY, JSON.stringify(cached));
      return null;
    }

    return entry.data;
  } catch {
    return null;
  }
}

function setCachedRecommendations(
  locationKey: string,
  profileId: string,
  data: GeminiRecommendationResponse,
): void {
  try {
    const cache = localStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
    const cached: Record<
      string,
      CacheEntry<GeminiRecommendationResponse>
    > = cache ? JSON.parse(cache) : {};

    cached[`${locationKey}:${profileId}`] = {
      data,
      timestamp: Date.now(),
    };

    localStorage.setItem(RECOMMENDATIONS_CACHE_KEY, JSON.stringify(cached));
  } catch {
    // Ignore cache errors
  }
}

/** Fetch and manage recommendations for the current AQI and profile. */
export function useRecommendations() {
  const {
    recommendations,
    isLoadingRecommendations,
    recommendationsError,
    setRecommendations,
    setLoadingRecommendations,
    setRecommendationsError,
  } = useProfileStore();

  const fetchRecommendations = useCallback(
    async (location: Location | string, profileId: string) => {
      if (!profileId) {
        setRecommendationsError('Please select a profile first');
        return null;
      }

      const locationKey =
        typeof location === 'string'
          ? location
          : `${location.coordinates.lat},${location.coordinates.lon}`;

      setLoadingRecommendations(true);
      setRecommendationsError(null);

      // Try to get cached recommendations
      const cached = getCachedRecommendations(locationKey, profileId);
      if (cached) {
        setRecommendations(cached);
        setLoadingRecommendations(false);
        return cached;
      }

      try {
        const response = await apiService.get<GeminiRecommendationResponse>(
          '/recommendations',
          {
            location: typeof location === 'string' ? location : undefined,
            lat:
              typeof location === 'object'
                ? location.coordinates.lat
                : undefined,
            lon:
              typeof location === 'object'
                ? location.coordinates.lon
                : undefined,
            profileId,
          },
        );

        if (response.success && response.data) {
          setRecommendations(response.data);
          setCachedRecommendations(locationKey, profileId, response.data);
          return response.data;
        }

        const errorMessage =
          response.error?.message || 'Failed to fetch recommendations';
        setRecommendationsError(errorMessage);
        return null;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to fetch recommendations';
        setRecommendationsError(message);

        // Try to return stale cache as fallback
        const staleCache = getCachedRecommendations(locationKey, profileId);
        if (staleCache) {
          setRecommendations(staleCache);
          return staleCache;
        }

        throw error;
      } finally {
        setLoadingRecommendations(false);
      }
    },
    [setRecommendations, setLoadingRecommendations, setRecommendationsError],
  );

  const clearRecommendations = useCallback(() => {
    setRecommendations(null);
    setRecommendationsError(null);
  }, [setRecommendations, setRecommendationsError]);

  const clearError = useCallback(() => {
    setRecommendationsError(null);
  }, [setRecommendationsError]);

  return {
    recommendations,
    isLoadingRecommendations,
    recommendationsError,
    fetchRecommendations,
    clearRecommendations,
    clearError,
  };
}
