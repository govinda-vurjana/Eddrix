// Health check routes
import { Router } from 'express';
import { checkDatabaseHealth } from '../../src/lib/prisma';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Basic health check
router.get('/', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
    },
  });
}));

// Detailed health check with database
router.get('/detailed', asyncHandler(async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  
  const healthData = {
    status: dbHealth.status === 'healthy' ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    database: dbHealth,
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    },
  };

  const statusCode = healthData.status === 'healthy' ? 200 : 503;
  
  res.status(statusCode).json({
    success: healthData.status === 'healthy',
    data: healthData,
  });
}));

export default router;