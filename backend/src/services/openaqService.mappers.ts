import type { AQIData, OpenAQRawResponse } from '../types';
import { OpenAQIndices } from './openaqService.indices';

/** Check the minimum response shape required to map OpenAQ data. */
export function isOpenAQRawResponse(
  value: unknown,
): value is OpenAQRawResponse {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return Array.isArray(obj['results']);
}

/** Normalize OpenAQ measurements and calculate pollutant-specific indices. */
export class OpenAQResponseMapper {
  private indices = new OpenAQIndices();
  /**
   * Transform raw OpenAQ response to AQIData interface
   */
  transformResponse(
    result: NonNullable<OpenAQRawResponse['results']>[0],
  ): AQIData {
    const measurements = result.measurements || [];

    const getMeasurement = (parameter: string): number => {
      const measurement = measurements.find((m) => m.parameter === parameter);
      return measurement?.value || 0;
    };

    return {
      aqi: this.indices.calculateAQI(measurements),
      city: 'Unknown Location',
      station: {
        name: 'OpenAQ Station',
        id: 'openaq',
        coordinates: {
          lat: result.coordinates?.latitude || 0,
          lon: result.coordinates?.longitude || 0,
        },
      },
      dominantPollutant: this.indices.getDominantPollutant(measurements),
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


}
