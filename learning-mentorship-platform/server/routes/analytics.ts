// Analytics and event tracking routes
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../../src/lib/prisma';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Track analytics event
router.post('/events', [
  body('eventType').trim().isLength({ min: 1, max: 100 }),
  body('eventData').isObject(),
  body('sessionId').trim().isLength({ min: 1, max: 255 }),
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

  const { eventType, eventData, sessionId, userId } = req.body;

  // Get client IP and user agent
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');

  await prisma.analyticsEvent.create({
    data: {
      eventType,
      eventData,
      sessionId,
      userId,
      ipAddress,
      userAgent,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      message: 'Event tracked successfully',
    },
  });
}));

// Get analytics dashboard data (admin only)
router.get('/dashboard', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const days = parseInt(req.query.days as string) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Get request statistics
  const [
    totalRequests,
    recentRequests,
    requestsByType,
    requestsByStatus,
    requestsBySkillLevel,
  ] = await Promise.all([
    prisma.learningRequest.count(),
    prisma.learningRequest.count({
      where: { createdAt: { gte: startDate } },
    }),
    prisma.learningRequest.groupBy({
      by: ['type'],
      _count: { type: true },
      where: { createdAt: { gte: startDate } },
    }),
    prisma.learningRequest.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
    prisma.learningRequest.groupBy({
      by: ['skillLevel'],
      _count: { skillLevel: true },
      where: { createdAt: { gte: startDate } },
    }),
  ]);

  // Get mentor statistics
  const [totalMentors, availableMentors, topMentors] = await Promise.all([
    prisma.mentor.count(),
    prisma.mentor.count({ where: { isAvailable: true } }),
    prisma.mentor.findMany({
      select: {
        id: true,
        name: true,
        rating: true,
        _count: {
          select: {
            assignedRequests: true,
          },
        },
      },
      orderBy: {
        assignedRequests: {
          _count: 'desc',
        },
      },
      take: 10,
    }),
  ]);

  // Get student statistics
  const [totalStudents, recentStudents] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({
      where: { createdAt: { gte: startDate } },
    }),
  ]);

  // Get popular events
  const popularEvents = await prisma.analyticsEvent.groupBy({
    by: ['eventType'],
    _count: { eventType: true },
    where: { createdAt: { gte: startDate } },
    orderBy: { _count: { eventType: 'desc' } },
    take: 10,
  });

  // Get daily request trends
  const dailyRequests = await prisma.$queryRaw`
    SELECT 
      DATE(created_at) as date,
      COUNT(*) as count
    FROM learning_requests 
    WHERE created_at >= ${startDate}
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `;

  res.json({
    success: true,
    data: {
      overview: {
        totalRequests,
        recentRequests,
        totalMentors,
        availableMentors,
        totalStudents,
        recentStudents,
      },
      requests: {
        byType: requestsByType,
        byStatus: requestsByStatus,
        bySkillLevel: requestsBySkillLevel,
        dailyTrend: dailyRequests,
      },
      mentors: {
        topPerformers: topMentors,
      },
      events: {
        popular: popularEvents,
      },
    },
  });
}));

// Get conversion funnel data (admin only)
router.get('/funnel', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const days = parseInt(req.query.days as string) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Get funnel metrics
  const [
    pageViews,
    formStarts,
    formSubmissions,
    demoBookings,
  ] = await Promise.all([
    prisma.analyticsEvent.count({
      where: {
        eventType: 'page_view',
        createdAt: { gte: startDate },
      },
    }),
    prisma.analyticsEvent.count({
      where: {
        eventType: 'form_start',
        createdAt: { gte: startDate },
      },
    }),
    prisma.learningRequest.count({
      where: { createdAt: { gte: startDate } },
    }),
    prisma.demoBooking.count({
      where: { createdAt: { gte: startDate } },
    }),
  ]);

  const funnelData = [
    { stage: 'Page Views', count: pageViews, percentage: 100 },
    { stage: 'Form Starts', count: formStarts, percentage: pageViews > 0 ? (formStarts / pageViews) * 100 : 0 },
    { stage: 'Form Submissions', count: formSubmissions, percentage: formStarts > 0 ? (formSubmissions / formStarts) * 100 : 0 },
    { stage: 'Demo Bookings', count: demoBookings, percentage: formSubmissions > 0 ? (demoBookings / formSubmissions) * 100 : 0 },
  ];

  res.json({
    success: true,
    data: {
      funnel: funnelData,
      period: `${days} days`,
    },
  });
}));

export default router;