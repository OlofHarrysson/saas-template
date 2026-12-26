import { expect, test, type Page } from '@playwright/test';
import { mailPort } from '../playwright.config';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/[^/]*posthog\.com\//, route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
});

async function signIn(page: Page, label: string) {
  const email = `${label}-${Date.now()}@example.com`;
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
  await expect(page.getByRole('status')).toContainText(email);
  const sent: { to: string | string[]; text: string }[] = await (await fetch(`http://127.0.0.1:${mailPort}/sent`)).json();
  await page.goto(sent.findLast(mail => [mail.to].flat().includes(email))!.text.match(/https?:\/\/\S+/)![0]);
  await expect(page).toHaveURL(/\/account$/);
}

test('signed-out visitors reach neither the app nor its data', async ({ page }) => {
  await page.goto('/app');
  await expect(page).toHaveURL(/\/sign-in$/);
  expect((await page.request.get('/api/settings')).status()).toBe(401);
  expect((await page.request.put('/api/settings', { data: { displayName: 'Ada' } })).status()).toBe(401);
});

test('a change saves without a page load and belongs to that person', async ({ page, context }, info) => {
  await signIn(page, `app-owner-${info.project.name}`);
  await page.goto('/app');
  await expect(page.getByRole('heading', { name: 'Hello', exact: true })).toBeVisible();
  await page.evaluate(() => { document.body.dataset.samePage = 'yes'; });
  await page.getByLabel('What should we call you?').fill('  Ada ');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Ada' })).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-same-page', 'yes');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('app.png'), fullPage: true });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Hello, Ada' })).toBeVisible();

  await context.clearCookies();
  await signIn(page, `app-other-${info.project.name}`);
  await page.goto('/app');
  await expect(page.getByLabel('What should we call you?')).toHaveValue('');
});

test('the API refuses invalid input', async ({ page }, info) => {
  await signIn(page, `app-invalid-${info.project.name}`);
  for (const data of [{ displayName: 'x'.repeat(81) }, { displayName: 5 }, {}, 'not json']) {
    expect((await page.request.put('/api/settings', { data })).status()).toBe(400);
  }
});

test('loading, failed loads, failed saves and expired sessions are all visible', async ({ page, context }, info) => {
  await signIn(page, `app-failure-${info.project.name}`);
  const failure = { status: 500, contentType: 'application/json', body: '{}' };

  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/settings', async route => { await held; await route.fulfill(failure); });
  await page.goto('/app');
  await expect(page.getByText('Loading…')).toBeVisible();
  release();
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();

  await page.unroute('**/api/settings');
  await page.getByRole('button', { name: 'Try again' }).click();
  const name = page.getByLabel('What should we call you?');
  await name.fill('Grace');

  await page.route('**/api/settings', route => route.fulfill(failure));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('alert')).toHaveText('Could not save. Try again.');
  await expect(name).toHaveValue('Grace');

  await page.unroute('**/api/settings');
  await context.clearCookies();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
});
