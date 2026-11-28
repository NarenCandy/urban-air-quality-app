import { Router } from 'express';
import { getAQIcontroller } from '../controllers/aqiController';
import { validateLocationMiddleware } from '../middleware/validation';

const router = Router();
const aqiController = getAQIcontroller(
  process.env.WAQI_API_KEY || '',
  process.env.OPENAQ_API_KEY
);

/**
 * GET /api/aqi
 * GET /api/aqi/:location
 * Fetch AQI data for a location (supports route param or query params: location, lat, lon)
 */
router.get('/', (req, res, next) => {
  aqiController.getAQI(req, res, next);
});

router.get('/:location', validateLocationMiddleware, (req, res, next) => {
  aqiController.getAQI(req, res, next);
});

export default router;