// Database seeding script for development and testing
import { PrismaClient, LearningType, SkillLevel, TimePreference } from '../src/generated/prisma';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.adminUser.upsert({
    where: { email: 'admin@learningplatform.com' },
    update: {},
    create: {
      email: 'admin@learningplatform.com',
      password: hashedPassword,
      name: 'Platform Admin',
      role: 'admin',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create sample mentors
  const mentors = await Promise.all([
    prisma.mentor.upsert({
      where: { id: 'mentor-1' },
      update: {},
      create: {
        id: 'mentor-1',
        name: 'Dr. Priya Sharma',
        title: 'AI Research Scientist',
        institution: 'IIT Delhi',
        expertise: ['Machine Learning', 'Deep Learning', 'Computer Vision', 'Python'],
        rating: 4.9,
        bio: 'PhD in AI from IIT Delhi with 8+ years of research experience in computer vision and deep learning. Published 25+ papers in top-tier conferences.',
        calendlyUrl: 'https://calendly.com/priya-sharma',
      },
    }),
    prisma.mentor.upsert({
      where: { id: 'mentor-2' },
      update: {},
      create: {
        id: 'mentor-2',
        name: 'Arjun Patel',
        title: 'Senior ML Engineer',
        institution: 'Google',
        expertise: ['Natural Language Processing', 'TensorFlow', 'MLOps', 'Data Science'],
        rating: 4.8,
        bio: 'Senior ML Engineer at Google with expertise in NLP and production ML systems. Former researcher at Microsoft Research.',
        calendlyUrl: 'https://calendly.com/arjun-patel',
      },
    }),
    prisma.mentor.upsert({
      where: { id: 'mentor-3' },
      update: {},
      create: {
        id: 'mentor-3',
        name: 'Sneha Reddy',
        title: 'Data Science Lead',
        institution: 'IIT Bombay',
        expertise: ['Data Science', 'Statistics', 'R', 'Python', 'Business Analytics'],
        rating: 4.7,
        bio: 'Data Science Lead with 6+ years of experience in building data-driven products. Expert in statistical modeling and business analytics.',
        calendlyUrl: 'https://calendly.com/sneha-reddy',
      },
    }),
    prisma.mentor.upsert({
      where: { id: 'mentor-4' },
      update: {},
      create: {
        id: 'mentor-4',
        name: 'Rahul Kumar',
        title: 'Full Stack Developer',
        institution: 'IIIT Hyderabad',
        expertise: ['React', 'Node.js', 'System Design', 'AWS', 'DevOps'],
        rating: 4.6,
        bio: 'Full Stack Developer with expertise in modern web technologies and cloud architecture. Mentor for 100+ students in web development.',
        calendlyUrl: 'https://calendly.com/rahul-kumar',
      },
    }),
  ]);
  console.log(`✅ Created ${mentors.length} mentors`);

  // Create sample students
  const students = await Promise.all([
    prisma.student.upsert({
      where: { email: 'student1@example.com' },
      update: {},
      create: {
        fullName: 'Ananya Singh',
        email: 'student1@example.com',
        phone: '+919876543210',
        whatsapp: '+919876543210',
      },
    }),
    prisma.student.upsert({
      where: { email: 'student2@example.com' },
      update: {},
      create: {
        fullName: 'Vikram Gupta',
        email: 'student2@example.com',
        phone: '+919876543211',
        whatsapp: '+919876543211',
      },
    }),
  ]);
  console.log(`✅ Created ${students.length} students`);

  // Create sample learning requests
  const requests = await Promise.all([
    prisma.learningRequest.create({
      data: {
        studentId: students[0].id,
        type: LearningType.ONE_ON_ONE,
        description: 'I need help understanding deep learning concepts and implementing neural networks from scratch.',
        skillLevel: SkillLevel.INTERMEDIATE,
        institution: 'Delhi University',
        preferredTime: TimePreference.EVENING,
        assignedMentorId: mentors[0].id,
      },
    }),
    prisma.learningRequest.create({
      data: {
        studentId: students[1].id,
        type: LearningType.PROJECT_GUIDANCE,
        description: 'Working on a sentiment analysis project and need guidance on model selection and evaluation.',
        skillLevel: SkillLevel.BEGINNER,
        institution: 'Mumbai University',
        preferredTime: TimePreference.FLEXIBLE,
      },
    }),
  ]);
  console.log(`✅ Created ${requests.length} learning requests`);

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error during seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });