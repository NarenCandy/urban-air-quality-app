import { Router } from 'express';
import { getRecommendationController } from '../controllers/recommendationController';

const router = Router();
const controller = getRecommendationController(
  process.env.GOOGLE_API_KEY,
  process.env.WAQI_API_KEY,
  process.env.OPENAQ_API_KEY
);

router.get('/', (req, res, next) => {
  controller.getRecommendations(req, res, next);
});

export default router;
