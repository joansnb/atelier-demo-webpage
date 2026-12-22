function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See the Setup section in README.md.`);
  }
  return value;
}

/** Server-only environment variables. Do not import from client components. */
export const env = {
  DATABASE_URL: required("DATABASE_URL", process.env.DATABASE_URL),
  BETTER_AUTH_SECRET: required(
    "BETTER_AUTH_SECRET",
    process.env.BETTER_AUTH_SECRET,
  ),
  BETTER_AUTH_URL: required("BETTER_AUTH_URL", process.env.BETTER_AUTH_URL),
  STRIPE_SECRET_KEY: required(
    "STRIPE_SECRET_KEY",
    process.env.STRIPE_SECRET_KEY,
  ),
  STRIPE_WEBHOOK_SECRET: required(
    "STRIPE_WEBHOOK_SECRET",
    process.env.STRIPE_WEBHOOK_SECRET,
  ),
};
