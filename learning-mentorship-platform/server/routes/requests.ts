// Learning request routes
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../../src/lib/prisma';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateAdmin, optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { LearningType, SkillLevel, TimePreference, RequestStatus } from '../../src/generated/prisma';

const router = Router();

// Submit a new learning request
router.post('/', [
  body('fullName').trim().isLength({ min: 2, max: 255 }),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional().isMobilePhone('any'),
  body('whatsapp').optional().isMobilePhone('any'),
  body('type').isIn(Object.values(LearningType)),
  body('description').trim().isLength({ min: 10, max: 2000 }),
  body('skillLevel').isIn(Object.values(SkillLevel)),
  body('institution').optional().trim().isLength({ max: 255 }),
  body('preferredTime').isIn(Object.values(TimePreference)),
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

  const {
    fullName,
    email,
    phone,
    whatsapp,
    type,
    description,
    skillLevel,
    institution,
    preferredTime,
  } = req.body;

  // Check for duplicate requests (same email and similar description within 24 hours)
  const recentRequest = await prisma.learningRequest.findFirst({
    where: {
      student: { email },
      createdAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
      },
    },
  });

  if (recentRequest) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_REQUEST',
        message: 'You have already submitted a request in the last 24 hours. Please wait before submitting another request.',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Create or find student
  const student = await prisma.student.upsert({
    where: { email },
    update: {
      fullName,
      phone,
      whatsapp,
    },
    create: {
      fullName,
      email,
      phone,
      whatsapp,
    },
  });

  // Create learning request
  const learningRequest = await prisma.learningRequest.create({
    data: {
      studentId: student.id,
      type,
      description,
      skillLevel,
      institution,
      preferredTime,
    },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          whatsapp: true,
        },
      },
    },
  });

  // TODO: Trigger notifications (email and WhatsApp)
  // This will be implemented in the next task

  res.status(201).json({
    success: true,
    data: {
      id: learningRequest.id,
      message: 'Your learning request has been submitted successfully! We will get back to you within 24 hours.',
      estimatedResponseTime: '24 hours',
      request: learningRequest,
    },
  });
}));

// Get all requests (admin only)
router.get('/', authenticateAdmin, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as RequestStatus;
  const type = req.query.type as LearningType;

  const where: any = {};
  if (status) where.status = status;
  if (type) where.type = type;

  const [requests, total] = await Promise.all([
    prisma.learningRequest.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            whatsapp: true,
          },
        },
        assignedMentor: {
          select: {
            id: true,
            name: true,
            title: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.learningRequest.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
}));

// Get request by ID
router.get('/:id', optionalAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  const request = await prisma.learningRequest.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          whatsapp: true,
        },
      },
      assignedMentor: {
        select: {
          id: true,
          name: true,
          title: true,
          institution: true,
          expertise: true,
          rating: true,
        },
      },
      attachments: true,
    },
  });

  if (!request) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Learning request not found',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // If not admin, only allow access to own requests (by email verification)
  if (!req.user) {
    // For public access, return limited information
    res.json({
      success: true,
      data: {
        id: request.id,
        type: request.type,
        status: request.status,
        createdAt: request.createdAt,
        assignedMentor: request.assignedMentor ? {
          name: request.assignedMentor.name,
          title: request.assignedMentor.title,
        } : null,
      },
    });
  } else {
    // Admin access - return full information
    res.json({
      success: true,
      data: request,
    });
  }
}));

// Update request status (admin only)
router.put('/:id/status', authenticateAdmin, [
  body('status').isIn(Object.values(RequestStatus)),
  body('assignedMentorId').optional().isString(),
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
  const { status, assignedMentorId } = req.body;

  // Verify mentor exists if assigning
  if (assignedMentorId) {
    const mentor = await prisma.mentor.findUnique({
      where: { id: assignedMentorId },
    });

    if (!mentor) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'MENTOR_NOT_FOUND',
          message: 'Assigned mentor not found',
          timestamp: new Date().toISOString(),
        },
      });
    }
  }

  const updatedRequest = await prisma.learningRequest.update({
    where: { id },
    data: {
      status,
      assignedMentorId,
    },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      assignedMentor: {
        select: {
          id: true,
          name: true,
          title: true,
        },
      },
    },
  });

  res.json({
    success: true,
    data: updatedRequest,
  });
}));

export default router;