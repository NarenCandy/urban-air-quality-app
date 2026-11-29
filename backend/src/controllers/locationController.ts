import type { Request, Response, NextFunction } from 'express';
import { cacheService } from '../services/cacheService';
import type { Location } from '../types';

/**
 * Curated list of Indian cities with real state names and geo-coordinates
 */
const INDIAN_CITIES: Array<{
  name: string;
  state: string;
  lat: number;
  lon: number;
}> = [
  // Tamil Nadu
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707 },
  { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lon: 76.9558 },
  { name: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lon: 78.1198 },
  { name: 'Salem', state: 'Tamil Nadu', lat: 11.6643, lon: 78.146 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', lat: 10.7905, lon: 78.7047 },
  { name: 'Tirunelveli', state: 'Tamil Nadu', lat: 8.7139, lon: 77.7567 },
  { name: 'Vellore', state: 'Tamil Nadu', lat: 12.9165, lon: 79.1325 },
  { name: 'Erode', state: 'Tamil Nadu', lat: 11.341, lon: 77.7172 },
  { name: 'Thoothukudi', state: 'Tamil Nadu', lat: 8.7642, lon: 78.1348 },

  // Maharashtra
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882 },
  { name: 'Thane', state: 'Maharashtra', lat: 19.2183, lon: 72.9781 },
  { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898 },
  { name: 'Navi Mumbai', state: 'Maharashtra', lat: 19.033, lon: 73.0297 },

  // Delhi NCR
  { name: 'Delhi', state: 'Delhi NCR', lat: 28.6139, lon: 77.209 },
  { name: 'New Delhi', state: 'Delhi NCR', lat: 28.6139, lon: 77.209 },
  { name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lon: 77.391 },
  { name: 'Greater Noida', state: 'Uttar Pradesh', lat: 28.4744, lon: 77.504 },
  { name: 'Gurugram', state: 'Haryana', lat: 28.4595, lon: 77.0266 },
  { name: 'Faridabad', state: 'Haryana', lat: 28.4089, lon: 77.3178 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6692, lon: 77.4538 },

  // Karnataka
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Bangalore', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Mysuru', state: 'Karnataka', lat: 12.2958, lon: 76.6394 },
  { name: 'Mangaluru', state: 'Karnataka', lat: 12.9141, lon: 74.856 },
  { name: 'Hubballi', state: 'Karnataka', lat: 15.3647, lon: 75.124 },

  // Telangana & Andhra Pradesh
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lon: 78.4867 },
  { name: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941 },
  {
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    lat: 17.6868,
    lon: 83.2185,
  },
  { name: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5062, lon: 80.648 },

  // West Bengal
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639 },
  { name: 'Howrah', state: 'West Bengal', lat: 22.5958, lon: 88.2636 },
  { name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lon: 88.3953 },

  // Gujarat
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lon: 72.5714 },
  { name: 'Surat', state: 'Gujarat', lat: 21.1702, lon: 72.8311 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lon: 73.1812 },
  { name: 'Rajkot', state: 'Gujarat', lat: 22.3039, lon: 70.8022 },

  // Rajasthan
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lon: 73.0243 },
  { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lon: 73.7125 },
  { name: 'Kota', state: 'Rajasthan', lat: 25.2138, lon: 75.8648 },

  // Uttar Pradesh
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lon: 80.3319 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lon: 78.0081 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lon: 81.8463 },

  // Punjab, Haryana & Chandigarh
  { name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lon: 76.7794 },
  { name: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.8573 },
  { name: 'Amritsar', state: 'Punjab', lat: 31.634, lon: 74.8723 },

  // Kerala
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673 },
  { name: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5241, lon: 76.9366 },
  { name: 'Kozhikode', state: 'Kerala', lat: 11.2588, lon: 75.7804 },

  // Bihar & Jharkhand
  { name: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376 },
  { name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lon: 85.3096 },
  { name: 'Jamshedpur', state: 'Jharkhand', lat: 22.8046, lon: 86.2029 },

  // Madhya Pradesh
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lon: 77.4126 },
  { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },

  // Odisha
  { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lon: 85.8245 },
  { name: 'Cuttack', state: 'Odisha', lat: 20.4625, lon: 85.883 },

  // Assam
  { name: 'Guwahati', state: 'Assam', lat: 26.1445, lon: 91.7362 },
];

/**
 * Location Controller - handles location search and geocoding
 */
export class LocationController {
  private waqiApiKey: string;

  constructor(waqiApiKey?: string) {
    this.waqiApiKey = waqiApiKey || process.env.WAQI_API_KEY || '';
  }

