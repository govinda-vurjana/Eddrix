# 🎓 1-1 Learning & Mentorship Platform

A modern, cinematic web platform that connects students with AI/ML and Computer Science mentors for personalized learning experiences.

## ✨ Features

- **Cinematic Landing Page** - Engaging hero section with video backgrounds and smooth animations
- **Smart Request Form** - Multi-step form with validation and file upload capabilities
- **Mentor Showcase** - Browse and connect with expert mentors from top universities
- **Real-time Notifications** - WhatsApp and email integration for instant communication
- **Responsive Design** - Optimized for all devices with modern UI/UX
- **Admin Dashboard** - Manage requests, mentors, and analytics

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React 19, TypeScript, Tailwind CSS
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **State Management**: TanStack Query (React Query)
- **Notifications**: React Hot Toast
- **Code Quality**: ESLint, Prettier, Husky

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd learning-mentorship-platform
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/                 # Next.js app directory
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   └── sections/       # Page sections (Hero, Testimonials, etc.)
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configurations
├── types/              # TypeScript type definitions
└── styles/             # Global styles
```

## 🎨 Design System

- **Colors**: Deep navy primary with blue/purple gradients
- **Typography**: Inter font family
- **Animations**: Smooth fade-ins, hover effects, and scroll animations
- **Layout**: Mobile-first responsive design

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## 🔧 Configuration

### Environment Variables

See `.env.example` for all required environment variables including:

- Database connection
- API keys for SendGrid, Twilio
- Calendly integration
- File upload settings

### Code Quality

The project includes:

- **ESLint** for code linting
- **Prettier** for code formatting
- **Husky** for pre-commit hooks
- **lint-staged** for staged file processing

## 🚀 Deployment

The application is optimized for deployment on:

- **Vercel** (recommended for frontend)
- **Railway/Heroku** (for backend services)
- **AWS S3** (for file storage)

## 📄 License

This project is private and proprietary.

## 🤝 Contributing

1. Follow the existing code style and conventions
2. Run tests and linting before committing
3. Use conventional commit messages
4. Ensure all features are responsive and accessible
