import type { AQIData, OpenAQRawResponse } from '../types';
import { isOpenAQRawResponse, OpenAQResponseMapper } from './openaqService.mappers';

/**
 * OpenAQ Service for fetching air quality data as a fallback provider
 */
export class OpenAQService {
  private baseUrl: string;
  private apiKey?: string;
  private timeoutMs: number;
  private mapper = new OpenAQResponseMapper();

  constructor(apiKey?: string) {
    this.baseUrl = 'https://api.openaq.org/v2/latest';
    this.apiKey = apiKey;
    this.timeoutMs = 10000; // 10 seconds
  }

  /**
   * Fetch AQI data for coordinates
   * @param coords - Latitude and longitude
   * @param radius - Search radius in km (default: 100)
   */
  async getAQI(
    coords: { lat: number; lon: number },
    radius: number = 100,
  ): Promise<AQIData | null> {
    try {
      const params = new URLSearchParams({
        coordinates: `${coords.lat},${coords.lon}`,
        radius: radius.toString(),
        limit: '1',
        order_by: 'date',
        sort: 'desc',
      });

      const url = `${this.baseUrl}?${params}`;

      const headers: HeadersInit = {};
      if (this.apiKey) {
        headers['X-API-Key'] = this.apiKey;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

      const response = await fetch(url, {
        signal: controller.signal,
        headers,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error(
          `OpenAQ API error: ${response.status} ${response.statusText}`,
        );
        return null;
      }

      const raw: unknown = await response.json();

      if (!isOpenAQRawResponse(raw)) {
        console.error('OpenAQ returned unexpected response shape');
        return null;
      }

      const data: OpenAQRawResponse = raw;

      if (!data.results || data.results.length === 0) {
        console.error('OpenAQ API returned no results');
        return null;
      }

      return this.mapper.transformResponse(data.results[0]);
    } catch (error) {
      console.error('OpenAQ Service error:', error);
      return null;
    }
  }


}
