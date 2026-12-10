import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { siteConfig } from './src/site-config';

export default defineConfig({
  site: `https://${siteConfig.domain}`,
  output: 'static',
  // Pages live at /about, never /about/; vercel.json redirects the slash form.
  trailingSlash: 'never',
  build: { format: 'file' },
  env: { schema: {
    PUBLIC_POSTHOG_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    PUBLIC_ANALYTICS_ENABLED: envField.boolean({ context: 'client', access: 'public', default: false }),
  } },
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false },
});
