import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request) {
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    // Content APIs: anyone can read (GET), only the admin can change.
    const protectedRoutes = [
      '/api/user',
      '/api/posts',
      '/api/research-papers',
      '/api/conferences',
      '/api/awards',
      '/api/funded-projects',
      '/api/students',
      '/api/teaching-experiences',
      '/api/videos',
      '/api/video-events',
      '/api/photos',
      '/api/photo-events',
      '/api/opinion-pieces',
      '/api/cloudFlare'
    ];

    // Matches the route itself and anything under it, but not other routes
    // that merely start with the same letters (/api/photos vs /api/photo-events).
    const isUnder = (route) => pathname === route || pathname.startsWith(`${route}/`);
    const isRead = request.method === 'GET' || request.method === 'HEAD';

    // Meeting requests hold visitors' names, emails and messages: visitors may
    // only submit one (POST from the Contact page); reading and managing them
    // is admin-only.
    const isMeetingRequests = isUnder('/api/meeting-requests');
    const isPublicMeetingSubmit = pathname === '/api/meeting-requests' && request.method === 'POST';

    const needsAdmin = isMeetingRequests
      ? !isPublicMeetingSubmit
      : protectedRoutes.some(isUnder) && !isRead;

    if (needsAdmin) {
      const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET
      });

      if (!token) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 401 }
        );
      }
    }
  }

  if (pathname.startsWith('/admin')) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET
    });

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/api/:path*',
    '/admin/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
