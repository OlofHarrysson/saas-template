# Astro reference

Small static website with TypeScript, Tailwind 4, daisyUI's dark theme and optional
PostHog pageviews. Node 22.23.4+ is required.

## Setup

Run from this directory (`website/` after export):

```sh
npm ci
```

Set `name`, `description` and `domain` in `src/site-config.ts`. Use the product's
exact production host, for example `mytool.madebyolof.com`, without a protocol or
path. Include `www` only when it is part of that host.

Adapt `src/pages/index.astro` and `about.astro` for the product's content,
`src/layouts/Layout.astro` for the shared page shell and metadata, and
`src/styles/global.css` for styling. `astro.config.mjs` owns the build configuration.
This reference has no auth, Python service or sitemap generator configured.
For sign-in and per-person data, export `astro-accounts` instead; it layers
[`references/astro-accounts/`](../astro-accounts/ACCOUNTS.md) over this folder.

Use Terminal Manager for interactive `npm run dev` sessions. The npm scripts opt
out of Astro's automatic agent background mode so Terminal Manager and Playwright
retain process ownership.

## Checks

```sh
npx playwright install chromium  # Once per machine
npm run check
npm run build
npm test
```

Playwright owns and stops its temporary test server.
Tests intercept analytics locally with a fake key; no events reach PostHog.

## Site identity

`astro.config.mjs` derives Astro's `site` URL from the shared domain setting.
`Layout.astro` uses it for each page's canonical and Open Graph URLs, without
query parameters. It also publishes application-name, Open Graph site-name and
homepage-only `WebSite` JSON-LD from the product configuration. Pass a page title
and optional description to the layout; the homepage uses the configured defaults.

Keep the production hostname in config for local and preview builds too, and keep
visible branding consistent with the product name. This works for root domains
and subdomains. Google chooses the final displayed name:
[site-name guidance](https://developers.google.com/search/docs/appearance/site-names).

## Analytics

Copy `.env.template` to `.env` when configuring a deployment. Analytics requires
a production build, a public project key and `PUBLIC_ANALYTICS_ENABLED=true`.
Development and default preview builds stay quiet. The SDK sends to
`/improve-now`, which `vercel.json` rewrites to PostHog's EU hosts, so ad
blockers that block posthog.com don't drop events. Other hosts need the same
rewrite. `src/scripts/analytics.ts` overrides a few PostHog defaults, such as the
address events go to; each has a comment saying why and when to look again.
Products that count their own steps can trust them only while events use that
address, so keep the test for it. `?analytics=off` suppresses
initialization for that page load; it is not a persistent consent system.
Only automatic pageviews are enabled. Recording and autocapture are disabled.
Consent requirements and product events must be decided in the new project.

Validate enabled, missing-key and development boundaries separately:

```sh
REFERENCE_ANALYTICS_MODE=enabled npm test
REFERENCE_ANALYTICS_MODE=no-key npm test
REFERENCE_ANALYTICS_MODE=dev npm test
```

## Source and deliberate adaptations

Derived from `OlofHarrysson/ai-girlfriend-content` commit
`1bd917bcce16ec7e0de7bc4d2087796114d72eb9`: `apps/site/astro.config.mjs`,
`src/styles/global.css`, `src/scripts/instrumentation-client.ts`, and
`tests/design/analytics.spec.ts` under that app. Retains the Tailwind Vite plugin,
CSS plugin setup and guarded PostHog dynamic import. Replaces the product's theme,
domain, deployment metadata and reading/newsletter events with neutral defaults.
No CMS, content, secrets, admin routes or deployment account is copied.

Astro was advanced from the source's 7.2.4 to 7.4.14 because of
[GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2),
[GHSA-98hj-9722-w3j8](https://github.com/advisories/GHSA-98hj-9722-w3j8) and
[GHSA-mpr7-6m5w-76rw](https://github.com/advisories/GHSA-mpr7-6m5w-76rw).
This is now a maintained reference, not an automatically synced copy of the product.
The package lock owns exact versions. `template-source.json` in an exported
project records which template revision supplied the app. Run the checks above
in the new project; previous template results do not verify its deployment.

## Exclude founder browser visits

With production analytics enabled, visit any page with `?analytics=off` once in
each browser profile. The SDK persists `olof_analytics_consent=0` as a shared
parent-domain cookie, using the same convention as the Next.js reference. Other
URL parameters and fragments remain intact. Future sibling subdomains using
either reference honor the cookie; unrelated domains require their own setup
visit. New profiles, private sessions, cookie expiry and cleared site data require
opting out again. Delete this cookie to resume tracking. This affects future
browser events and replays, not historical data or server events.

## Footer and maker credit

The shared layout includes `Footer.astro`: product home link, navigation and the
Made by Olof wordmark with portrait. Set `showMakerCredit: false` in
`src/site-config.ts` to omit the credit. Use the footer's default slot for the
project's real navigation; add policy links when those pages exist.

`MadeByOlofWordmark.astro` can also be imported on its own; `showTagline` defaults
to false and `href` defaults to the portfolio. It inherits text color for light
and dark themes and uses bundled portrait/Lora assets without an external font
request or JavaScript. Keep `public/branding/made-by-olof/` with the component.
The lettering and portrait treatment come from Bluesky Wrapped.
