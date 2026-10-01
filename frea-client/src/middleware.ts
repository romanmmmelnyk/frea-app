import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ACCESS_TOKEN_COOKIE = 'accessToken';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  if (pathname.startsWith('/app')) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    
    if (!accessToken) {
      const signinUrl = new URL('/auth/signin', request.url);
      signinUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(signinUrl);
    }
  }
  
  if (pathname.startsWith('/auth') && pathname !== '/auth/signout') {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    
    if (accessToken) {
      return NextResponse.redirect(new URL('/app', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};
