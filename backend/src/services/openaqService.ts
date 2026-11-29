import type { AQIData, OpenAQRawResponse } from '../types';

// ---------------------------------------------------------------------------
// Runtime type guard – validate the shape coming back from OpenAQ before
// letting TypeScript treat it as a typed object.
// ---------------------------------------------------------------------------
function isOpenAQRawResponse(value: unknown): value is OpenAQRawResponse {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  // OpenAQ v2 /latest responses always have a "results" array
  return Array.isArray(obj['results']);
}

// ---------------------------------------------------------------------------

/**
 * OpenAQ Service for fetching air quality data as a fallback provider
 */
export class OpenAQService {
  private baseUrl: string;
  private apiKey?: string;
  private timeoutMs: number;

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

      return this.transformResponse(data.results[0]);
    } catch (error) {
      console.error('OpenAQ Service error:', error);
      return null;
    }
  }

  /**
   * Transform raw OpenAQ response to AQIData interface
   */
  private transformResponse(
    result: NonNullable<OpenAQRawResponse['results']>[0],
  ): AQIData {
    const measurements = result.measurements || [];

    const getMeasurement = (parameter: string): number => {
      const measurement = measurements.find((m) => m.parameter === parameter);
      return measurement?.value || 0;
    };

    return {
      aqi: this.calculateAQI(measurements),
      city: 'Unknown Location',
      station: {
        name: 'OpenAQ Station',
        id: 'openaq',
        coordinates: {
          lat: result.coordinates?.latitude || 0,
          lon: result.coordinates?.longitude || 0,
        },
      },
      dominantPollutant: this.getDominantPollutant(measurements),
      pollutants: {
        pm25: getMeasurement('pm25'),
        pm10: getMeasurement('pm10'),
        o3: getMeasurement('o3'),
        no2: getMeasurement('no2'),
        so2: getMeasurement('so2'),
        co: getMeasurement('co'),
      },
      timestamp: result.date?.utc || new Date().toISOString(),
      iaqi: {},
    };
  }

  /**
   * Calculate AQI from measurements
   * This is a simplified calculation - real AQI calculation is more complex
   */
  private calculateAQI(
    measurements: NonNullable<OpenAQRawResponse['results']>[0]['measurements'],
  ): number {
    const measurementList = measurements || [];

    const getValue = (param: string): number => {
      const m = measurementList.find((x) => x.parameter === param);
      return m?.value || 0;
    };

    // Simplified AQI calculation based on Indian National AQI
    const pm25 = getValue('pm25');
    const pm10 = getValue('pm10');
    const o3 = getValue('o3');
    const no2 = getValue('no2');
    const so2 = getValue('so2');
    const co = getValue('co');

    // Calculate sub-indices and return the maximum
    const subIndices = [
      pm25 > 0 ? this.subIndexPM25(pm25) : 0,
      pm10 > 0 ? this.subIndexPM10(pm10) : 0,
      o3 > 0 ? this.subIndexO3(o3) : 0,
      no2 > 0 ? this.subIndexNO2(no2) : 0,
      so2 > 0 ? this.subIndexSO2(so2) : 0,
      co > 0 ? this.subIndexCO(co) : 0,
    ];

    return Math.max(...subIndices, 0);
  }

  private subIndexPM25(conc: number): number {
    if (conc <= 30) return (50 / 30) * conc;
    if (conc <= 60) return 50 + ((100 - 50) / (60 - 30)) * (conc - 30);
    if (conc <= 90) return 100 + ((150 - 100) / (90 - 60)) * (conc - 60);
    if (conc <= 120) return 150 + ((200 - 150) / (120 - 90)) * (conc - 90);
    if (conc <= 250) return 200 + ((300 - 200) / (250 - 120)) * (conc - 120);
    // eslint-disable-next-line no-magic-numbers
    return 300 + ((400 - 300) / (250 - 120)) * (conc - 250);
  }

  private subIndexPM10(conc: number): number {
    if (conc <= 50) return (50 / 50) * conc;
    if (conc <= 100) return 50 + ((100 - 50) / (100 - 50)) * (conc - 50);
    if (conc <= 250) return 100 + ((200 - 100) / (250 - 100)) * (conc - 100);
    return 200 + ((300 - 200) / (250 - 100)) * (conc - 250);
  }

  private subIndexO3(conc: number): number {
    if (conc <= 50) return (50 / 50) * conc;
    if (conc <= 100) return 50 + ((100 - 50) / (100 - 50)) * (conc - 50);
    if (conc <= 168) return 100 + ((150 - 100) / (168 - 100)) * (conc - 100);
    if (conc <= 208) return 150 + ((200 - 150) / (208 - 168)) * (conc - 168);
    return 200 + ((300 - 200) / (208 - 168)) * (conc - 208);
  }

  private subIndexNO2(conc: number): number {
    if (conc <= 40) return (50 / 40) * conc;
    if (conc <= 80) return 50 + ((100 - 50) / (80 - 40)) * (conc - 40);
    if (conc <= 180) return 100 + ((200 - 100) / (180 - 80)) * (conc - 80);
    return 200 + ((300 - 200) / (180 - 80)) * (conc - 180);
  }

  private subIndexSO2(conc: number): number {
    if (conc <= 40) return (50 / 40) * conc;
    if (conc <= 80) return 50 + ((100 - 50) / (80 - 40)) * (conc - 40);
    if (conc <= 380) return 100 + ((200 - 100) / (380 - 80)) * (conc - 80);
    return 200 + ((300 - 200) / (380 - 80)) * (conc - 380);
  }

  private subIndexCO(conc: number): number {
    if (conc <= 1) return (50 / 1) * conc;
    if (conc <= 2) return 50 + ((100 - 50) / (2 - 1)) * (conc - 1);
    if (conc <= 10) return 100 + ((200 - 100) / (10 - 2)) * (conc - 2);
    return 200 + ((300 - 200) / (10 - 2)) * (conc - 10);
  }

  /**
   * Get the dominant pollutant
   */
  private getDominantPollutant(
    measurements: NonNullable<OpenAQRawResponse['results']>[0]['measurements'],
  ): string {
    if (!measurements || measurements.length === 0) return 'pm25';

    const measurementValues = measurements || [];

    // Calculate sub-index for each pollutant and find the maximum
    const pollutantSubIndices: [string, number][] = [
      [
        'pm25',
        this.subIndexPM25(
          measurementValues.find((m) => m.parameter === 'pm25')?.value || 0,
        ),
      ],
      [
        'pm10',
        this.subIndexPM10(
          measurementValues.find((m) => m.parameter === 'pm10')?.value || 0,
        ),
      ],
      [
        'o3',
        this.subIndexO3(
          measurementValues.find((m) => m.parameter === 'o3')?.value || 0,
        ),
      ],
      [
        'no2',
        this.subIndexNO2(
          measurementValues.find((m) => m.parameter === 'no2')?.value || 0,
        ),
      ],
      [
        'so2',
        this.subIndexSO2(
          measurementValues.find((m) => m.parameter === 'so2')?.value || 0,
        ),
      ],
      [
        'co',
        this.subIndexCO(
          measurementValues.find((m) => m.parameter === 'co')?.value || 0,
        ),
      ],
    ];

    pollutantSubIndices.sort((a, b) => b[1] - a[1]);
    return pollutantSubIndices[0][0];
  }
}
