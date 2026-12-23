# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Status

Atelier is an ecommerce store. The homepage, new arrivals (`/collections/new-in`), category pages (`/collections/[slug]`), product pages (`/products/[slug]`), search (`/search?q=`) and the shopping bag (`/bag`) read products, categories and stock from Postgres. Accounts use email and password (`/sign-in`, `/sign-up`, `/account`, `/account/orders`, `/account/orders/[id]`, `/account/details`), and in the protected `/admin` area admins can list, create and edit products (`products`, `products/new`, `products/[id]`) and find and change stock (`inventory`). The admin `categories`, `orders` and `orders/[id]` pages are placeholders with no tools yet. Every other storefront link (editorial collections, services and so on) goes to `src/app/not-found.tsx` until its page exists. Checkout goes through Stripe's hosted page (`/checkout/*`, `/api/stripe/webhook`). There is no tax, refund handling or email sending. `pnpm test` uses Node's built-in runner and covers only modules without runtime `@/` imports, such as `src/lib/product-input.ts`; everything that needs the database or Next.js is checked by hand.

## Commands

Uses pnpm. Dependency install scripts are blocked unless listed in `pnpm-workspace.yaml`.

```bash
pnpm dev
pnpm build
pnpm lint                 # one file: pnpm eslint src/lib/auth.ts
pnpm typecheck            # generates Next route types, then runs tsc
pnpm test                 # src/**/*.test.ts, no database needed
pnpm db:generate          # write a migration to drizzle/ from src/db/schema.ts
pnpm db:migrate           # apply migrations to the database in DATABASE_URL
pnpm db:seed              # add the sample catalog; skips slugs that already exist
pnpm db:studio
pnpm auth:make-admin <email>   # give an existing account the admin role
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
- **Catalog data:** each product has exactly one category. Stock is a column on `products`; add a separate stock table only if variants or several warehouses arrive. Prices are integer euro cents (`priceCents`). `photos` is ordered: main, card hover, then product page only. "New In" is a navigation link, not a category.
- **Catalog reads:** pages read products through `src/lib/catalog.ts`, which caches with `cacheLife("minutes")`. Stock there can be a few minutes old, so anything that sells a product must read it uncached. Every cached read there carries `catalogTag`.
- **Catalog changes:** admin actions check the role, validate with `src/lib/product-input.ts`, write through `src/lib/admin-catalog.ts` (uncached), then call `updateTag(catalogTag)` so the store changes at once. Stock is saved on its own, never along with other fields, by the actions in `src/app/admin/inventory/actions.ts`: `changeUnits` adds or removes in one relative update, and `setStock` saves a total only if stock still equals the number the admin was looking at, so a checkout is never overwritten. `stock` means units that can still be bought: unpaid and paid orders are already out of it. Slugs can't change after creation. Photo addresses must match `images.remotePatterns` in `next.config.ts`, or store pages break: change both together.
- **Bag:** a cookie holds only product ids and quantities; `src/lib/bag.ts` is the only file that reads or writes it, and takes prices and stock from an uncached query. The actions in `src/app/bag/actions.ts` never accept a price. The header count loads in the browser from `/api/bag/count`, because category pages must stay static (`ensureStatic`); call `refreshBagCount()` after changing the bag. The bag doesn't reserve stock; starting checkout does. The stock it shows includes what this browser's own unpaid order is holding.
- **Orders:** only `src/lib/orders.ts` changes them. Starting checkout creates a `pending` order and takes its stock in one `db.batch()`; the `stock >= 0` check undoes it all if a piece sold out. Every later status change names the statuses it may start from, in the same statement that returns stock, so it is safe to repeat. After anything that takes or returns stock, call `refreshStore()` there, so store pages don't keep an old "Sold out". `userId` is null for guests. `paidAt` and `paid` must be set together.
- **Payments:** an order becomes `paid` only in `applySession`, from a session fetched from Stripe, called by the webhook and by `/checkout/return`. Never trust the URL, the browser or the webhook's body for payment status. The `atelier-order` cookie (`src/lib/order-cookie.ts`) is what lets a guest see their order. Return stock only once Stripe says the session has expired, or if its link was never given out.
- **Seed:** Node runs `src/db/seed.ts` directly, so it and the files it loads need relative `.ts` paths for runtime imports (type-only `@/` imports are fine).
- **Auth:** use `auth` (`src/lib/auth.ts`) on the server and `authClient` (`src/lib/auth-client.ts`) in client components. `nextCookies()` must stay the last plugin. Forms call `authClient`, because `auth.api` skips the rate limit.
- **Protected pages and actions:** every page and Server Action under `/account` or `/admin` must call `requireUser` or `requireAdmin` from `src/lib/session.ts` itself. `src/proxy.ts` only looks for a cookie, and layouts don't re-run on navigation. Never call these inside `"use cache"`. Render `<KeepSession />` on protected pages, since pages can't renew the session cookie; `src/app/account/layout.tsx` already does it for `/account`, along with the header, footer and account navigation.
- **Admin pages:** `src/app/admin/layout.tsx` provides the header, footer and `AdminNav`, which includes `<KeepSession />`. Render everything else, headings included, in a component inside `<Suspense>` that calls `requireAdmin` first, and set the title with `adminMetadata`, so that customers see only the not-found page. In Server Actions, call `requireAdmin` first and outside any `try`, because it works by throwing.
- **Signing in and out:** finish with a full page load (`window.location.replace`), not the router, because Next.js keeps earlier pages and typed passwords alive during client navigation.
- **Rendering:** `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data is dynamic unless marked `"use cache"`. Uncached reads (database queries, session, `cookies()`, `headers()`, `searchParams`) belong in a component inside `<Suspense>`. Do not use the older route segment configs (`dynamic`, `revalidate`, `fetchCache`, `runtime`, `dynamicParams`); see `node_modules/next/dist/docs/app/guides/migrating-to-cache-components.md` for replacements.

## Design

Read `docs/design-reference.md` before building or restyling UI. It records the visual reference and what must stay original to Atelier.

- Tokens and shared classes (`.button`, `.section-title`, `.text-link`, `.side-panel`) live in `src/app/globals.css`. The theme is light only. Bodoni Moda (`font-logo`) is reserved for the wordmark.
- Placeholder navigation and editorial content live in `src/lib/sample-data.ts`; the sample products and categories live in `src/db/seed.ts`. Links to pages that don't exist yet use `prefetch={false}`; remove it as pages are added.
- Pages render `Header` and `Footer` themselves, except under `/account` and `/admin`, where the layout does. Pass `overlay` to `Header` only when the page starts with a dark full-width image.

## Better Auth tables

`src/db/auth-schema.ts` is generated, so don't edit it by hand. After changing plugins or user fields in `auth.ts`, regenerate it with the CLI version that matches `better-auth`, then run `db:generate` and `db:migrate`:

```bash
pnpm dlx auth@1.7.31 generate --config src/lib/auth.ts --output src/db/auth-schema.ts
```

`schema.ts` re-exports that file and holds the catalog tables, so never use it as the output.
