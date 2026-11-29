import { Router } from 'express';
import { getAQIcontroller } from '../controllers/aqiController';
import {
  createValidationMiddleware,
  validateLocationMiddleware,
} from '../middleware/validation';
import { createRouteRateLimiter } from '../middleware/rateLimiter';
import { aqiLocationSchema } from '../utils/validation';

const router = Router();
const aqiController = getAQIcontroller(
  process.env.WAQI_API_KEY || '',
  process.env.OPENAQ_API_KEY,
);
const routeRateLimiter = createRouteRateLimiter();

/**
 * GET /api/aqi
 * GET /api/aqi/:location
 * Fetch AQI data for a location (supports route param or query params: location, lat, lon)
 */
router.get(
  '/',
  routeRateLimiter,
  createValidationMiddleware(aqiLocationSchema, 'query'),
  (req, res, next) => {
    aqiController.getAQI(req, res, next);
  },
);

router.get(
  '/:location',
  routeRateLimiter,
  validateLocationMiddleware,
  (req, res, next) => {
    aqiController.getAQI(req, res, next);
  },
);

export default router;
