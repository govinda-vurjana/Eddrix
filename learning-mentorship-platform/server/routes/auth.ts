// Authentication routes for admin users
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { prisma } from '../../src/lib/prisma';
import { config } from '../config/environment';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Admin login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input data',
        details: errors.array(),
        timestamp: new Date().toISOString(),
      },
    });
  }

  const { email, password } = req.body;

  // Find admin user
  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (!admin || !admin.isActive) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, admin.password);
  if (!isValidPassword) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    },
    config.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    success: true,
    data: {
      token,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    },
  });
}));

// Get current user info
router.get('/me', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const admin = await prisma.adminUser.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });

  res.json({
    success: true,
    data: admin,
  });
}));

// Refresh token
router.post('/refresh', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const token = jwt.sign(
    {
      id: req.user!.id,
      email: req.user!.email,
      role: req.user!.role,
    },
    config.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    success: true,
    data: { token },
  });
}));

export default router;