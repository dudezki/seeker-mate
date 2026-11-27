import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import type { Pool } from 'pg';
import { accounts, sessions, users, verifications, withContext } from '@seekers/db';
import type { Config } from './config.js';
import type { Mailer } from './mailer.js';

export function createAuth(pool: Pool, cfg: Config, mailer: Mailer) {
  return betterAuth({
    baseURL: cfg.BETTER_AUTH_URL,
    secret: cfg.BETTER_AUTH_SECRET,
    trustedOrigins: [cfg.WEB_ORIGIN],
    database: drizzleAdapter(drizzle(pool), {
      provider: 'pg',
      schema: { user: users, session: sessions, account: accounts, verification: verifications },
    }),
    advanced: {
      database: { generateId: false }, // PostgreSQL generates uuidv7()
      useSecureCookies: cfg.NODE_ENV === 'production',
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      sendResetPassword: async ({ user, url }) => mailer.send(user.email, 'Reset your Seekers password', url),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => mailer.send(user.email, 'Verify your Seekers email', url),
    },
    databaseHooks: {
      user: {
        create: {
          // Each registered job seeker gets exactly one private personal tenant (idempotent, atomic).
          after: async (user) => {
            await withContext(pool, { userId: user.id }, (tx) =>
              tx.execute(sql`SELECT platform.provision_personal_tenant(${user.id}::uuid, ${user.name})`),
            );
          },
        },
      },
    },
  });
}
export type Auth = ReturnType<typeof createAuth>;
