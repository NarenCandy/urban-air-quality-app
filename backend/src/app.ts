import './utils/loadEnv';
import express, {
  type Application,
  type Request,
  type Response,
} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimiter } from './middleware/rateLimiter';
import {
  errorHandler,
  notFoundHandler,
  requestIdMiddleware,
} from './middleware/errorHandler';
import { sanitizationMiddleware } from './middleware/validation';
import aqiRoutes from './routes/aqiRoutes';
import locationRoutes from './routes/locationRoutes';
import profileRoutes from './routes/profileRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import { getNodeEnvironment } from './config/environment';
import { SERVER_CONFIG } from './utils/constants';

/** Create the configured Express app without binding a network port. */
export function createApp(): Application {
  const app = express();
  const nodeEnvironment = getNodeEnvironment();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(compression());
  app.use(
    cors({
      origin(origin, callback) {
        callback(
          null,
          !origin || SERVER_CONFIG.CORS_ALLOWED_ORIGINS.includes(origin),
        );
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
      credentials: true,
    }),
  );
  app.use(requestIdMiddleware);
  app.use(rateLimiter);
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));
  app.use(sanitizationMiddleware);

  app.get('/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: nodeEnvironment,
    });
  });

  app.use('/api/aqi', aqiRoutes);
  app.use('/api/locations', locationRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/profiles', profileRoutes);

  app.get('/api', (_req: Request, res: Response) => {
    res.json({
      name: 'Urban Air Quality Assistant API',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        aqi: '/api/aqi/:location',
        locations: '/api/locations/search',
        recommendations: '/api/recommendations',
        profiles: '/api/profiles',
      },
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
