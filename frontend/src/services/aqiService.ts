import apiService from './api';
import { AQIData, Location, SearchResult } from '../types';

const AQI_CACHE_KEY = 'uaqa_aqi_cache';
const LOCATIONS_CACHE_KEY = 'uaqa_locations_cache';
const CACHE_TTL = 5 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

function getCachedData<T>(key: string, location?: string): T | null {
  try {
    const cache = localStorage.getItem(key);
    if (!cache) return null;

    const cached: Record<string, CacheEntry<T>> = JSON.parse(cache);
    const entry = cached[location || 'default'];

    if (!entry) return null;

    // Check if cache is expired
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      delete cached[location || 'default'];
      localStorage.setItem(key, JSON.stringify(cached));
      return null;
    }

    return entry.data;
  } catch {
    return null;
  }
}

function setCachedData<T>(key: string, data: T, location?: string): void {
  try {
    const cache = localStorage.getItem(key);
    const cached: Record<string, CacheEntry<T>> = cache
      ? JSON.parse(cache)
      : {};

    cached[location || 'default'] = {
      data,
      timestamp: Date.now(),
    };

    localStorage.setItem(key, JSON.stringify(cached));
  } catch {
    // Ignore cache errors
  }
}

/** Fetch and cache AQI data for a city or coordinate-based location. */
export async function fetchAQI(location: string | Location): Promise<AQIData> {
  let locationKey = '';
  let endpoint = '/aqi';
  const queryParams: Record<string, unknown> = {};

  if (typeof location === 'string') {
    locationKey = location.trim();
    endpoint = `/aqi/${encodeURIComponent(locationKey)}`;
  } else {
    const lat = location.coordinates.lat;
    const lon = location.coordinates.lon;
    const name = location.city || location.name;

    if (lat !== 0 || lon !== 0) {
      locationKey = `${lat},${lon}`;
      queryParams.lat = lat;
      queryParams.lon = lon;
      if (name) {
        queryParams.location = name;
      }
    } else if (name) {
      locationKey = name;
      endpoint = `/aqi/${encodeURIComponent(locationKey)}`;
    } else {
      throw new Error('Please select a valid location');
    }
  }

  // Try to get cached data first
  const cached = getCachedData<AQIData>(AQI_CACHE_KEY, locationKey);
  if (cached) {
    return cached;
  }

  // Fetch from API
  try {
    const response = await apiService.get<AQIData>(endpoint, queryParams);

    if (response.success && response.data) {
      setCachedData(AQI_CACHE_KEY, response.data, locationKey);
      return response.data;
    }

    throw new Error(response.error?.message || 'Failed to fetch AQI data');
  } catch (error) {
    // Try to get stale cache as fallback
    const staleCache = getCachedData<AQIData>(AQI_CACHE_KEY, locationKey);
    if (staleCache) {
      return staleCache;
    }
    throw error;
  }
}

/** Find matching locations for the supplied search text. */
export async function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  if (!query.trim()) return [];

  const queryKey = query.toLowerCase().trim();
  const cached = getCachedData<SearchResult[]>(LOCATIONS_CACHE_KEY, queryKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await apiService.get<SearchResult[]>(
      '/locations/search',
      {
        q: query,
      },
      signal,
    );

    if (response.success && response.data) {
      setCachedData(LOCATIONS_CACHE_KEY, response.data, queryKey);
      return response.data;
    }

    return [];
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    throw error;
  }
}

/** Resolve the browser's current coordinates to a supported location. */
export async function getCurrentLocation(): Promise<Location | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          id: 'current',
          name: 'Current Location',
          city: 'Current Location',
          country: 'IN',
          coordinates: {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          },
        });
      },
      () => {
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      },
    );
  });
}

/** Remove cached AQI responses from the frontend service. */
export function clearAQICache(): void {
  localStorage.removeItem(AQI_CACHE_KEY);
}

/** Remove cached location-search results from the frontend service. */
export function clearLocationsCache(): void {
  localStorage.removeItem(LOCATIONS_CACHE_KEY);
}
