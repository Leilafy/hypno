import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './navigation';
import { getToken } from 'next-auth/jwt';

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if it's an admin path
  const segments = pathname.split('/');
  
  // Normalize segments to find if /admin is target
  let hasLocale = false;
  let possibleLocale = segments[1];
  if (possibleLocale && ['tr', 'en', 'ru'].includes(possibleLocale)) {
    hasLocale = true;
  }
  
  const adminIndex = hasLocale ? 2 : 1;
  const isAdminRoute = segments[adminIndex] === 'admin';
  const isLoginRoute = segments[adminIndex] === 'admin' && segments[adminIndex + 1] === 'login';

  if (isAdminRoute && !isLoginRoute) {
    // Check NextAuth token
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token) {
      let locale = 'tr';
      if (hasLocale) {
        locale = possibleLocale;
      } else {
        const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
        if (cookieLocale && ['tr', 'en', 'ru'].includes(cookieLocale)) {
          locale = cookieLocale;
        }
      }
      
      const loginUrl = new URL(`/${locale}/admin/login`, request.url);
      loginUrl.searchParams.set('callbackUrl', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Run internationalization routing
  return intlMiddleware(request);
}

export const config = {
  // Skip API routes, static files, uploads, and assets
  matcher: ['/((?!api|_next/static|_next/image|uploads|favicon.ico|.*\\..*).*)']
};
