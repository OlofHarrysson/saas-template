import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { magicLink } from 'better-auth/plugins';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { Resend } from 'resend';
import * as schema from '../db/schema';
import { siteConfig } from '../site-config';

export interface AuthSettings {
  secret: string;
  baseURL: string;
  googleClientId: string;
  googleClientSecret: string;
  resendApiKey: string;
  emailFrom: string;
}

// The one Better Auth configuration. Free of Astro imports so the schema CLI can load it too.
export function createAuth(db: LibSQLDatabase<typeof schema>, settings: AuthSettings) {
  const resend = new Resend(settings.resendApiKey);
  return betterAuth({
    secret: settings.secret,
    baseURL: settings.baseURL,
    database: drizzleAdapter(db, { provider: 'sqlite', schema }),
    socialProviders: {
      google: { clientId: settings.googleClientId, clientSecret: settings.googleClientSecret },
    },
    plugins: [
      magicLink({
        sendMagicLink: async ({ email, url }) => {
          const { error } = await resend.emails.send({
            from: settings.emailFrom,
            to: email,
            subject: `Sign in to ${siteConfig.name}`,
            text: `Open this link to sign in to ${siteConfig.name}:\n\n${url}\n\nIt expires in 5 minutes. If you didn't ask for it, ignore this email.`,
            html: `<p><a href="${url}">Sign in to ${siteConfig.name}</a></p><p>The link expires in 5 minutes. If you didn't ask for it, ignore this email.</p>`,
          });
          if (error) throw new Error(`Sign-in email failed: ${error.message}`);
        },
      }),
    ],
  });
}

export type SessionData = ReturnType<typeof createAuth>['$Infer']['Session'];
