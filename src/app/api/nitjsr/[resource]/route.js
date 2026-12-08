import { NextResponse } from 'next/server';

// Reads the professor's data from the NIT Jamshedpur website on the server.
// Browsers can't fetch it directly: nitjsr.ac.in sends no CORS headers, so
// requests from this site are blocked and the pages showed nothing.

const BASE = 'https://www.nitjsr.ac.in/backend/api';
const FACULTY_ID = 'CS103';
const ONE_HOUR = 3600;

// Only these NIT JSR endpoints can be reached through this route.
const RESOURCES = {
  courses: 'faculty_course',
  faculty: 'people/faculty',
  members: 'members',
  publications: 'publications',
  research: 'research',
  responsibilities: 'people/responsibility',
};

async function getJson(path, id) {
  const res = await fetch(`${BASE}/${path}?id=${encodeURIComponent(id)}`, {
    next: { revalidate: ONE_HOUR },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`NIT JSR ${path} responded ${res.status}`);
  return res.json();
}

// The publication list leaves out each item's abstract (`info`) and image,
// so fetch every item's details here instead of once per item in the browser.
async function getPublications() {
  const list = await getJson(RESOURCES.publications, FACULTY_ID);
  const items = Array.isArray(list?.result) ? list.result : [];
  const result = await Promise.all(
    items.map(async (item) => {
      try {
        const view = await getJson('publications/view', item.id);
        return view?.result ? { ...item, ...view.result } : item;
      } catch {
        return item;
      }
    })
  );
  return { ...list, result };
}

export async function GET(request, { params }) {
  const { resource } = await params;
  if (!Object.hasOwn(RESOURCES, resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  try {
    const data = resource === 'publications'
      ? await getPublications()
      : await getJson(RESOURCES[resource], FACULTY_ID);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': `public, s-maxage=${ONE_HOUR}, stale-while-revalidate=86400` },
    });
  } catch (error) {
    console.error(`Error fetching ${resource} from NIT JSR:`, error);
    return NextResponse.json(
      { error: 'Could not load data from the NIT Jamshedpur website' },
      { status: 502 }
    );
  }
}
