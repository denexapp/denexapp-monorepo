import crypto from 'node:crypto';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { getAuthenticatorName, passkey } from '@better-auth/passkey';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { pickRandomFunnyName, sanitizeDisplayName } from '@/lib/funny-names';

function resolveBaseURL(): string | undefined {
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL;
  }
  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const vercelHost = process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  if (vercelHost) {
    return `https://${vercelHost}`;
  }
  return undefined;
}

export const auth = betterAuth({
  appName: 'BorderTracker',
  baseURL: resolveBaseURL(),
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  plugins: [
    passkey({
      rpName: 'BorderTracker',
      authenticatorSelection: {
        residentKey: 'required',
        userVerification: 'preferred',
      },
      registration: {
        requireSession: false,
        resolveUser: async ({ context }) => {
          const ephemeralId = crypto.randomUUID();
          const label = sanitizeDisplayName(context) ?? pickRandomFunnyName();
          return {
            id: ephemeralId,
            name: label,
            displayName: label,
          };
        },
        afterVerification: async ({ ctx, verification, user }) => {
          const authenticatorName = getAuthenticatorName(verification.registrationInfo?.aaguid);
          const existingUser = await ctx.context.internalAdapter.findUserById(user.id);

          if (existingUser) {
            return authenticatorName ? { name: authenticatorName } : undefined;
          }

          const createdUser = await ctx.context.internalAdapter.createUser(
            {
              name: user.name,
              email: `${user.id}@passkey.local`,
              emailVerified: false,
            },
            ctx,
          );

          return {
            userId: createdUser.id,
            name: authenticatorName ?? user.name,
          };
        },
      },
    }),
    nextCookies(),
  ],
});
