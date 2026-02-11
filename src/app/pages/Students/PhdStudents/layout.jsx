export const metadata = {
  title: 'PhD Students - Professor Portfolio',
  description: 'Explore PhD students supervised by the professor. Learn about their doctoral research topics, thesis work, and academic achievements in various fields.',
  keywords: ['PhD students', 'doctoral students', 'PhD supervision', 'research scholars', 'doctorate', 'thesis supervision'],
  openGraph: {
    title: 'PhD Students - Professor Portfolio',
    description: 'Doctoral students and their research work under professional supervision.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PhD Students - Professor Portfolio',
    description: 'Doctoral students and their research work.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function PhdStudentsLayout({ children }) {
  return children
}
