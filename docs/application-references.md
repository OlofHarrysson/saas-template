# Application references

Use this catalogue with the canonical
[initialize-project skill](/Users/olof/git/codex-config/skills/custom/initialize-project/SKILL.md).
The skill owns project setup decisions and documentation adaptation. This repository
owns runnable application references. Documentation remains plain Markdown in `docs/`.

## Stack choices

Each row is one decision a project makes. **Preferred** is the pick unless Olof
says otherwise. **Alternative** says when to leave it. **Tested code** names the
reference that already contains it, so it is copied instead of rewritten. A row
without tested code is a preference only: build it in the project, then move the
general part back here.

| Decision | Preferred | Alternative, and when | Tested code |
| --- | --- | --- | --- |
| Website or web app | Astro | Next.js, when the same pages must be public, highly interactive and personalised at once, or a needed library assumes it | `astro`, `nextjs` |
| App-like signed-in area: an editor, a canvas, a live dashboard | A React app inside Astro, fed by the API | Next.js | `astro-app`; `nextjs` |
| Sign-in | Better Auth, with Google and an emailed link | Auth.js, only as part of the Next.js reference | `astro-accounts`; `nextjs` |
| Database | Turso (SQLite) with Drizzle | Postgres on Neon, when the project needs Postgres features | `astro-accounts`; `nextjs` uses Neon |
| Saving data from the app's own pages | Form POST or Astro Actions | None | `astro-accounts` |
| API for outside callers: a mobile app, a CLI, webhooks, other developers | TypeScript in the app that owns the data. Plain Astro endpoints for a few routes; Hono once the API is a product surface with many routes, shared sign-in checks and rate limits, or published docs | A Python service, when the API's core work needs Python's libraries | None for Hono; `python` has optional FastAPI |
| Scripts, data science, custom ML | Python with uv | None | `python` |
| Email | Resend | None | `astro-accounts` |
| Analytics | PostHog through a first-party proxy | None | `astro`, `nextjs` |
| Type and lint checks | TypeScript 6 in strict mode with `noUncheckedIndexedAccess`, and Oxlint with type-aware rules, run by `npm run check` and on each commit | TypeScript 7 once `astro check` or its successor supports it | `astro`, `astro-accounts`, `nextjs` |
| Checking outside data: API responses, forms, webhooks | Zod | None | `astro-app` |
| JavaScript scripts | TypeScript files run directly with `node script.ts` | `.mjs`, only when a tool requires it | None |
| Styling | Tailwind with daisyUI | None | `astro`, `nextjs` |
| Hosting | Vercel | None | `astro`, `astro-accounts`, `nextjs` |
| Payments | No pick yet; earlier products use Stripe | Decide with the first product that charges | None |
| Mac desktop or menu bar app | Electron, with Tailwind, daisyUI and a development-only design harness | None | None |

Existing projects keep their stack unless a migration is requested.
Documentation-only work needs no application decision. Calling an external AI
API alone does not require another runtime or a separate service. Explicit user
choices take precedence over every row.

### A React app inside Astro, or Next.js

Both serve a product whose signed-in part is a real application. The React app
inside Astro is preferred, and `astro-app` is a small tested start. It does not
yet cover moving between screens without a page load, live updates or a large
app; bring back what the first product that needs them learns.

In the Astro setup, Astro serves the public pages, an Astro page such as `/app`
checks sign-in and starts a React app that runs in the browser
(`client:only="react"`), and that app gets its data from the API.

| | React app inside Astro | Next.js |
| --- | --- | --- |
| Public pages | Light by default | React on every page |
| Signed-in pages | Rendered in the browser; a brief loading state while data arrives | Can be rendered on the server with the person's data already in them |
| Built by hand | Data loading and sign-in checks, both in the example; navigation inside the app, if it needs any | Mostly built in |
| Parts to understand | Pages, app and API, with clear borders | One framework with more rules: server and client components, caching |
| API for other callers | The app already runs on it | Added separately |
| Fit with the rest of this table | Same sign-in, database and hosting | The reference uses Auth.js on Neon, a second stack to maintain |

## Tested references

