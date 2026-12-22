# Atelier

Demo storefront for a premium fashion store. The homepage has a full-screen hero, category tiles, featured collections, new arrivals, a campaign image, a product spotlight and a services section, and it adapts to phones, tablets and desktops.

Product pages show large photos, price, category, stock state and related products. Only the homepage and product pages are built so far. Products, prices and copy are sample content.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Products, categories and stock are stored in Neon Postgres and read with Drizzle ORM. Better Auth is connected but not used by the pages yet.

## Setup

Requires Node 24 or later. Create a `.env.local` file in the project root with these variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string, from Connect in the Neon console |
| `BETTER_AUTH_SECRET` | Random secret, for example from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Base URL of the app, `http://localhost:3000` in development |

Never commit `.env` files. Git ignores all of them.

Then install, create the tables, add the sample catalog and start the store:

```bash
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

`pnpm build` also reads the database and fails if it has no products. `db:seed` skips products and categories that already exist, so it never overwrites edited prices or stock.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app` | Routes, including the Better Auth handler at `/api/auth/*` |
| `src/components` | Storefront components: `site` (header, menu, footer), `home` (homepage sections) and `product` (product page sections) |
| `src/lib/catalog.ts` | Product and category queries used by the pages |
| `src/lib/sample-data.ts` | Placeholder navigation, collections and editorial content |
| `src/db` | Drizzle client, schema and sample catalog seed |
| `drizzle` | Database migrations |
| `src/lib/auth.ts` | Better Auth server config |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/lib/env.ts` | Required server environment variables |
| `drizzle.config.ts` | Drizzle Kit config, migrations output to `drizzle/` |

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`, `db:studio`

## Not set up yet

`/api/auth/*` returns a 500 "schema mismatch" error until the Better Auth tables exist. When you are ready, run `pnpm dlx auth generate --config src/lib/auth.ts --output src/db/auth-schema.ts`, add `export * from "./auth-schema";` to `src/db/schema.ts`, then `pnpm db:generate` and `pnpm db:migrate`. Sign-in methods also still need to be enabled in `src/lib/auth.ts`.

## License

The code is available under the [MIT License](LICENSE). The photos are from Unsplash and are covered by the [Unsplash License](https://unsplash.com/license) instead.
