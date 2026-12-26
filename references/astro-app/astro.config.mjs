import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import { siteConfig } from './src/site-config';

// Server values are read at runtime, so one build serves every deployment URL.
const secret = (optional = false) => envField.string({ context: 'server', access: 'secret', optional });

export default defineConfig({
  site: `https://${siteConfig.domain}`,
  output: 'static',
  adapter: vercel(),
  integrations: [react()],
  // Pages live at /about, never /about/; the Vercel adapter redirects the slash form.
  trailingSlash: 'never',
  env: { schema: {
    PUBLIC_POSTHOG_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    PUBLIC_ANALYTICS_ENABLED: envField.boolean({ context: 'client', access: 'public', default: false }),
    BETTER_AUTH_URL: secret(),
    BETTER_AUTH_SECRET: secret(),
    GOOGLE_CLIENT_ID: secret(),
    GOOGLE_CLIENT_SECRET: secret(),
    TURSO_DATABASE_URL: secret(),
    TURSO_AUTH_TOKEN: secret(true),
    RESEND_API_KEY: secret(),
    EMAIL_FROM: secret(),
  } },
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
