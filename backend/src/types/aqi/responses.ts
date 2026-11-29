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