  /**
   * GET /api/locations/search
   * Search for Indian locations with verified states
   */
  async searchLocations(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const query = (req.query.q as string)?.trim();

      if (!query || query.length < 2) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Search query must be at least 2 characters',
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Check cache first
      const cached = cacheService.getLocationSearch(query);
      if (cached) {
        res.json({
          success: true,
          data: cached,
          cached: true,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const results = await this.performSearch(query);

      // Cache results
      cacheService.setLocationSearch(query, results);

      res.json({
        success: true,
        data: results,
        cached: false,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Perform location search
   */
  private async performSearch(query: string): Promise<Location[]> {
    const q = query.toLowerCase().trim();
    const results: Location[] = [];

    // 1. Search against curated Indian cities dataset
    for (const city of INDIAN_CITIES) {
      if (
        city.name.toLowerCase().includes(q) ||
        city.state.toLowerCase().includes(q)
      ) {
        results.push({
          id: `${city.name.toLowerCase().replace(/\s+/g, '-')}-${city.state.toLowerCase().replace(/\s+/g, '-')}`,
          name: `${city.name}, ${city.state}`,
          city: city.name,
          country: 'IN',
          coordinates: { lat: city.lat, lon: city.lon },
        });
      }
    }

    // 2. Query WAQI search API if available to discover specific stations in India
    if (this.waqiApiKey) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        const searchUrl = `https://api.waqi.info/search/?keyword=${encodeURIComponent(query)}&token=${this.waqiApiKey}`;
        const resp = await fetch(searchUrl, { signal: controller.signal });
        clearTimeout(timeout);

        if (resp.ok) {
          const body: unknown = await resp.json();
          if (
            typeof body === 'object' &&
            body !== null &&
            'status' in body &&
            body.status === 'ok' &&
            'data' in body &&
            Array.isArray(body.data)
          ) {
            for (const item of body.data) {
              if (
                typeof item !== 'object' ||
                item === null ||
                !('station' in item)
              ) {
                continue;
              }
              const station = item.station;
              if (typeof station !== 'object' || station === null) {
                continue;
              }
              const stationRecord = station as Record<string, unknown>;
              const stationName =
                typeof stationRecord.name === 'string'
                  ? stationRecord.name
                  : '';
              const stationCountry =
                typeof stationRecord.country === 'string'
                  ? stationRecord.country.toUpperCase()
                  : '';
              const geo = stationRecord.geo;
              const itemRecord = item as Record<string, unknown>;
              const isIndia =
                stationCountry === 'IN' ||
                stationCountry === 'INDIA' ||
                /,\s*(India|Delhi|Tamil Nadu|Maharashtra|Karnataka|Kerala|Gujarat|Punjab|Haryana|Rajasthan|Uttar Pradesh|Telangana|Andhra Pradesh|West Bengal)/i.test(
                  stationName,
                );

              // Strictly reject non-Indian stations (e.g. Salem, Oregon, USA)
              if (!isIndia) {
                continue;
              }

              if (
                Array.isArray(geo) &&
                geo.length === 2 &&
                typeof geo[0] === 'number' &&
                typeof geo[1] === 'number'
              ) {
                const [lat, lon] = geo;
                const exists = results.some(
                  (r) =>
                    r.name.toLowerCase() === stationName.toLowerCase() ||
                    (Math.abs(r.coordinates.lat - lat) < 0.05 &&
                      Math.abs(r.coordinates.lon - lon) < 0.05),
                );
                if (!exists) {
                  results.push({
                    id: String(itemRecord.uid || stationName),
                    name: stationName,
                    city: stationName.split(',')[0].trim(),
                    country: 'IN',
                    coordinates: { lat, lon },
                  });
                }
              }
            }
          }
        }
      } catch {
        // Fall back gracefully if WAQI search times out or errors
      }
    }

    // Fallback if no results matched
    if (results.length === 0) {
      const formatted = query.charAt(0).toUpperCase() + query.slice(1);
      results.push({
        id: q.replace(/\s+/g, '-'),
        name: `${formatted}, India`,
        city: formatted,
        country: 'IN',
        coordinates: { lat: 28.6139, lon: 77.209 },
      });
    }

    return results;
  }

  /**
   * GET /api/locations/geocode
   */
  async geocode(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lon = parseFloat(req.query.lon as string);

      if (
        isNaN(lat) ||
        isNaN(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid latitude or longitude values',
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      let closestCity = INDIAN_CITIES[0];
      let minDistance = Infinity;

      for (const city of INDIAN_CITIES) {
        const d = Math.hypot(city.lat - lat, city.lon - lon);
        if (d < minDistance) {
          minDistance = d;
          closestCity = city;
        }
      }

      const location: Location = {
        id: `geo-${lat.toFixed(4)}-${lon.toFixed(4)}`,
        name:
          minDistance < 1.0
            ? `${closestCity.name}, ${closestCity.state}`
            : `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
        city: minDistance < 1.0 ? closestCity.name : 'Detected Location',
        country: 'IN',
        coordinates: { lat, lon },
      };

      res.json({
        success: true,
        data: location,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}

export function getLocationController(waqiApiKey?: string): LocationController {
  return new LocationController(waqiApiKey);
}
