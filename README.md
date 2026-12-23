# Atelier

Demo storefront for a premium fashion store. The homepage has a full-screen hero, category tiles, featured collections, new arrivals, a campaign image, a product spotlight and a services section, and it adapts to phones, tablets and desktops.

Product pages show large photos, price, category, stock state and related products. Collection pages list the new arrivals and the products in each category. Search finds products by name, category, color or material. Customers can create an account, sign in, see their orders and account information and change their name, and admins have a protected area where they can create and edit products, find low or sold-out ones and change their stock. Its pages for categories and orders have no tools in them yet. Anyone can fill a shopping bag, with or without an account; it stays in that browser for 30 days. Checkout uses Stripe's hosted payment page, in euros, with shipping to Spain only. Products, prices and copy are sample content.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Products, categories and stock are stored in Neon Postgres and read with Drizzle ORM. Better Auth handles accounts and sessions, stored in the same database.

## Setup

Requires Node 24 or later. Create a `.env.local` file in the project root with these variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string, from Connect in the Neon console |
| `BETTER_AUTH_SECRET` | Random secret, for example from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Base URL of the app, `http://localhost:3000` in development |
| `STRIPE_SECRET_KEY` | Stripe test key with write access to Checkout Sessions only (starts with `rk_test_`) |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the webhook (starts with `whsec_`), see [Payments](#payments) |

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

## Payments

Stripe confirms payments through a webhook at `/api/stripe/webhook`. It handles these four **thin** events:

- `v1.checkout.session.completed`
- `v1.checkout.session.async_payment_succeeded`
- `v1.checkout.session.async_payment_failed`
- `v1.checkout.session.expired`

In development, use the [Stripe CLI](https://docs.stripe.com/cli) to forward them to `http://localhost:3000/api/stripe/webhook`, and put the signing secret that `stripe listen` prints in `STRIPE_WEBHOOK_SECRET`. In production, add a webhook endpoint for them in the Stripe Dashboard and use its secret.

Checkout reserves stock for about 30 minutes. Unpaid orders give it back when Stripe reports that the payment page expired. No tax is calculated.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app` | Routes, including the Better Auth handler at `/api/auth/*` |
| `src/components` | Storefront components: `site` (header, menu, footer), `home` (homepage sections), `product` (product page sections), `bag`, `search`, `account` (sign-in forms and account controls) and `admin` (admin navigation and forms) |
| `src/lib/catalog.ts` | Cached product and category queries used by the store's pages |
| `src/lib/admin-catalog.ts` | Uncached product queries and changes for the admin pages |
| `src/lib/product-input.ts` | Validation of what admins enter for a product |
| `src/lib/bag.ts` | Shopping bag: cookie, stock limits and subtotal |
| `src/lib/orders.ts` | Orders: stock reservation, Stripe sessions and payment status |
| `src/lib/checkout.ts` | Connects the browser's bag and order cookies to its order |
| `src/app/checkout` | Checkout actions, return and cancel routes, and the confirmation page |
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

`dev`, `build`, `start`, `lint`, `typecheck`, `test`, `db:generate`, `db:migrate`, `db:seed`, `db:studio`, `auth:make-admin`

## Not set up yet

Email verification, password reset and social sign-in. The store doesn't send any email.

## License

The code is available under the [MIT License](LICENSE). The photos are from Unsplash and are covered by the [Unsplash License](https://unsplash.com/license) instead.
