// The site's public address, for the sitemap and page metadata.
// NEXT_PUBLIC_BASE_URL wins if it is set; on Vercel, the production domain
// (VERCEL_PROJECT_PRODUCTION_URL, provided by Vercel) is used otherwise;
// locally it falls back to the dev server.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/+$/, '');
