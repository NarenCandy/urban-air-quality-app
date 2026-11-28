/**
 * Urban Air Quality Assistant - Backend Server
 *
 * This is the entry point for the Express backend API.
 * All environment variables are required for proper operation.
 */

import './utils/loadEnv';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler, requestIdMiddleware } from './middleware/errorHandler';
import { sanitizationMiddleware } from './middleware/validation';
import aqiRoutes from './routes/aqiRoutes';
import locationRoutes from './routes/locationRoutes';
import profileRoutes from './routes/profileRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import { SERVER_CONFIG, HTTP_STATUS } from './utils/constants';

// Load environment variables
// Note: In production, these should be set in the environment
const PORT = parseInt(process.env.PORT || String(SERVER_CONFIG.DEFAULT_PORT), 10);
const NODE_ENV = (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development';

const app = express();

// Trust proxy for correct IP detection behind reverse proxies
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || SERVER_CONFIG.CORS_ORIGIN_DEV,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  })
);

// Request ID tracking
app.use(requestIdMiddleware);

// Rate limiting
app.use(rateLimiter);

// Body parsing with size limit
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Input sanitization
app.use(sanitizationMiddleware);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
  });
});

// API Routes
app.use('/api/aqi', aqiRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/profiles', profileRoutes);

// API info endpoint
app.get('/api', (req: Request, res: Response) => {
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

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Urban Air Quality Assistant Backend`);
  console.log(`   Server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${NODE_ENV}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;