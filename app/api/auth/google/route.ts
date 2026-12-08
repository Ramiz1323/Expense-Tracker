import { NextRequest, NextResponse } from 'next/server';
import { configureGooglePassport, getGoogleCallbackUrl } from '@/lib/auth/passport';

export async function GET(request: NextRequest) {
  try {
    const passport = configureGooglePassport();
    const callbackURL = getGoogleCallbackUrl(request.url);

    const redirectUrl = await new Promise<string>((resolve, reject) => {
      const req = {
        method: 'GET',
        url: request.url,
        headers: Object.fromEntries(request.headers.entries()),
        query: Object.fromEntries(request.nextUrl.searchParams.entries()),
      };

      const res = {
        statusCode: 200,
        setHeader(name: string, value: string) {
          if (name.toLowerCase() === 'location') {
            resolve(value);
          }
        },
        redirect(statusOrUrl: number | string, maybeUrl?: string) {
          const target = typeof statusOrUrl === 'string' ? statusOrUrl : maybeUrl;
          if (target) {
            resolve(target);
          } else {
            reject(new Error('Missing redirect URL from Passport'));
          }
        },
        end() {
          // No-op fallback if passport calls end() after setting Location
        },
      };

      const authenticate = passport.authenticate('google', {
        scope: ['profile', 'email'],
        session: false,
        callbackURL,
      } as Parameters<typeof passport.authenticate>[1]);

      authenticate(req, res, (err: unknown) => {
        if (err) reject(err);
      });
    });

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error('Google OAuth init error:', error);
    const loginUrl = new URL('/auth/login?error=google_oauth_not_configured', request.url);
    return NextResponse.redirect(loginUrl);
  }
}
