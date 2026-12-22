// Gives an existing account the admin role: pnpm auth:make-admin <email>
// Node runs this file directly, so runtime imports need relative .ts paths.
import nextEnv from "@next/env";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { user } from "./auth-schema.ts";

async function makeAdmin(email: string | undefined) {
  if (!email) throw new Error("Usage: pnpm auth:make-admin <email>");

  // Load .env files the same way Next.js does.
  nextEnv.loadEnvConfig(process.cwd());
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Missing environment variable DATABASE_URL.");

  // Better Auth stores emails in lowercase.
  const updated = await drizzle(url)
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email.toLowerCase()))
    .returning({ email: user.email });
  if (updated.length === 0) {
    throw new Error(`No account uses ${email}. Sign up on the site first.`);
  }
  console.log(`${updated[0].email} is now an admin.`);
}

makeAdmin(process.argv[2]).catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
