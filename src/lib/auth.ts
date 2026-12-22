import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "admin"],
        required: true,
        defaultValue: "customer",
        // Sign-up requests can't set it. Use `pnpm auth:make-admin` instead.
        input: false,
      },
    },
  },
  // In the database so that every instance of the app shares the counts.
  // Better Auth only enforces limits in production.
  rateLimit: { storage: "database" },
  // nextCookies must stay the last plugin.
  plugins: [nextCookies()],
});
