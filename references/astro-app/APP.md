# App

A small React app for the signed-in part of a product, with a typed API behind
it. Exported as `astro-app`: the Astro reference and the
[accounts layer](../astro-accounts/ACCOUNTS.md) with this folder on top. Read
`ACCOUNTS.md` first for sign-in, the database and project setup.

Use it when signed-in screens are busy and interactive: an editor, a dashboard,
a tool people keep open. A few simple forms need only `astro-accounts`. Public
pages stay plain Astro and load no React.

## Where things live

| File | Owns |
| --- | --- |
| `src/pages/app.astro` | The `/app` address: sends signed-out visitors to `/sign-in`, then starts React in the browser |
| `src/app/App.tsx` | The app and one example screen, which loads and saves a name |
| `src/app/ErrorBoundary.tsx` | The message shown when loading fails or a component crashes |
| `src/app/settings-api.ts` | The browser's calls to the API; an expired session goes to `/sign-in` |
| `src/pages/api/settings.ts` | The API: checks sign-in and input, reads and writes the person's own row |
| `src/lib/settings.ts` | The Zod schema both sides check against |

The example saves the same name as `/account`, so it needs no table of its own.

## Add to it

- **A screen with its own address:** add another Astro page like `app.astro` and
  link to it with a normal link. Add a router only when moving between screens
  must keep unsaved work or a running connection alive.
- **Data:** add a schema in `src/lib/`, a route in `src/pages/api/` and the calls
  in `src/app/`. Every route checks `locals.user` itself, because the page's
  sign-in check does not protect the API.

## Checks

```sh
npm run check
npm run build
npm test
```

`tests/app.spec.ts` covers signed-out access, saving without a page load, one
person not seeing another's data, refused input, and what people see while
loading, after a failed load or save, and when their session has expired.

A build made on a Mac leaves out the Linux database binary, so deploy through
Vercel's own build instead of uploading a local one.
