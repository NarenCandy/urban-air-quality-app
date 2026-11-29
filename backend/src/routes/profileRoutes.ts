import { Router } from 'express';
import { profileController } from '../controllers/profileController';
import { createRouteRateLimiter } from '../middleware/rateLimiter';
import { createValidationMiddleware } from '../middleware/validation';
import { profileIdSchema } from '../utils/validation';

const router = Router();
const routeRateLimiter = createRouteRateLimiter();

router.get('/', routeRateLimiter, (req, res, next) => {
  profileController.getProfiles(req, res, next);
});

router.post('/', routeRateLimiter, (req, res, next) => {
  profileController.createProfile(req, res, next);
});

router.put(
  '/:id',
  routeRateLimiter,
  createValidationMiddleware(profileIdSchema, 'params'),
  (req, res, next) => {
    profileController.updateProfile(req, res, next);
  },
);

router.delete(
  '/:id',
  routeRateLimiter,
  createValidationMiddleware(profileIdSchema, 'params'),
  (req, res, next) => {
    profileController.deleteProfile(req, res, next);
  },
);

export default router;
