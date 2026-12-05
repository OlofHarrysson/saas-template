# Accounts

Sign-in with Google or an emailed link, plus data saved per person. Exported as
`astro-accounts`: the Astro reference with this folder layered on top. Public
pages stay prerendered; only `/sign-in`, `/account` and `/api/auth/*` run on the
server.

- [Better Auth](https://better-auth.com) handles sign-in, sessions, CSRF and rate
  limits. Its four tables (`user`, `session`, `account`, `verification`) are
  generated into `src/db/auth-schema.ts`; never edit that file by hand.
- [Drizzle](https://orm.drizzle.team) gives typed queries and migrations over
  [Turso](https://turso.tech) through the libSQL client, which also opens a local
  `file:` database for development and tests.
- [Resend](https://resend.com) sends the sign-in links.
- Vercel hosts it through `@astrojs/vercel`.

## Where things live

| File | Owns |
| --- | --- |
| `src/lib/create-auth.ts` | The one Better Auth configuration: providers, plugins, the sign-in email |
| `src/lib/auth.ts` | That configuration bound to the site's environment and database |
| `src/middleware.ts` | Puts `user` and `session` on `Astro.locals` for server-rendered pages |
| `src/pages/sign-in.astro`, `account.astro` | Sign-in form and an example settings page |
| `src/db/schema.ts` | Your tables; `user_settings` is the per-person example |
| `drizzle/` | Generated SQL migrations, committed |
| `auth-schema.config.ts` | Loads `create-auth.ts` for the schema CLI, which can't read `astro:env` |

Per-person data is ordinary Drizzle: give the table a `userId` column that
references `user.id`, and filter by `Astro.locals.user.id` on every read and
write, as `account.astro` does. A page that needs the signed-in person sets
`export const prerender = false` and redirects when `Astro.locals.user` is null.

## Set up a project

1. Copy `.env.template` to `.env`. Locally `TURSO_DATABASE_URL=file:local.db`
   needs no token. Set `BETTER_AUTH_SECRET` from `openssl rand -base64 32`.
2. Run `npm run db:migrate` to create the tables.
3. Google: create an OAuth client (web application) in Google Cloud with the
   redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`, once per origin
   (local, preview domain, production).
4. Resend: verify the sending domain and set `RESEND_API_KEY` and `EMAIL_FROM`.
5. Turso: `turso db create <name>`, then `turso db show --url <name>` and
   `turso db tokens create <name>` give `TURSO_DATABASE_URL` and
   `TURSO_AUTH_TOKEN`. Apply migrations with those values:
   `TURSO_DATABASE_URL=… TURSO_AUTH_TOKEN=… npm run db:migrate`.
6. Vercel: add every variable from `.env.template` to the project. They are read
   at runtime, so one build serves every deployment URL; set `BETTER_AUTH_URL` to
   the origin each environment serves.

Apply migrations to Turso before deploying code that needs them. Builds don't
migrate, so a preview can't change the production database.

## Change the schema

- Your tables: edit `src/db/schema.ts`, then `npm run db:generate` and
  `npm run db:migrate`.
- Better Auth tables: after adding a plugin or field in `create-auth.ts`, run
  `npm run auth:schema`, then the two commands above. Add the plugin's client
  half to `src/lib/auth-client.ts` too.

## Checks

```sh
npx playwright install chromium  # Once per machine
npm run check
npm run build
npm test
```

`npm test` starts a stand-in for Resend's API (`tests/support/mock-resend.mjs`,
reached through the SDK's `RESEND_BASE_URL`) and a fresh `test.db`, then signs in
through an emailed link, saves and reloads a setting, checks a second person
can't see it, refuses a reused link, and checks Google's redirect parameters
without calling Google. The Vercel adapter has no local preview, so the tests use
the dev server, which runs the same pages, middleware and auth. `npm run build`
checks the production output. Analytics gating is validated in the base Astro
reference; this layer doesn't change it.

A local run doesn't validate Google's consent screen, Resend delivery, Turso
credentials or Vercel environment variables. Check those once on a preview.

## Versions

The package lock owns exact versions. Updates take the newest same-major
release that is at least two weeks old, unless a security advisory needs a newer
one; `@astrojs/vercel` stays on 11.x until 12 meets that bar. `npm audit` reports advisories in build-time tooling only
(`drizzle-kit`'s bundled esbuild, and `tar`/`path-to-regexp` in the Vercel
adapter's bundler); none ships in the deployed function.
