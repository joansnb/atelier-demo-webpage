/** The database's name for the rule that a query broke, if it broke one. */
export function brokenConstraint(error: unknown): string | undefined {
  if (!(error instanceof Error)) return undefined;
  if ("constraint" in error && typeof error.constraint === "string") {
    return error.constraint;
  }
  return brokenConstraint(error.cause);
}
