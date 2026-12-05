import { defineConfig, devices } from '@playwright/test';

const port = 3197;
export const mailPort = 3198;

export default defineConfig({
  testDir: './tests',
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: [
    {
      command: 'node tests/support/mock-resend.mjs',
      port: mailPort, reuseExistingServer: false,
      env: { PORT: String(mailPort) },
    },
    {
      // The Vercel adapter has no local preview, so the site runs on the dev server with the same pages, middleware and auth.
      command: `rm -f test.db && npm run db:migrate && npm run dev -- --host 127.0.0.1 --port ${port}`,
      port, reuseExistingServer: false,
      env: {
        PUBLIC_POSTHOG_KEY: 'phc_reference_fixture',
        PUBLIC_ANALYTICS_ENABLED: 'true',
        BETTER_AUTH_URL: `http://127.0.0.1:${port}`,
        BETTER_AUTH_SECRET: 'reference-fixture-secret-0123456789abcdef',
        GOOGLE_CLIENT_ID: 'reference-google-client',
        GOOGLE_CLIENT_SECRET: 'reference-google-secret',
        TURSO_DATABASE_URL: 'file:test.db',
        RESEND_API_KEY: 're_reference_fixture',
        RESEND_BASE_URL: `http://127.0.0.1:${mailPort}`,
        EMAIL_FROM: 'Reference <login@example.com>',
      },
    },
  ],
});
