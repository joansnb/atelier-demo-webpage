# Atelier

Demo homepage for a premium fashion store. It has a full-screen hero, category tiles, featured collections, new arrivals, a campaign image, a product spotlight and a services section, and it adapts to phones, tablets and desktops.

Only the homepage is built so far. Products, prices and copy are sample content.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Better Auth, Drizzle ORM and Neon Postgres are connected but not used by the page yet.

## Setup

```bash
pnpm install
pnpm dev
```

The homepage runs without any configuration. Auth, the database and `pnpm build` need a `.env.local` file in the project root with these variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string, from Connect in the Neon console |
| `BETTER_AUTH_SECRET` | Random secret, for example from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Base URL of the app, `http://localhost:3000` in development |

Never commit `.env` files. Git ignores all of them.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app` | Routes, including the Better Auth handler at `/api/auth/*` |
| `src/components` | Storefront components: `site` (header, menu, footer) and `home` (homepage sections) |
| `src/lib/sample-data.ts` | Placeholder products, collections and photos |
| `src/db` | Drizzle client and schema (currently empty) |
| `src/lib/auth.ts` | Better Auth server config |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/lib/env.ts` | Required server environment variables |
| `drizzle.config.ts` | Drizzle Kit config, migrations output to `drizzle/` |

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:studio`

## Not set up yet

`/api/auth/*` returns a 500 "schema mismatch" error until the Better Auth tables exist. When you are ready, run `pnpm dlx auth generate --config src/lib/auth.ts --output src/db/schema.ts`, then `pnpm db:generate` and `pnpm db:migrate`. Sign-in methods also still need to be enabled in `src/lib/auth.ts`.

## License

The code is available under the [MIT License](LICENSE). The photos are from Unsplash and are covered by the [Unsplash License](https://unsplash.com/license) instead.
