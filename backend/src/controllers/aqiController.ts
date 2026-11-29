import type { Request, Response, NextFunction } from 'express';
import { WAQIService } from '../services/waqiService';
import { OpenAQService } from '../services/openaqService';
import { cacheService } from '../services/cacheService';
import type { AQIData } from '../types';

/**
 * AQI Controller - handles air quality data fetching
 */
export class AQIController {
  private waqiService: WAQIService;
  private openaqService: OpenAQService;

  constructor(waqiApiKey: string, openaqApiKey?: string) {
    this.waqiService = new WAQIService(waqiApiKey);
    this.openaqService = new OpenAQService(openaqApiKey);
  }

  /**
   * GET /api/aqi/:location
   * Fetch AQI data for a location
   */
  async getAQI(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const locationParam = req.params.location;
      const queryLocation = req.query.location as string;
      const lat = req.query.lat
        ? parseFloat(req.query.lat as string)
        : undefined;
      const lon = req.query.lon
        ? parseFloat(req.query.lon as string)
        : undefined;

      // Resolve location to a city string or coordinate object
      let location: string | { lat: number; lon: number } | undefined;
      if (locationParam) {
        location = locationParam; // path param city name
      } else if (queryLocation) {
        location = queryLocation; // query param city name
      } else if (
        lat !== undefined &&
        lon !== undefined &&
        (lat !== 0 || lon !== 0)
      ) {
        location = { lat, lon }; // coordinates object
      }

      if (!location) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Valid location name or non-zero coordinates are required',
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Use a string cache key regardless of input type
      const cacheKey =
        typeof location === 'string'
          ? location
          : `${location.lat},${location.lon}`;

      // Check cache first
      const cached = cacheService.getAQI(cacheKey);
      if (cached) {
        res.json({
          success: true,
          data: cached,
          cached: true,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Try WAQI first
      let aqiData: AQIData | null = await this.waqiService.getAQI(location);

      // If location lookup by name failed and we have lat/lon, query nearest station
      if (
        !aqiData &&
        typeof location !== 'string' &&
        location.lat !== undefined &&
        location.lon !== undefined
      ) {
        aqiData = await this.waqiService.getAQI({
          lat: location.lat,
          lon: location.lon,
        });
      }

      // Fallback to OpenAQ if WAQI fails
      if (!aqiData) {
        // If we have a string location that looks like "lat,lon", parse it
        let coords: { lat: number; lon: number } | null = null;
        if (typeof location === 'string') {
          const coordMatch = location.match(/^(-?\d+\.?\d*),(-?\d+\.?\d*)$/);
          if (coordMatch) {
            coords = {
              lat: parseFloat(coordMatch[1]),
              lon: parseFloat(coordMatch[2]),
            };
          }
        } else {
          coords = { lat: location.lat, lon: location.lon };
        }
        if (coords) {
          aqiData = await this.openaqService.getAQI(coords);
        }
      }

      if (!aqiData) {
        res.status(404).json({
          success: false,
          error: {
            code: 'LOCATION_NOT_FOUND',
            message: `No active air quality monitoring station found for "${cacheKey}". Please select another nearby city.`,
            statusCode: 404,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Cache the result
      cacheService.setAQI(cacheKey, aqiData);

      res.json({
        success: true,
        data: aqiData,
        cached: false,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}

/**
 * Create AQI controller instance
 */
let aqiController: AQIController | null = null;

/** Return the shared AQI controller configured with the provider credentials. */
export function getAQIcontroller(
  waqiApiKey: string,
  openaqApiKey?: string,
): AQIController {
  if (!aqiController) {
    aqiController = new AQIController(waqiApiKey, openaqApiKey);
  }
  return aqiController;
}
