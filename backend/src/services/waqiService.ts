import type { AQIData, WAQIRawResponse } from '../types';

// ---------------------------------------------------------------------------
// Runtime type guards – validate the shapes coming back from the WAQI API
// before we let TypeScript treat them as typed objects.
// ---------------------------------------------------------------------------

/** Minimal guard for the /feed/ endpoint response */
function isWAQIRawResponse(value: unknown): value is WAQIRawResponse {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return typeof obj['status'] === 'string';
}

interface WAQISearchData {
  uid: number | string;
  [key: string]: unknown;
}

interface WAQISearchResponse {
  status: string;
  data: WAQISearchData[];
}

/** Minimal guard for the /search/ endpoint response */
function isWAQISearchResponse(value: unknown): value is WAQISearchResponse {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  if (typeof obj['status'] !== 'string') return false;
  if (!Array.isArray(obj['data'])) return false;
  return true;
}

// ---------------------------------------------------------------------------

/**
 * WAQI Service for fetching air quality data from the World Air Quality Index API
 */
export class WAQIService {
  private apiKey: string;
  private baseUrl: string;
  private timeoutMs: number;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    // Base URL without the /feed suffix; individual endpoints will be appended.
    this.baseUrl = 'https://api.waqi.info';
    this.timeoutMs = 10000; // 10 seconds
  }

  /**
   * Fetch AQI data for a location
   * @param location - City name (string) or coordinates object
   */
  async getAQI(location: string | { lat: number; lon: number }): Promise<AQIData | null> {
    try {
      let feedUrl: string;

      if (typeof location === 'string') {
        // 1️⃣ Resolve the city name to a WAQI station UID via the /search endpoint
        const uid = await this.searchUid(location);
        if (!uid) {
          console.error(`WAQI search yielded no result for "${location}"`);
          return null;
        }
        feedUrl = `${this.baseUrl}/feed/@${uid}/?token=${this.apiKey}`;
      } else {
        // 2️⃣ Direct geolocation feed – WAQI expects the format geo:lat;lon
        feedUrl = `${this.baseUrl}/feed/geo:${location.lat};${location.lon}/?token=${this.apiKey}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      const response = await fetch(feedUrl, { signal: controller.signal });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error(`WAQI API error: ${response.status} ${response.statusText}`);
        return null;
      }

      const raw: unknown = await response.json();

      if (!isWAQIRawResponse(raw)) {
        console.error('WAQI feed returned unexpected response shape');
        return null;
      }

      const data: WAQIRawResponse = raw;

      if (data.status !== 'ok' || !data.data) {
        console.error('WAQI API returned error status:', data.status, data.data);
        return null;
      }

      return this.transformResponse(data.data);
    } catch (error) {
      console.error('WAQI Service error:', error);
      return null;
    }
  }

  /**
   * Search WAQI for a city name and return the UID of the first matching station
   */
  private async searchUid(city: string): Promise<string | null> {
    try {
      const encoded = encodeURIComponent(city.trim());
      const url = `${this.baseUrl}/search/?keyword=${encoded}&token=${this.apiKey}`;
      const response = await fetch(url);
      if (!response.ok) {
        console.error('WAQI search error:', response.status, response.statusText);
        return null;
      }

      const raw: unknown = await response.json();

      if (!isWAQISearchResponse(raw)) {
        console.error('WAQI search returned unexpected response shape');
        return null;
      }

      if (raw.status !== 'ok' || raw.data.length === 0) {
        return null;
      }

      // Return the UID of the first matching station
      return raw.data[0].uid?.toString() ?? null;
    } catch (e) {
      console.error('WAQI searchUid exception:', e);
      return null;
    }
  }

  /**
   * Transform raw WAQI response to our internal AQIData interface
   */
  private transformResponse(data: NonNullable<WAQIRawResponse['data']>): AQIData {
    return {
      aqi: data.aqi,
      city: data.city?.name || 'Unknown Location',
      station: {
        name: data.city?.name || 'Unknown Station',
        id: data.idx?.toString() || '',
        coordinates: {
          lat: data.city?.geo[0] || 0,
          lon: data.city?.geo[1] || 0,
        },
      },
      dominantPollutant: data.dominentpol || 'pm25',
      pollutants: {
        pm25: data.iaqi?.pm25?.v || 0,
        pm10: data.iaqi?.pm10?.v || 0,
        o3: data.iaqi?.o3?.v || 0,
        no2: data.iaqi?.no2?.v || 0,
        so2: data.iaqi?.so2?.v || 0,
        co: data.iaqi?.co?.v || 0,
      },
      timestamp: data.time?.s || new Date().toISOString(),
      iaqi: data.iaqi || {},
    };
  }
}
