import { NextRequest, NextResponse } from 'next/server';
import { configureGooglePassport, getGoogleCallbackUrl } from '@/lib/auth/passport';
import { generateToken } from '@/lib/auth/jwt';
import { IUser } from '@/lib/mongodb/models/User';

export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const cleanBase = baseUrl.replace(/\/$/, '');

  try {
    const passport = configureGooglePassport();
    const callbackURL = getGoogleCallbackUrl(request.url);

    const user = await new Promise<IUser>((resolve, reject) => {
      const req = {
        method: 'GET',
        url: request.url,
        headers: Object.fromEntries(request.headers.entries()),
        query: Object.fromEntries(request.nextUrl.searchParams.entries()),
      };

      const res = {
        statusCode: 200,
        setHeader() {},
        redirect(statusOrUrl: number | string, maybeUrl?: string) {
          const target = typeof statusOrUrl === 'string' ? statusOrUrl : maybeUrl;
          reject(new Error(`Unexpected redirect during callback: ${target}`));
        },
        end() {},
      };

      const authenticate = passport.authenticate(
        'google',
        {
          session: false,
          callbackURL,
        } as Parameters<typeof passport.authenticate>[1],
        (err: unknown, authenticatedUser: IUser | false) => {
          if (err) {
            return reject(err);
          }
          if (!authenticatedUser) {
            return reject(new Error('Google authentication failed'));
          }
          return resolve(authenticatedUser);
        }
      );

      authenticate(req, res, (err: unknown) => {
        if (err) reject(err);
      });
    });

    const token = generateToken(
      String(user._id),
      user.email,
      user.role,
      user.fullName
    );

    const response = NextResponse.redirect(`${cleanBase}/dashboard`);
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    return NextResponse.redirect(`${cleanBase}/auth/login?error=google_auth_failed`);
  }
}
