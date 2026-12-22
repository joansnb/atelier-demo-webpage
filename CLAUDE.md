# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Status

Atelier is an ecommerce store. The homepage and product pages (`/products/[slug]`) read products, categories and stock from Postgres; every other storefront link (collections, bag, account and so on) goes to `src/app/not-found.tsx` until its page exists. There are no Better Auth tables, sign-in methods, cart or tests (no test runner is installed).

## Commands

Uses pnpm. Dependency install scripts are blocked unless listed in `pnpm-workspace.yaml`.

```bash
pnpm dev
pnpm build
pnpm lint                 # one file: pnpm eslint src/lib/auth.ts
pnpm typecheck            # generates Next route types, then runs tsc
pnpm db:generate          # write a migration to drizzle/ from src/db/schema.ts
pnpm db:migrate           # apply migrations to the database in DATABASE_URL
pnpm db:seed              # add the sample catalog; skips slugs that already exist
pnpm db:studio
```

Setup: create `.env.local` with the variables listed in the README, then migrate and seed. `pnpm dev` and `pnpm build` both need the database, and the build fails if there are no products. Never commit any `.env*` file, including examples.

## Editing files

- Use the native Edit and Write tools to create or modify project files.
- Do not edit files through Bash (`sed`, `awk`, `cat`, redirections or Python scripts). For large mechanical changes, ask first.
- Bash is fine for reading, searching, tests, and commands that generate files, such as `pnpm db:generate`.

## Architecture

Server modules depend on each other in one chain:

`src/lib/env.ts` → `src/db/index.ts` → `src/lib/auth.ts` → `src/app/api/auth/[...all]/route.ts`

- **Environment:** `env.ts` throws on import if a variable is missing, so anything that imports `db` or `auth` needs all variables set, including `pnpm build`. Add new required server variables to both `env.ts` and the table in the README. `drizzle.config.ts` runs outside Next and loads the same `.env*` files itself through `@next/env`.
- **Database:** Drizzle uses the `neon-http` driver, which does not support interactive transactions (`db.transaction()`). Work that needs them requires a different driver, such as `drizzle-orm/neon-serverless`.
- **Schema:** `src/db/schema.ts` is shared by the Drizzle client, Drizzle Kit and the Better Auth adapter, so tables must be exported from it. Change tables there, then run `db:generate` and commit the migration in `drizzle/`.
- **Catalog data:** each product has exactly one category. Stock is a column on `products`; add a separate stock table only if variants or several warehouses arrive. Prices are integer US cents (`priceCents`). `photos` is ordered: main, card hover, then product page only. "New In" is a navigation link, not a category.
- **Catalog reads:** pages read products through `src/lib/catalog.ts`, which caches with `cacheLife("minutes")`. Stock there can be a few minutes old, so anything that sells a product must read it uncached.
- **Seed:** Node runs `src/db/seed.ts` directly, so it and the files it loads need relative `.ts` paths for runtime imports (type-only `@/` imports are fine).
- **Auth:** use `auth` (`src/lib/auth.ts`) on the server and `authClient` (`src/lib/auth-client.ts`) in client components. `nextCookies()` must stay the last plugin.
- **Rendering:** `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data is dynamic unless marked `"use cache"`. Uncached reads (database queries, session, `cookies()`, `headers()`, `searchParams`) belong in a component inside `<Suspense>`. Do not use the older route segment configs (`dynamic`, `revalidate`, `fetchCache`, `runtime`, `dynamicParams`); see `node_modules/next/dist/docs/app/guides/migrating-to-cache-components.md` for replacements.

## Design

Read `docs/design-reference.md` before building or restyling UI. It records the visual reference and what must stay original to Atelier.

- Tokens and shared classes (`.button`, `.section-title`, `.text-link`, `.side-panel`) live in `src/app/globals.css`. The theme is light only. Bodoni Moda (`font-logo`) is reserved for the wordmark.
- Placeholder navigation and editorial content live in `src/lib/sample-data.ts`; the sample products and categories live in `src/db/seed.ts`. Links to pages that don't exist yet use `prefetch={false}`; remove it as pages are added.
- Pages render `Header` and `Footer` themselves. Pass `overlay` to `Header` only when the page starts with a dark full-width image.

## Better Auth tables

`/api/auth/*` returns a 500 "schema mismatch" error until the `user`, `session`, `account` and `verification` tables exist. To generate them:

```bash
pnpm dlx auth generate --config src/lib/auth.ts --output src/db/auth-schema.ts
```

Re-export that file from `schema.ts`, which holds the catalog tables and must not be overwritten. Follow with `db:generate` and `db:migrate`.
