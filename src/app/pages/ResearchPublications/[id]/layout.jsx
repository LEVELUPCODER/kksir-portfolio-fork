

import connectDB from '@/utils/db'
import { ResearchPaper } from '@/models/models'

const NOT_FOUND = {
  title: 'Research Paper Not Found',
  description: 'The requested research paper could not be found.'
}

// Page title, description and link previews for each research paper.
// Reads the paper straight from the database: fetching this site's own API
// needed NEXT_PUBLIC_BASE_URL, and without it every paper was titled
// "Research Paper".
export async function generateMetadata(props) {
  try {
    // FIX: Await the params object (Next.js 15 requirement)
    const params = await props.params;
    const { id } = params;

    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NOT_FOUND
    }

    await connectDB()
    const paper = await ResearchPaper.findById(id).lean()

    if (!paper) {
      return NOT_FOUND
    }

    // Create metadata based on paper data
    const title = `${paper.title} - Research Publication`
    const description = paper.description
      ? paper.description.slice(0, 160) + '...'
      : `${paper.category} published in ${paper.journalOrConference || 'academic publication'}.`

    const authors = paper.authors?.join(', ') || 'Professor'
    const publishYear = paper.publishedAt
      ? new Date(paper.publishedAt).getFullYear()
      : new Date().getFullYear()

    const keywords = [
      ...(paper.authors || []),
      paper.category,
      paper.journalOrConference,
      'research paper',
      'academic publication',
      'scientific article',
      publishYear.toString()
    ].filter(Boolean)

    return {
      title,
      description,
      keywords,
      authors: paper.authors?.map(name => ({ name })) || [{ name: 'Professor' }],
      openGraph: {
        title,
        description,
        type: 'article',
        locale: 'en_US',
        siteName: 'Professor Portfolio',
        publishedTime: paper.publishedAt ? new Date(paper.publishedAt).toISOString() : undefined,
        authors: paper.authors,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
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
        canonical: `/pages/ResearchPublications/${id}`,
      },
    }
  } catch (error) {
    console.error('Error generating metadata:', error)
    return {
      title: 'Research Paper',
      description: 'View research paper details and publication information.'
    }
  }
}

export default function ResearchPaperLayout({ children }) {
  return children
}