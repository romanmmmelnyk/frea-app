import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Cookie name for access token
const ACCESS_TOKEN_COOKIE = 'accessToken';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the route is protected (starts with /app)
  if (pathname.startsWith('/app')) {
    // Get the access token from cookies
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    
    // If no access token, redirect to signin
    if (!accessToken) {
      const signinUrl = new URL('/auth/signin', request.url);
      // Add the original URL as a redirect parameter
      signinUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(signinUrl);
    }
  }
  
  // Check if user is trying to access auth pages while already authenticated
  if (pathname.startsWith('/auth') && pathname !== '/auth/signout') {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    
    // If user is already authenticated, redirect to app
    if (accessToken) {
      return NextResponse.redirect(new URL('/app', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};
