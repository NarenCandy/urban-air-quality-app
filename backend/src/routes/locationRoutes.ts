import { Router } from 'express';
import { getLocationController } from '../controllers/locationController';
import { createValidationMiddleware } from '../middleware/validation';
import { locationQuerySchema } from '../utils/validation';

const router = Router();
const locationController = getLocationController();

/**
 * GET /api/locations/search
 * Search for locations
 */
router.get(
  '/search',
  createValidationMiddleware(locationQuerySchema, 'query'),
  (req, res, next) => {
    locationController.searchLocations(req, res, next);
  }
);

/**
 * GET /api/locations/geocode
 * Get location from coordinates
 */
router.get('/geocode', (req, res, next) => {
  locationController.geocode(req, res, next);
});

export default router;