import { expect, test, type Page } from '@playwright/test';
import { mailPort } from '../playwright.config';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/[^/]*posthog\.com\//, route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
});

async function requestLink(page: Page, email: string) {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
  await expect(page.getByRole('status')).toHaveText(`Check ${email} for your sign-in link.`);
  const sent: { to: string | string[]; text: string }[] = await (await fetch(`http://127.0.0.1:${mailPort}/sent`)).json();
  const mail = sent.findLast(m => [m.to].flat().includes(email));
  return mail!.text.match(/https?:\/\/\S+/)![0];
}

const uniqueEmail = (label: string, project: string) => `${label}-${project}-${Date.now()}@example.com`;

test('the account page sends signed-out visitors to sign in', async ({ page }) => {
  await page.goto('/account');
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('an emailed link signs in, settings belong to that person, and sign-out works', async ({ page }, info) => {
  const email = uniqueEmail('owner', info.project.name);
  await page.goto(await requestLink(page, email));
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.getByLabel('Display name').fill('Ada');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved.');
  await page.reload();
  await expect(page.getByLabel('Display name')).toHaveValue('Ada');
  await page.screenshot({ path: info.outputPath('account.png'), fullPage: true });

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/account');
  await expect(page).toHaveURL(/\/sign-in$/);

  const other = uniqueEmail('other', info.project.name);
  await page.goto(await requestLink(page, other));
  await expect(page.getByText(`Signed in as ${other}`)).toBeVisible();
  await expect(page.getByLabel('Display name')).toHaveValue('');
});

test('a used sign-in link is refused', async ({ page, context }, info) => {
  const link = await requestLink(page, uniqueEmail('reuse', info.project.name));
  await page.goto(link);
  await expect(page).toHaveURL(/\/account$/);
  await context.clearCookies();
  await page.goto(link);
  await expect(page).toHaveURL(/\/sign-in\?error=/);
  await expect(page.getByRole('alert')).toContainText('expired or was already used');
});

test('Google sign-in leaves for Google with this site as the return address', async ({ page }, info) => {
  let googleUrl: URL | undefined;
  await page.route(/^https:\/\/accounts\.google\.com\//, route => {
    googleUrl = new URL(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: 'Google' });
  });
  await page.goto('/sign-in');
  await page.screenshot({ path: info.outputPath('sign-in.png'), fullPage: true });
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect.poll(() => googleUrl?.searchParams.get('client_id')).toBe('reference-google-client');
  expect(googleUrl!.searchParams.get('redirect_uri')).toBe('http://127.0.0.1:3197/api/auth/callback/google');
});
