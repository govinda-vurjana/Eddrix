# Design Document

## Overview

The 1-1 Learning & Mentorship Platform is designed as a modern, cinematic web application that prioritizes user experience and conversion optimization. The platform follows a single-page application (SPA) architecture with server-side rendering for SEO optimization, featuring smooth animations, responsive design, and multiple integration points for lead management and communication.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Frontend - React/Next.js] --> B[API Gateway]
    B --> C[Backend Services]
    C --> D[Database - PostgreSQL]
    C --> E[File Storage - AWS S3]
    C --> F[Email Service - SendGrid]
    C --> G[WhatsApp API - Twilio]
    C --> H[Calendar Integration - Calendly API]
    C --> I[CRM Integration - Google Sheets/Notion]
    
    J[Admin Dashboard] --> B
    K[Analytics - Google Analytics] --> A
```

### Technology Stack

**Frontend:**
- React 18 with Next.js 14 for SSR/SSG
- TypeScript for type safety
- Tailwind CSS for styling
- Framer Motion for animations
- React Hook Form for form management
- React Query for data fetching

**Backend:**
- Node.js with Express.js
- TypeScript
- PostgreSQL with Prisma ORM
- Redis for caching
- JWT for authentication (admin)

**Infrastructure:**
- Vercel for frontend deployment
- Railway/Heroku for backend
- AWS S3 for file storage
- CloudFlare for CDN

## Components and Interfaces

### 1. Landing Page Components

#### Hero Section Component
```typescript
interface HeroSectionProps {
  backgroundVideo: string;
  title: string;
  subtitle: string;
  primaryCTA: CTAButton;
  secondaryCTA: CTAButton;
}
```

**Features:**
- Lazy-loaded background video with fallback image
- Responsive text scaling
- Smooth scroll-to-section on CTA clicks
- Performance optimized video loading

#### Testimonials Carousel Component
```typescript
interface TestimonialProps {
  id: string;
  name: string;
  university: string;
  rating: number;
  content: string;
  avatar: string;
  universityLogo: string;
}

interface TestimonialsCarouselProps {
  testimonials: TestimonialProps[];
  autoPlay: boolean;
  interval: number;
}
```

**Features:**
- Auto-rotating carousel with pause on hover
- Swipe gestures for mobile
- University logo integration
- Star rating display

#### How It Works Timeline Component
```typescript
interface TimelineStep {
  step: number;
  title: string;
  description: string;
  icon: string;
  animation: string;
}
```

**Features:**
- Horizontal timeline with scroll animations
- Icon animations on viewport entry
- Progressive disclosure of steps
- Mobile-optimized vertical layout

### 2. Request Form Components

#### Multi-Step Form Component
```typescript
interface FormData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    whatsapp?: string;
  };
  learningDetails: {
    type: LearningType;
    description: string;
    skillLevel: SkillLevel;
    institution?: string;
    preferredTime: TimePreference;
  };
  attachments?: File[];
}

enum LearningType {
  ONE_ON_ONE = "1-1 Learning",
  PROJECT_GUIDANCE = "Project Guidance",
  MENTORSHIP = "Mentorship",
  COURSE_HELP = "Course Help"
}
```

**Features:**
- Real-time validation with error states
- Progress indicator
- Auto-save to localStorage
- File upload with drag-and-drop
- Smart form pre-filling based on referrer

#### Form Validation System
- Email format validation
- Phone number format validation (Indian numbers)
- File type and size restrictions
- Required field validation with custom messages
- Async validation for duplicate submissions

### 3. Mentor Showcase Components

#### Mentor Card Component
```typescript
interface MentorProfile {
  id: string;
  name: string;
  title: string;
  institution: string;
  expertise: string[];
  rating: number;
  avatar: string;
  bio: string;
  availability: boolean;
}
```

**Features:**
- Hover effects with profile expansion
- Expertise tag filtering
- Availability status indicators
- Direct booking integration

### 4. Backend API Design

#### Core API Endpoints

```typescript
// Student Request Management
POST /api/requests - Submit new learning request
GET /api/requests/:id - Get request details
PUT /api/requests/:id/status - Update request status

