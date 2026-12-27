import { expect, test, type Page } from '@playwright/test';
import { gunzipSync } from 'node:zlib';

/** Ad blockers stop the address PostHog's server switches to, so "page left" has to use the first one too. */
async function expectLaterEventsOnSameAddress(page: Page, events: { event: string }[], paths: Set<string>) {
  await page.waitForTimeout(1000); // Time for the server's answer to take effect.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await expect.poll(() => events.filter(e => e.event === '$pageleave').length).toBe(1);
  expect([...paths]).toEqual(['/improve-now/e']);
}

test.beforeEach(async ({ page }) => {
  await page.route(/\/improve-now\/|https:\/\/[^/]*posthog\.com\//, route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
});

test('styled pages work on desktop and mobile', async ({ page }, info) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'About this project' });
  await expect(link).toBeVisible();
  expect(await link.evaluate(el => getComputedStyle(el).display)).toBe('inline-flex');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('home.png'), fullPage: true });
  await link.click();
  await expect(page.getByRole('heading', { name: 'About this project' })).toBeVisible();
});

test('analytics obeys deployment gate and sends actual pageview payloads', async ({ page }) => {
  const mode = process.env.REFERENCE_ANALYTICS_MODE ?? 'disabled';
  const events: { event: string; properties: Record<string, unknown> }[] = [];
  const eventPaths = new Set<string>();
  const requests: string[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
  });
  await page.route(/\/improve-now\/|https:\/\/[^/]*posthog\.com\//, async route => {
    requests.push(route.request().url());
    const request = route.request();
    const body = request.postDataBuffer();
    if (body && /\/e\/?$/.test(new URL(request.url()).pathname)) {
      let decoded = body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body).toString() : body.toString();
      if (new URL(request.url()).searchParams.get('compression') === 'base64') {
        decoded = Buffer.from(new URLSearchParams(decoded).get('data') ?? decoded, 'base64').toString();
      }
      eventPaths.add(new URL(request.url()).pathname);
      const payload = JSON.parse(decoded);
      events.push(...(Array.isArray(payload) ? payload : payload.batch || [payload]));
    }
    // PostHog's server moves the SDK to another address once this arrives.
    const answer = request.url().includes('/config') ? '{"analytics":{"endpoint":"/i/v0/e/"}}' : '{}';
    await route.fulfill({ status: 200, contentType: 'application/json', body: answer });
  });
  await page.goto('/');
  if (mode === 'enabled') {
    await expect.poll(() => events.filter(e => e.event === '$pageview').length).toBe(1);
    expect(events[0]?.properties.$current_url).toContain('127.0.0.1');
    await expectLaterEventsOnSameAddress(page, events, eventPaths);
  } else {
    await page.waitForTimeout(1500);
    expect(requests).toEqual([]);
  }
});


test('founder opt-out survives navigation and preserves other URL parameters', async ({ page, context }) => {
  test.skip(process.env.REFERENCE_ANALYTICS_MODE !== 'enabled', 'Requires enabled analytics build');
  const captures: string[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
  });
  await page.route(/\/improve-now\/|https:\/\/[^/]*posthog\.com\//, async route => {
    if (/\/[es]\/?$/.test(new URL(route.request().url()).pathname)) captures.push(route.request().url());
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/?analytics=off&keep=value#details');
  await expect(page).toHaveURL(/\/\?keep=value#details$/);
  expect(await context.cookies()).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'olof_analytics_consent', value: '0' }),
  ]));
  await page.goto('/about');
  await page.reload();
  await page.waitForTimeout(1500);
  expect(captures).toEqual([]);
});
