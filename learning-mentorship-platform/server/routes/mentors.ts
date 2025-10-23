// Mentor management routes
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../../src/lib/prisma';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Get all mentors (public endpoint with filtering)
router.get('/', asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const expertise = req.query.expertise as string;
  const availability = req.query.availability === 'true';
  const minRating = parseFloat(req.query.rating as string) || 0;

  const where: any = {
    isAvailable: availability || undefined,
    rating: minRating > 0 ? { gte: minRating } : undefined,
  };

  // Filter by expertise
  if (expertise) {
    const expertiseArray = expertise.split(',').map(e => e.trim());
    where.expertise = {
      hasSome: expertiseArray,
    };
  }

  const [mentors, total] = await Promise.all([
    prisma.mentor.findMany({
      where,
      select: {
        id: true,
        name: true,
        title: true,
        institution: true,
        expertise: true,
        rating: true,
        avatarUrl: true,
        bio: true,
        isAvailable: true,
        calendlyUrl: true,
      },
      orderBy: [
        { rating: 'desc' },
        { name: 'asc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.mentor.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      mentors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
}));

// Get mentor by ID (public endpoint)
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const mentor = await prisma.mentor.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      title: true,
      institution: true,
      expertise: true,
      rating: true,
      avatarUrl: true,
      bio: true,
      isAvailable: true,
      calendlyUrl: true,
      createdAt: true,
    },
  });

  if (!mentor) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Mentor not found',
        timestamp: new Date().toISOString(),
      },
    });
  }

  res.json({
    success: true,
    data: mentor,
  });
}));

// Book demo session with mentor
router.post('/:id/book', [
  body('studentEmail').isEmail().normalizeEmail(),
  body('studentName').trim().isLength({ min: 2, max: 255 }),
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

  const { id } = req.params;
  const { studentEmail, studentName } = req.body;

  // Verify mentor exists and is available
  const mentor = await prisma.mentor.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      isAvailable: true,
      calendlyUrl: true,
    },
  });

  if (!mentor) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Mentor not found',
        timestamp: new Date().toISOString(),
      },
    });
  }

  if (!mentor.isAvailable) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MENTOR_UNAVAILABLE',
        message: 'This mentor is currently unavailable for bookings',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Check for existing booking in the last 7 days
  const existingBooking = await prisma.demoBooking.findFirst({
    where: {
      mentorId: id,
      studentEmail,
      createdAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      },
    },
  });

  if (existingBooking) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_BOOKING',
        message: 'You have already booked a demo with this mentor recently. Please wait before booking again.',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Create demo booking record
  const booking = await prisma.demoBooking.create({
    data: {
      mentorId: id,
      studentEmail,
      studentName,
      bookingUrl: mentor.calendlyUrl || `https://calendly.com/${mentor.name.toLowerCase().replace(/\s+/g, '-')}`,
    },
  });

  // TODO: Send confirmation emails and WhatsApp messages
  // This will be implemented in the notification system

  res.status(201).json({
    success: true,
    data: {
      bookingId: booking.id,
      bookingUrl: booking.bookingUrl,
      message: `Demo session booking initiated with ${mentor.name}. Please complete the booking using the provided link.`,
    },
  });
}));

// Create new mentor (admin only)
router.post('/', authenticateAdmin, [
  body('name').trim().isLength({ min: 2, max: 255 }),
  body('title').optional().trim().isLength({ max: 255 }),
  body('institution').optional().trim().isLength({ max: 255 }),
  body('expertise').isArray().custom((value) => {
    return value.every((item: any) => typeof item === 'string' && item.trim().length > 0);
  }),
  body('bio').optional().trim().isLength({ max: 2000 }),
  body('avatarUrl').optional().isURL(),
  body('calendlyUrl').optional().isURL(),
], asyncHandler(async (req: AuthenticatedRequest, res) => {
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

  const mentor = await prisma.mentor.create({
    data: req.body,
  });

  res.status(201).json({
    success: true,
    data: mentor,
  });
}));

// Update mentor (admin only)
router.put('/:id', authenticateAdmin, [
  body('name').optional().trim().isLength({ min: 2, max: 255 }),
  body('title').optional().trim().isLength({ max: 255 }),
  body('institution').optional().trim().isLength({ max: 255 }),
  body('expertise').optional().isArray(),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
  body('bio').optional().trim().isLength({ max: 2000 }),
  body('avatarUrl').optional().isURL(),
  body('calendlyUrl').optional().isURL(),
  body('isAvailable').optional().isBoolean(),
], asyncHandler(async (req: AuthenticatedRequest, res) => {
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

  const { id } = req.params;

  const mentor = await prisma.mentor.update({
    where: { id },
    data: req.body,
  });

  res.json({
    success: true,
    data: mentor,
  });
}));

// Delete mentor (admin only)
router.delete('/:id', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  await prisma.mentor.delete({
    where: { id },
  });

  res.json({
    success: true,
    data: {
      message: 'Mentor deleted successfully',
    },
  });
}));

export default router;