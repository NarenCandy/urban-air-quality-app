import type { Request, Response, NextFunction } from 'express';
import { cacheService } from '../services/cacheService';
import { LocationSearchService } from '../services/locationSearchService';

/** Handle location search and coordinate geocoding HTTP requests. */
export class LocationController {
  private searchService: LocationSearchService;

  constructor(waqiApiKey?: string) {
    this.searchService = new LocationSearchService(waqiApiKey);
  }

  /** Parse and return cached or newly searched locations. */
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

      const results = await this.searchService.search(query);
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

  /** Validate coordinate query parameters and return the resolved location. */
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

      res.json({
        success: true,
        data: this.searchService.geocode(lat, lon),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}

/** Create a location controller with an optional WAQI API key. */
export function getLocationController(waqiApiKey?: string): LocationController {
  return new LocationController(waqiApiKey);
}
