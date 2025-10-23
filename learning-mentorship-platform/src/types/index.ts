// Core types for the Learning Mentorship Platform

export interface CTAButton {
  text: string;
  href: string;
  variant: 'primary' | 'secondary';
  onClick?: () => void;
}

export interface TestimonialProps {
  id: string;
  name: string;
  university: string;
  rating: number;
  content: string;
  avatar: string;
  universityLogo: string;
}

export interface TimelineStep {
  step: number;
  title: string;
  description: string;
  icon: string;
  animation: string;
}

export enum LearningType {
  ONE_ON_ONE = '1-1 Learning',
  PROJECT_GUIDANCE = 'Project Guidance',
  MENTORSHIP = 'Mentorship',
  COURSE_HELP = 'Course Help',
}

export enum SkillLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export enum TimePreference {
  MORNING = 'Morning',
  EVENING = 'Evening',
  FLEXIBLE = 'Flexible',
}

export interface LearningRequestFormData {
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

export interface MentorProfile {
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

export interface LearningPath {
  id: string;
  type: LearningType;
  title: string;
  description: string;
  example: string;
  icon: string;
}

export interface APIError {
  code: string;
  message: string;
  details?: unknown;
  timestamp: string;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: APIError;
}
