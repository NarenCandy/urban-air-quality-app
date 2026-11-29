import type { Request, Response, NextFunction } from 'express';
import { GeminiService } from '../services/geminiService';
import { WAQIService } from '../services/waqiService';
import { OpenAQService } from '../services/openaqService';
import { cacheService } from '../services/cacheService';
import { profileController } from './profileController';
import type { AQIData, Profile } from '../types';

/** Build AQI recommendations using provider data and user profiles. */
export class RecommendationController {
  private geminiService: GeminiService;
  private waqiService: WAQIService;
  private openaqService: OpenAQService;

  constructor(
    geminiApiKey?: string,
    waqiApiKey?: string,
    openaqApiKey?: string,
  ) {
    this.geminiService = new GeminiService(geminiApiKey);
    this.waqiService = new WAQIService(waqiApiKey || '');
    this.openaqService = new OpenAQService(openaqApiKey);
  }

  /**
   * GET /api/recommendations
   * Query params: location (or lat, lon), profileId
   */
  async getRecommendations(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const location = req.query.location as string;
      const lat = req.query.lat
        ? parseFloat(req.query.lat as string)
        : undefined;
      const lon = req.query.lon
        ? parseFloat(req.query.lon as string)
        : undefined;
      const profileId = req.query.profileId as string;

      if (!location && (lat === undefined || lon === undefined)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Location or coordinates are required',
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (!profileId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'profileId query parameter is required',
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const locationKey = location || `${lat},${lon}`;

      // Check cache first
      const cached = cacheService.getRecommendations(locationKey, profileId);
      if (cached) {
        res.json({
          success: true,
          data: cached,
          cached: true,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Fetch AQI data
      let aqiData: AQIData | null = null;
      if (location) {
        aqiData = await this.waqiService.getAQI(location);
      } else if (lat !== undefined && lon !== undefined) {
        aqiData = await this.waqiService.getAQI({ lat, lon });
        if (!aqiData) {
          aqiData = await this.openaqService.getAQI({ lat, lon });
        }
      }

      if (!aqiData) {
        res.status(404).json({
          success: false,
          error: {
            code: 'AQI_DATA_NOT_FOUND',
            message: 'Could not retrieve AQI data for the specified location',
            statusCode: 404,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Find profile
      const profile =
        profileController.getProfileById(profileId) ||
        ({
          id: profileId,
          name: 'Household Member',
          subProfileType: 'general',
          hasRespiratoryCondition: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Profile);

      try {
        const recommendations =
          await this.geminiService.generateRecommendations(aqiData, profile);
        cacheService.setRecommendations(
          locationKey,
          profileId,
          recommendations,
        );

        res.json({
          success: true,
          data: recommendations,
          cached: false,
          timestamp: new Date().toISOString(),
        });
      } catch (geminiError: unknown) {
        const message =
          geminiError instanceof Error
            ? geminiError.message
            : 'Failed to generate recommendations from AI service';
        console.error('Gemini error:', message);
        res.status(502).json({
          success: false,
          error: {
            code: 'AI_SERVICE_ERROR',
            message,
            statusCode: 502,
          },
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      next(error);
    }
  }
}

/** Create a recommendation controller configured with optional provider keys. */
export function getRecommendationController(
  geminiApiKey?: string,
  waqiApiKey?: string,
  openaqApiKey?: string,
): RecommendationController {
  return new RecommendationController(geminiApiKey, waqiApiKey, openaqApiKey);
}
