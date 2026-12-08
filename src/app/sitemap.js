import connectDB from '@/utils/db';
import { ResearchPaper } from '@/models/models';
import { SITE_URL } from '@/utils/siteUrl';

const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID || '67ed468b5b281d81f91a0a78';

// Rebuild the sitemap at most once a day, so new papers show up without a redeploy.
export const revalidate = 86400;

export default async function sitemap() {
  const baseUrl = SITE_URL;

  // Research papers, read straight from the database (the same papers
  // /api/research-papers lists). Fetching the site's own API needed
  // NEXT_PUBLIC_BASE_URL and silently returned none without it.
  let researchPapers = [];
  try {
    if (await connectDB()) {
      researchPapers = await ResearchPaper.find({ userId: DEFAULT_USER_ID }, { _id: 1, updatedAt: 1 }).lean();
    }
  } catch (error) {
    console.error('Error fetching research papers for sitemap:', error);
    // Continue with empty array if the database is unavailable
  }

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/pages/Blogs`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pages/ResearchPublications`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pages/ResearchArea`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pages/Gallery/VideoGallery`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pages/Gallery/PhotoGallery`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pages/Students`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pages/Teachings`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pages/Awards`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pages/Conferences`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pages/OpinionPieces`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/pages/FundedProjects`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/pages/Responsibilities`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/pages/Contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.8,
    },
  ];

  // Dynamic research paper pages
  const paperPages = researchPapers.map((paper) => ({
    url: `${baseUrl}/pages/ResearchPublications/${paper._id}`,
    lastModified: paper.updatedAt ? new Date(paper.updatedAt) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticPages, ...paperPages];
}
