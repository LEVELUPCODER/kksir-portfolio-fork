import React from 'react';

export const metadata = {
  title: 'Research Publications - International Journals, Conferences & Books',
  description: 'Comprehensive collection of research publications including international journal papers, conference proceedings, books, and book chapters. Explore cutting-edge research contributions in computer science, technology, and related fields.',
  keywords: [
    'research publications', 'international journals', 'conference papers', 
    'research papers', 'academic publications', 'scientific articles',
    'peer-reviewed journals', 'IEEE publications', 'ACM publications',
    'computer science research', 'technology research', 'academic research',
    'scholarly articles', 'research contributions', 'books', 'book chapters'
  ],
  authors: [{ name: 'Professor' }],
  openGraph: {
    title: 'Research Publications - International Journals, Conferences & Books',
    description: 'Explore research publications including international journal papers, conference proceedings, books, and book chapters in computer science and technology.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Professor Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Research Publications - Professor Portfolio',
    description: 'International journals, conference papers, books, and scholarly research contributions.',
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
    canonical: '/pages/ResearchPublications',
  },
};

export default function ResearchPublicationsLayout({ children }) {
  return <>{children}</>;
}