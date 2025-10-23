import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ReactQueryProvider } from '@/lib/react-query';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Learn. Build. Get Mentored — 1-1 | AI/ML Learning Platform',
  description:
    'Personal guidance for AI, ML, and Computer Science learners. Connect with expert mentors from top universities for 1-1 learning, project guidance, and research mentorship.',
  keywords: [
    'AI learning',
    'ML mentorship',
    'computer science tutoring',
    'IIT mentors',
    'project guidance',
    'research mentorship',
  ],
  authors: [{ name: 'Learning Mentorship Platform' }],
  openGraph: {
    title: 'Learn. Build. Get Mentored — 1-1',
    description: 'Personal guidance for AI, ML, and Computer Science learners.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased`}>
        <ReactQueryProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#f1f5f9',
                border: '1px solid #334155',
              },
            }}
          />
        </ReactQueryProvider>
      </body>
    </html>
  );
}
