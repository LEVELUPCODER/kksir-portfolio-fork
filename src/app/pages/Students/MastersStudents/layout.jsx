export const metadata = {
  title: 'Masters Students - Professor Portfolio',
  description: 'Meet Masters students (MTech/MSc) supervised by the professor. Discover their research topics, thesis work, and academic contributions.',
  keywords: ['masters students', 'MTech students', 'MSc students', 'masters thesis', 'postgraduate students', 'masters supervision'],
  openGraph: {
    title: 'Masters Students - Professor Portfolio',
    description: 'Masters students and their research work under professional supervision.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Masters Students - Professor Portfolio',
    description: 'Masters students and their research work.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function MastersStudentsLayout({ children }) {
  return children
}