// Mentor Management
GET /api/mentors - Get available mentors
GET /api/mentors/:id - Get mentor details
POST /api/mentors/:id/book - Book demo session

// Communication
POST /api/notifications/whatsapp - Send WhatsApp message
POST /api/notifications/email - Send email notification

// Analytics
POST /api/analytics/events - Track user events
GET /api/analytics/dashboard - Admin analytics
```

#### Database Schema

```sql
-- Students table
CREATE TABLE students (
  id UUID PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Learning requests table
CREATE TABLE learning_requests (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id),
  type VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  skill_level VARCHAR(20) NOT NULL,
  institution VARCHAR(255),
  preferred_time VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  assigned_mentor_id UUID,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mentors table
CREATE TABLE mentors (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  institution VARCHAR(255),
  expertise TEXT[],
  rating DECIMAL(2,1),
  avatar_url VARCHAR(500),
  bio TEXT,
  is_available BOOLEAN DEFAULT true
);
```

## Data Models

### Request Processing Flow

```mermaid
sequenceDiagram
    participant S as Student
    participant F as Frontend
    participant A as API
    participant D as Database
    participant N as Notification Service
    participant C as CRM/Admin

    S->>F: Submit Request Form
    F->>A: POST /api/requests
    A->>D: Store Request Data
    A->>N: Trigger Notifications
    N->>S: Send Confirmation (Email/WhatsApp)
    N->>C: Alert Admin/Agent
    A->>F: Return Success Response
    F->>S: Show Confirmation Message
```

### Mentor Matching Logic

```typescript
interface MatchingCriteria {
  learningType: LearningType;
  skillLevel: SkillLevel;
  expertise: string[];
  availability: boolean;
  preferredTime?: TimePreference;
}

class MentorMatcher {
  async findBestMatch(request: LearningRequest): Promise<MentorProfile[]> {
    // Algorithm considers:
    // 1. Expertise alignment (weighted 40%)
    // 2. Availability (weighted 30%)
    // 3. Rating and reviews (weighted 20%)
    // 4. Time zone compatibility (weighted 10%)
  }
}
```

## Error Handling

### Frontend Error Handling
- Global error boundary for React components
- Form validation with user-friendly messages
- Network error handling with retry mechanisms
- Loading states for all async operations
- Graceful degradation for video/animation failures

### Backend Error Handling
```typescript
interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Error response format
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "Please provide a valid email address",
    details: { field: "email" },
    timestamp: "2025-01-24T10:30:00Z"
  }
}
```

### Error Categories
- **Validation Errors**: Form field validation failures
- **Network Errors**: API connectivity issues
- **Authentication Errors**: Admin access failures
- **Rate Limiting**: Too many requests from same IP
- **Server Errors**: Internal server failures

## Testing Strategy

### Frontend Testing
- **Unit Tests**: Component testing with React Testing Library
- **Integration Tests**: Form submission flows and API integration
- **E2E Tests**: Complete user journeys with Playwright
- **Visual Regression Tests**: Screenshot comparison for UI consistency
- **Performance Tests**: Core Web Vitals monitoring

### Backend Testing
- **Unit Tests**: Individual function and service testing
- **Integration Tests**: Database operations and external API calls
- **Load Tests**: Request handling under high traffic
- **Security Tests**: Input validation and SQL injection prevention

### Test Coverage Goals
- Frontend: 80% code coverage
- Backend: 85% code coverage
- Critical paths: 100% coverage (form submission, mentor matching)

### Performance Requirements
- **Page Load Time**: < 3 seconds on 3G connection
- **First Contentful Paint**: < 1.5 seconds
- **Largest Contentful Paint**: < 2.5 seconds
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 4 seconds

### Accessibility Standards
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility
- Color contrast ratios > 4.5:1
- Alt text for all images and icons

### Security Measures
- Input sanitization and validation
- Rate limiting on form submissions
- HTTPS enforcement
- Content Security Policy headers
- XSS and CSRF protection
- File upload security scanning