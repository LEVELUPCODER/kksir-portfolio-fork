export const metadata = {
  title: 'Bachelor Students - Professor Portfolio',
  description: 'Explore Bachelor students (BTech/BE) supervised by the professor. View their final year projects, research work, and academic achievements.',
  keywords: ['bachelor students', 'BTech students', 'BE students', 'undergraduate students', 'final year projects', 'bachelor thesis'],
  openGraph: {
    title: 'Bachelor Students - Professor Portfolio',
    description: 'Bachelor students and their projects under professional supervision.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bachelor Students - Professor Portfolio',
    description: 'Bachelor students and their projects.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function BachelorStudentsLayout({ children }) {
  return children
}
