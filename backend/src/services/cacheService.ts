import NodeCache from 'node-cache';
import type { AQIData, GeminiRecommendationResponse, Location } from '../types';
import { generateCacheKey } from '../utils/validation';
import { CACHE_TTL } from '../utils/constants';

/**
 * Cache service using node-cache for in-memory caching
 */
export class CacheService {
  private aqiCache: NodeCache;
  private locationCache: NodeCache;
  private recommendationCache: NodeCache;

  constructor() {
    this.aqiCache = new NodeCache({ stdTTL: CACHE_TTL.AQI });
    this.locationCache = new NodeCache({ stdTTL: CACHE_TTL.LOCATION_SEARCH });
    this.recommendationCache = new NodeCache({
      stdTTL: CACHE_TTL.RECOMMENDATIONS,
    });
  }

  // AQI Cache Methods

  getAQI(location: string): AQIData | undefined {
    const key = generateCacheKey('aqi', location);
    return this.aqiCache.get<AQIData>(key);
  }

  setAQI(location: string, data: AQIData): void {
    const key = generateCacheKey('aqi', location);
    this.aqiCache.set(key, data);
  }

  deleteAQI(location: string): void {
    const key = generateCacheKey('aqi', location);
    this.aqiCache.del(key);
  }

  // Location Search Cache Methods

  getLocationSearch(query: string): Location[] | undefined {
    const key = generateCacheKey('loc', query);
    return this.locationCache.get<Location[]>(key);
  }

  setLocationSearch(query: string, data: Location[]): void {
    const key = generateCacheKey('loc', query);
    this.locationCache.set(key, data);
  }

  // Recommendation Cache Methods

  getRecommendations(
    location: string,
    profileId: string
  ): GeminiRecommendationResponse | undefined {
    const key = generateCacheKey('rec', location, profileId);
    return this.recommendationCache.get<GeminiRecommendationResponse>(key);
  }

  setRecommendations(
    location: string,
    profileId: string,
    data: GeminiRecommendationResponse
  ): void {
    const key = generateCacheKey('rec', location, profileId);
    this.recommendationCache.set(key, data);
  }

  // Utility Methods

  clearAll(): void {
    this.aqiCache.flushAll();
    this.locationCache.flushAll();
    this.recommendationCache.flushAll();
  }

  getStats(): {
    aqi: ReturnType<NodeCache['getStats']>;
    location: ReturnType<NodeCache['getStats']>;
    recommendations: ReturnType<NodeCache['getStats']>;
  } {
    return {
      aqi: this.aqiCache.getStats(),
      location: this.locationCache.getStats(),
      recommendations: this.recommendationCache.getStats(),
    };
  }
}

// Singleton instance
/** Shared cache service for AQI, location, and recommendation responses. */
export const cacheService = new CacheService();