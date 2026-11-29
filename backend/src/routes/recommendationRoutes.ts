import { Router } from 'express';
import { getRecommendationController } from '../controllers/recommendationController';
import { createValidationMiddleware } from '../middleware/validation';
import { createRouteRateLimiter } from '../middleware/rateLimiter';
import { recommendationQuerySchema } from '../utils/validation';

const router = Router();
const routeRateLimiter = createRouteRateLimiter();
const controller = getRecommendationController(
  process.env.GOOGLE_API_KEY,
  process.env.WAQI_API_KEY,
  process.env.OPENAQ_API_KEY,
);

router.get(
  '/',
  routeRateLimiter,
  createValidationMiddleware(recommendationQuerySchema, 'query'),
  (req, res, next) => {
    controller.getRecommendations(req, res, next);
  },
);

export default router;
