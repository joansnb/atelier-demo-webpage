# Atelier

Demo storefront for a premium fashion store. The homepage has a full-screen hero, category tiles, featured collections, new arrivals, a campaign image, a product spotlight and a services section, and it adapts to phones, tablets and desktops.

Product pages show large photos, price, category, stock state and related products. Collection pages list the new arrivals and the products in each category. Search finds products by name, category, color or material. Customers can create an account, sign in, see their account information and change their name, and admins have a protected area with no tools in it yet. Anyone can fill a shopping bag, with or without an account; it stays in that browser for 30 days. There is no checkout so far. Products, prices and copy are sample content.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Products, categories and stock are stored in Neon Postgres and read with Drizzle ORM. Better Auth handles accounts and sessions, stored in the same database.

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

To make someone an admin, have them sign up on the site, then run `pnpm auth:make-admin <email>`. To undo it, set `role` back to `customer` in `pnpm db:studio`.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app` | Routes, including the Better Auth handler at `/api/auth/*` |
| `src/components` | Storefront components: `site` (header, menu, footer), `home` (homepage sections), `product` (product page sections), `bag`, `search` and `account` (sign-in forms and account controls) |
| `src/lib/catalog.ts` | Product and category queries used by the pages |
| `src/lib/bag.ts` | Shopping bag: cookie, stock limits and subtotal |
| `src/lib/sample-data.ts` | Placeholder navigation, collections and editorial content |
| `src/db` | Drizzle client, schema and sample catalog seed |
| `drizzle` | Database migrations |
| `src/lib/auth.ts` | Better Auth server config |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/lib/session.ts` | Session, customer and admin checks for pages and Server Actions |
| `src/proxy.ts` | Redirects visitors without a session cookie away from `/account` and `/admin` |
| `src/lib/env.ts` | Required server environment variables |
| `drizzle.config.ts` | Drizzle Kit config, migrations output to `drizzle/` |

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`, `db:studio`, `auth:make-admin`

## Not set up yet

Email verification, password reset and social sign-in. The store doesn't send any email.

## License

The code is available under the [MIT License](LICENSE). The photos are from Unsplash and are covered by the [Unsplash License](https://unsplash.com/license) instead.