| Reference | Maintained source | Included | Typical fit |
| --- | --- | --- | --- |
| `nextjs` | [`website/`](../website/README.md) | Existing React/Next.js app, Tailwind/daisyUI, PostHog proxy, Auth.js on Neon and optional Python/Vercel plumbing | A project that specifically needs Next.js |
| `astro` | [`references/astro/`](../references/astro/README.md) | Small static site, Tailwind/daisyUI and optional PostHog pageviews through a proxy | The default for websites without sign-in |
| `astro-accounts` | `astro` plus [`references/astro-accounts/`](../references/astro-accounts/ACCOUNTS.md) | Everything in `astro`, plus Better Auth sign-in with Google or an emailed link, Drizzle over Turso, a per-person settings example and Vercel server routes | The default when people sign in or save their own data |
| `astro-app` | `astro-accounts` plus [`references/astro-app/`](../references/astro-app/APP.md) | Everything in `astro-accounts`, plus a React app at `/app` with one example screen, a typed API route and Zod checks | Signed-in screens that are busy and interactive |
| `python` | [`website/backend/`](../website/backend/README.md) | Existing uv workspace, typed settings/models, script helpers, cache and optional FastAPI | Scripts, analysis or a Python service, independently of JavaScript |

The Next.js reference intentionally preserves its existing optional backend; it
does not install or start Python during npm setup. For Astro plus Python, export
Python separately and place its `python/` folder alongside `website/` after review.
No duplicate Python reference is maintained.

Documentation is included/adapted by default, can be selected partially, or omitted
when explicitly requested. Application setup is a separate choice; documentation-only
projects need no export or dependencies. Existing/forked projects receive only opted-in
pieces and keep their own instructions and structure.

## Export committed application code

Run from this repository with Python 3.12+ (stdlib only):

```sh
python3 scripts/export-reference.py astro /Users/olof/git/my-project
# Or: astro-accounts / astro-app / nextjs / python. A destination must not already exist.
```

Exports `website/` for Next.js/Astro and `python/` for Python, plus
`template-source.json` containing the exact template commit and source paths.
`astro-accounts` layers its folder over `references/astro`, so its files add to
or replace the base files; keep shared files such as the layout and footer in the
base only. Its `package.json`, lock, Astro config, Playwright config and home page
replace the base versions, so update both when the base changes. `astro-app`
layers over both in the same way and replaces the `package.json`, lock, Astro
config, TypeScript config, lint config and home page.
No Git history, planning docs, package installation, GitHub repository or Codex task
is created. The skill adds the selected documentation and initializes Git afterward.
App READMEs are setup references; honor an explicit request to omit those too.

The default is committed `HEAD`. Use `--revision <commit>` for a chosen checkpoint.
Uncommitted changes are never exported. Commit and validate reference changes before
using them; do not assume a dirty source checkout is what the exporter will copy.
The exporter rejects existing destinations and committed environment data. Never use
it as an overwrite/updater. For a fork, export to a temporary directory, inspect the
diff, and apply only the requested files. Never copy product credentials or deployment IDs.

After export, adapt names, commands and AGENTS.md to the selected stack. Do not copy
this repository's Next.js-specific instructions into an Astro, Python or docs-only
project. Create real project repositories directly under `/Users/olof/git/`.

## Validate before calling a reference ready

- Next.js: `npm ci`, `npm run check`, `npm run test:e2e`, `npm run test:reference`
  from the exported `website/`. The latter builds with a fake key and checks an
  actual PostHog pageview payload through the proxy path, intercepted locally.
- Astro: the [reference README](../references/astro/README.md) owns check/build,
  desktop/mobile render and analytics gating tests. No live analytics credentials.
- Astro accounts: `npm ci`, `npm run check`, `npm run build`, `npm test` from an
  exported `astro-accounts`. Tests sign in through an emailed link caught by a
  local Resend stand-in against a fresh SQLite file; see
  [ACCOUNTS.md](../references/astro-accounts/ACCOUNTS.md). No live provider
  credentials.
- Astro app: the same commands from an exported `astro-app`. They also run the
  accounts and base tests; see [APP.md](../references/astro-app/APP.md).
- Python: `uv sync --locked`, `uv run python -m unittest discover -s tests`,
  `make lint`, and the example command in its README, from exported `python/`.
  No database or running server is needed for scripts.
- Export isolation: `python3 -m unittest discover -s tests` from this repository.

Current verification is summarized in [project status](project-status.md)
and [the log](project-log.md). A local check does not validate live authentication,
email, PostHog ingestion, hosting, or a new product's usefulness.

## Keep references useful

When a product reveals a reusable fix, apply the general part to its reference,
update the lockfile through its package manager if needed, and repeat its checks
from a fresh export. Record the date and evidence in the commit message.
Check official compatibility/security information when upgrading; avoid copying
the newest product checkout without review. Existing projects keep their own code.
Use their `template-source.json` to identify potentially affected copies; compare
and review each fix before applying it. There is no automatic propagation.

## Later references

Desktop and mobile have no maintained exports yet. Select and validate a source
when a real project needs one; add new stacks on demand rather than creating
empty template folders.
