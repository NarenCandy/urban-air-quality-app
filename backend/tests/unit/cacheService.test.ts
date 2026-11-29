import { CacheService } from '../../src/services/cacheService';
import type {
  AQIData,
  GeminiRecommendationResponse,
  Location,
} from '../../src/types';

describe('in-memory cache service', () => {
  it('uses isolated cache namespaces and exposes cache lifecycle methods', () => {
    const cache = new CacheService();
    const aqi: AQIData = {
      aqi: 42,
      city: 'Chennai',
      station: {
        name: 'Chennai',
        id: 'station-1',
        coordinates: { lat: 13.08, lon: 80.27 },
      },
      dominantPollutant: 'pm25',
      pollutants: { pm25: 42, pm10: 12, o3: 10, no2: 8, so2: 2, co: 1 },
      timestamp: new Date().toISOString(),
      iaqi: {},
    };
    const location: Location = {
      id: 'chennai',
      name: 'Chennai, Tamil Nadu',
      city: 'Chennai',
      country: 'IN',
      coordinates: { lat: 13.08, lon: 80.27 },
    };
    const recommendations: GeminiRecommendationResponse = {
      recommendations: [],
      dominantPollutant: 'pm25',
      overallRiskLevel: 'low',
      summary: 'Air quality is good.',
    };

    expect(cache.getAQI('Chennai')).toBeUndefined();
    cache.setAQI('Chennai', aqi);
    cache.deleteAQI('Chennai');
    expect(cache.getLocationSearch('Chennai')).toBeUndefined();
    cache.setLocationSearch('Chennai', [location]);
    expect(cache.getRecommendations('Chennai', 'profile-1')).toBeUndefined();
    cache.setRecommendations('Chennai', 'profile-1', recommendations);
    cache.clearAll();
    expect(cache.getStats()).toEqual({
      aqi: undefined,
      location: undefined,
      recommendations: undefined,
    });
  });
});
