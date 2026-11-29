import type { Location } from '../types';
import { INDIAN_CITIES } from './locationSearchCities';



/** Find nearby locations using curated city data and WAQI search results. */
export class LocationSearchService {
  private waqiApiKey: string;

  constructor(waqiApiKey?: string) {
    this.waqiApiKey = waqiApiKey || process.env.WAQI_API_KEY || '';
  }

  async search(query: string): Promise<Location[]> {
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


  /** Resolve coordinates to the nearest curated city or a generic location. */
  geocode(lat: number, lon: number): Location {
    let closestCity = INDIAN_CITIES[0];
    let minDistance = Infinity;

    for (const city of INDIAN_CITIES) {
      const distance = Math.hypot(city.lat - lat, city.lon - lon);
      if (distance < minDistance) {
        minDistance = distance;
        closestCity = city;
      }
    }

    return {
      id: `geo-${lat.toFixed(4)}-${lon.toFixed(4)}`,
      name:
        minDistance < 1.0
          ? `${closestCity.name}, ${closestCity.state}`
          : `Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      city: minDistance < 1.0 ? closestCity.name : 'Detected Location',
      country: 'IN',
      coordinates: { lat, lon },
    };
  }
}
