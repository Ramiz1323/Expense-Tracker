import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { connectDB } from '@/lib/mongodb/db';
import { User, IUser } from '@/lib/mongodb/models/User';

const globalForPassport = globalThis as typeof globalThis & {
  __googlePassportConfigured?: boolean;
};

export function configureGooglePassport() {
  if (globalForPassport.__googlePassportConfigured) {
    return passport;
  }

  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientID || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in environment variables');
  }

  const defaultCallbackURL =
    process.env.GOOGLE_CALLBACK_URL ||
    `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/google/callback`;

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL: defaultCallbackURL,
      },
      async (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
        try {
          await connectDB();

          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) {
            return done(new Error('No email returned from Google account'));
          }

          const fullName = profile.displayName || email.split('@')[0] || 'User';
          const avatarUrl = profile.photos?.[0]?.value;
          const googleId = profile.id;

          let user: IUser | null = await User.findOne({
            $or: [{ googleId }, { email }],
          });

          if (user) {
            let needsSave = false;
            if (!user.googleId) {
              user.googleId = googleId;
              needsSave = true;
            }
            if (!user.avatarUrl && avatarUrl) {
              user.avatarUrl = avatarUrl;
              needsSave = true;
            }
            if (needsSave) {
              await user.save();
            }
          } else {
            user = await User.create({
              email,
              fullName,
              googleId,
              avatarUrl,
              authProvider: 'google',
            });
          }

          return done(null, user as unknown as Express.User);
        } catch (error) {
          return done(error as Error);
        }
      }
    )
  );

  globalForPassport.__googlePassportConfigured = true;
  return passport;
}

export function getGoogleCallbackUrl(requestUrl: string): string {
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  const url = new URL(requestUrl);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  return `${baseUrl.replace(/\/$/, '')}/api/auth/google/callback`;
}
