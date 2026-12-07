# Zefaaf Dashboard VIP

Support and member dashboard for Zefaaf (RTL, Arabic UI), built from the Figma file
`Z3S8cly1LojF0otQHgIS7P`.

## Stack

| Concern      | Tool                                                             |
| ------------ | ---------------------------------------------------------------- |
| Build        | Vite 8, React 19, TypeScript (strict)                            |
| Styling      | Tailwind CSS v4 (design tokens in `@theme`), cva, tailwind-merge |
| Primitives   | Radix UI (dialog, select, popover, checkbox, toggle group…)      |
| Icons        | Hugeicons (same set as the Figma file)                           |
| Routing      | React Router (lazy route modules)                                |
| Server state | TanStack Query (`queryOptions` factories per feature)            |
| Tables       | TanStack Table v9                                                |
| Forms        | React Hook Form + Zod                                            |
| Client state | Zustand (session, sidebar)                                       |
| Mock API     | MSW (browser in dev, node in tests)                              |
| Quality      | oxlint, Prettier, Vitest + Testing Library                       |

## Getting started

```bash
pnpm install
cp .env.example .env   # VITE_ENABLE_MOCKS=true runs against the MSW mock API
pnpm dev               # http://localhost:5180
```

| Script          | What it does                         |
| --------------- | ------------------------------------ |
| `pnpm dev`      | Dev server                           |
| `pnpm build`    | Typecheck + production build         |
| `pnpm check`    | Typecheck, lint, format check, tests |
| `pnpm test`     | Unit/integration tests               |
| `pnpm lint:fix` | oxlint with autofix                  |
| `pnpm format`   | Prettier (sorts Tailwind classes)    |

## Structure

```
src/
  app/            providers, router, global styles (design tokens)
  layouts/        dashboard shell, sidebar, page header, nav config
  features/       one folder per domain — api.ts (queries/mutations), model.ts (types, zod schemas), UI
    clients/        list, VIP client creation, client details tabs (profile, preferences, search, matches, sent)
    dashboard/      support home
    nominations/    pending nominations
    introductions/  introduction requests
    edit-requests/  profile edit review flow
    member/         member-facing pages
  shared/
    ui/           reusable components (Button, Dialog, DataTable, form controls, StatCard, Badge…)
    api/          axios instance, ApiError, query client
    hooks/        URL state, debounce, element size
    config/       env (zod-validated), lookup lists
    lib/          cn, formatting
  mocks/          MSW handlers + seeded data (never imported by app code — enforced by lint)
  test/           test setup and render helpers
```

### Conventions

- **Features don't import each other's internals.** Shared building blocks live in `shared/`.
- **Server state goes through TanStack Query.** Each feature exposes a key factory (`clientKeys`) and
  `queryOptions` builders, so components never call `http` directly.
- **Filters, pagination and tabs live in the URL** (`useSearchParamsState(zodSchema)`), so views are
  linkable and survive reloads.
- **Design tokens only.** Colors, type scale and radii come from `src/app/styles/globals.css`;
  avoid raw hex values in components.
- **The UI is RTL-first.** Use logical utilities (`ms-`, `pe-`, `start-`, `end-`), never `left`/`right`.

## Languages

The dashboard ships the same 33 languages as the Zefaaf website (`src/shared/i18n/config.ts`), with
`use-intl` (next-intl's core) and ICU messages.

- Messages: `src/locales/<locale>/<namespace>.json`, one file per feature. **Arabic is the source of
  truth** and types every key; English is the fallback for missing keys.
- Arabic, Persian, Urdu and Pashto render right-to-left; the rest left-to-right. Use logical Tailwind
  utilities and `<Icon mirrored>` for direction-bearing icons.
- Dates, numbers and percentages: `useFormat()`. Countries: `useLookups().countryName` (from `Intl`).
- Brand: "زفاف" in Arabic only, "Zefaaf" everywhere else (enforced by `messages.test.ts`).
- `?lang=xx` opens the app in a language; the choice is remembered.

Adding a string: add it to `src/locales/ar/<ns>.json`, then to every other locale —
`pnpm test` fails until all 33 have the key with the same ICU arguments.

## Loading states

Initial data loads show skeletons with the content's footprint (`Skeleton`, `LoadingRegion`,
`StatCard loading`, `PersonRowSkeleton`, `DataTable isLoading`). Spinners are only for pending actions.

## End-to-end tests

`pnpm e2e` builds the app with the mock API and runs Playwright: every screen in Arabic and English
(no console errors, correct direction), language switching, and skeletons. Screenshots for design
review land in `e2e/__screens__/<locale>/` (run `pnpm exec playwright install chromium` once).

## Connecting the real API

Set `VITE_API_URL` and `VITE_ENABLE_MOCKS=false`. The endpoint contracts the UI expects are the
MSW handlers in `src/mocks/handlers`. Align them with the backend and adjust each feature's `api.ts`.
