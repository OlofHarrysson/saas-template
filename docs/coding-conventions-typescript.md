# TypeScript and frontend conventions

Read the [shared conventions](coding-conventions.md) first. Framework-specific
preferences below apply when the selected application uses that framework.

## TypeScript

- Keep TypeScript strict mode and `noUncheckedIndexedAccess` enabled.
- Use `camelCase` for functions and variables, and `PascalCase` for classes
  and React components.
- Keep frontend organization shallow (one level of grouping); avoid deep nesting.

## React

- Use Zustand for shared global client state when global state is needed.
- Use Lucide icons instead of inline SVGs.

## Tailwind and daisyUI

- Prefer daisyUI components before custom Tailwind implementations when both
  are viable.
- Default to the built-in daisyUI `dark` theme unless a project-specific theme
  decision is documented.
- Build mobile-first responsive layouts and validate desktop behavior.
- Keep Tailwind/daisyUI configuration in the app's main stylesheet:
  `website/src/app/globals.css` for the Next.js reference and
  `references/astro/src/styles/global.css` for the Astro reference.
- Use daisyUI theme values for semantic UI colors and component-system values,
  Tailwind `@theme` for extra reusable utility tokens, and app-specific CSS
  variables only for domain/layout-specific values.
- Prefer daisyUI semantic colors (`base-*`, `primary`, `secondary`, `accent`,
  `*-content`) over custom parallel token systems.
- The Next.js stylesheet demonstrates `font-display` and `shadow-glow` utility
  tokens, plus the app-specific `--app-navbar-height` layout token.

## Tooling

`npm run check` is the one command for types and lint in every web reference. It
runs the type checker (`astro check`, or `tsc` for Next.js) and then Oxlint. A
commit check in `githooks/pre-commit` runs Oxlint on the committed files only, so
another agent's unfinished work does not block a commit. `npm install` turns it on
unless the repository already has a pre-commit hook.

- The rules live in `.oxlintrc.json` and are the same in every reference.
  `astro-app` adds the React and accessibility plugins and the rules of hooks;
  Next.js adds the React, Next.js and accessibility plugins.
- Fix a finding instead of silencing it. When a rule is wrong for one line, use
  `// oxlint-disable-next-line <rule> -- <reason>`.
- Do not use `any`, `!` or an empty `catch`. Handle the missing case or throw.
  `!` is allowed in `.astro` files, where page scripts look up their own markup.
- Parse data from outside the app with Zod: API responses, forms, webhooks,
  `JSON.parse`. A type annotation does not check what arrives.
- Write scripts as `.ts` and run them with `node script.ts`. Plain JavaScript files
  are not type-checked.
- Keep asynchronous logic in `.ts` files. Oxlint's type-aware rules do not reach
  `.astro` files yet, so a missing `await` there goes unnoticed.
- Formatting is not enforced.

An existing project with many findings can set the noisy rules to `warn` and
`maxWarnings` to the current count. Lower the number as findings get fixed; never
raise it.
