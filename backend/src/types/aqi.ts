import { z } from 'zod';

/**
 * Raw WAQI API response structure
 */
export interface WAQIRawResponse {
  status: 'ok' | 'error';
  data?: {
    aqi: number;
    idx?: number;
    city?: {
      name: string;
      geo: [number, number];
    };
    dominentpol?: string;
    iaqi?: {
      [key: string]: { v: number };
    };
    time?: {
      s: string;
    };
  };
}

/**
 * OpenAQ API raw response structure
 */
export interface OpenAQRawResponse {
  results?: Array<{
    date?: {
      utc: string;
    };
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    measurements?: Array<{
      parameter: string;
      value: number;
      unit: string;
    }>;
  }>;
}

/**
 * AQI Data interface representing normalized air quality data
 */
export interface AQIData {
  aqi: number;
  city: string;
  station: {
    name: string;
    id: string;
    coordinates: {
      lat: number;
      lon: number;
    };
  };
  dominantPollutant: string;
  pollutants: {
    pm25: number;
    pm10: number;
    o3: number;
    no2: number;
    so2: number;
    co: number;
  };
  timestamp: string;
  iaqi: {
    [key: string]: { v: number };
  };
}

/**
 * Location interface for location search results
 */
export interface Location {
  id: string;
  name: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

/**
 * AQI Category information
 */
export type AQICategory =
  | 'good'
  | 'moderate'
  | 'unhealthy-sensitive'
  | 'unhealthy'
  | 'very-unhealthy'
  | 'hazardous';

export interface AQICategoryInfo {
  label: string;
  color: string;
  bgColor: string;
  healthMessage: string;
}

/**
 * Zod schema for AQIData validation
 */
export const aqiDataSchema = z.object({
  aqi: z.number().min(0).max(500),
  city: z.string().min(1),
  station: z.object({
    name: z.string().min(1),
    id: z.string(),
    coordinates: z.object({
      lat: z.number(),
      lon: z.number(),
    }),
  }),
  dominantPollutant: z.string(),
  pollutants: z.object({
    pm25: z.number().min(0),
    pm10: z.number().min(0),
    o3: z.number().min(0),
    no2: z.number().min(0),
    so2: z.number().min(0),
    co: z.number().min(0),
  }),
  timestamp: z.string(),
  iaqi: z.record(z.string(), z.object({ v: z.number() })),
});

/**
 * Zod schema for Location validation
 */
export const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string(),
  country: z.string(),
  coordinates: z.object({
    lat: z.number(),
    lon: z.number(),
  }),
});

/**
 * AQI Category classification based on value
 */
export function getAQICategory(aqi: number): AQICategoryInfo {
  if (aqi <= 50) {
    return {
      label: 'Good',
      color: 'text-green-800',
      bgColor: 'bg-green-500',
      healthMessage: 'Air quality is satisfactory',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      color: 'text-yellow-800',
      bgColor: 'bg-yellow-500',
      healthMessage: 'Sensitive individuals should limit outdoor exertion',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      color: 'text-orange-800',
      bgColor: 'bg-orange-500',
      healthMessage: 'Children, elderly, and those with respiratory conditions should limit outdoor exertion',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      color: 'text-red-800',
      bgColor: 'bg-red-500',
      healthMessage: 'Everyone may begin to experience health effects',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      color: 'text-purple-800',
      bgColor: 'bg-purple-500',
      healthMessage: 'Health warnings of emergency conditions',
    };
  }
  return {
    label: 'Hazardous',
    color: 'text-red-900',
    bgColor: 'bg-red-700',
    healthMessage: 'Health alert: everyone may experience serious health effects',
  };
}

/**
 * Valid dominant pollutant values
 */
export const VALID_POLLUTANTS = [
  'pm25',
  'pm10',
  'o3',
  'no2',
  'so2',
  'co',
  'na',
] as const;

export type ValidPollutant = (typeof VALID_POLLUTANTS)[number];

/**
 * Validate dominant pollutant
 */
export function isValidPollutant(pollutant: string): pollutant is ValidPollutant {
  return VALID_POLLUTANTS.includes(pollutant as ValidPollutant);
}