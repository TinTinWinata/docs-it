import express from 'express';
import helmet from 'helmet';
import { DatabaseConfig } from './config/database';
import { config } from './config';
import {
  corsMiddleware,
  defaultRateLimiter,
  authRateLimiter,
  apiRateLimiter,
  errorHandler,
  notFoundHandler
} from './middleware';
import authRoutes from './controllers/authController';
import userRoutes from './controllers/userController';
import documentRoutes from './controllers/documentController';

const app: express.Application = express();

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'"],
    },
  },
}));
app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use(defaultRateLimiter.middleware);

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check endpoint
app.get('/health', async (_req, res) => {
  const dbHealth = await DatabaseConfig.getInstance().healthCheck();
  res.json({
    success: true,
    data: {
      status: dbHealth ? 'healthy' : 'unhealthy',
      database: dbHealth ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
      environment: config.environment
    },
    timestamp: new Date()
  });
});

// Chrome Extension Routes (direct access without /api prefix)
app.use('/auth', authRateLimiter.middleware, authRoutes);

// API Routes
app.use('/api/auth', authRateLimiter.middleware, authRoutes);
app.use('/api/users', apiRateLimiter.middleware, userRoutes);
app.use('/api/documents', apiRateLimiter.middleware, documentRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await DatabaseConfig.getInstance().disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await DatabaseConfig.getInstance().disconnect();
  process.exit(0);
});

export default app;