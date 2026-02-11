import React from 'react';

export const metadata = {
  title: 'Students Supervised - PhD, Masters & Bachelor - Professor Portfolio',
  description: 'Comprehensive list of PhD, Masters (MTech/MSc), and Bachelor (BTech/BE) students supervised by the professor. Explore their research topics, thesis work, projects, and academic achievements across various disciplines.',
  keywords: [
    'students', 'PhD students', 'masters students', 'bachelor students', 
    'research students', 'supervision', 'mentorship', 'doctoral students',
    'thesis supervision', 'MTech students', 'BTech students', 'academic guidance',
    'research supervision', 'postgraduate students', 'undergraduate projects'
  ],
  authors: [{ name: 'Professor' }],
  openGraph: {
    title: 'Students Supervised - PhD, Masters & Bachelor Students',
    description: 'Meet current and former students including PhD, Masters, and Bachelor students. Explore their research work, thesis topics, and academic achievements.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Professor Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Students Supervised - Professor Portfolio',
    description: 'PhD, Masters, and Bachelor students - Research supervision and academic mentorship.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: '/pages/Students',
  },
};

export default function StudentsLayout({
  children,
}) {
  return children;
}
