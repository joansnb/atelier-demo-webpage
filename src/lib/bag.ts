import { eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/db";
import { products } from "@/db/schema";
import { env } from "@/lib/env";

// Server-only. The cookie holds product ids and quantities and nothing else:
// names, prices and stock are always read from the database, uncached.

const COOKIE = "atelier-bag";
const MAX_AGE = 60 * 60 * 24 * 30;
/** Keeps the cookie well under the 4 KB browsers allow. */
const MAX_LINES = 50;

/** Quantities by product id, in the order they were added. */
type SavedBag = Map<number, number>;

/** Reads "12.2_7.1" (id.quantity). Skips anything that doesn't fit. */
function parseBag(value = ""): SavedBag {
  const saved: SavedBag = new Map();
  for (const part of value.split("_").slice(0, MAX_LINES)) {
    // Nine digits always fit in a Postgres integer.
    const match = /^([1-9]\d{0,8})\.([1-9]\d{0,8})$/.exec(part);
    if (match) saved.set(Number(match[1]), Number(match[2]));
  }
  return saved;
}

async function readSavedBag() {
  return parseBag((await cookies()).get(COOKIE)?.value);
}

/** Only works in Server Actions. Also makes Next.js re-render the page. */
async function saveBag(saved: SavedBag) {
  const value = [...saved].map((line) => line.join(".")).join("_");
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.BETTER_AUTH_URL.startsWith("https://"),
    path: "/",
    maxAge: value ? MAX_AGE : 0,
  });
}

/** The bag with current prices and stock. Read once per request. */
export const getBag = cache(async () => {
  // Keeps the query out of prefetches, as in getSession.
  await connection();
  const saved = await readSavedBag();

  const rows =
    saved.size > 0
      ? await db
          .select({
            id: products.id,
            slug: products.slug,
            name: products.name,
            detail: products.detail,
            priceCents: products.priceCents,
            stock: products.stock,
            photos: products.photos,
          })
          .from(products)
          .where(inArray(products.id, [...saved.keys()]))
      : [];
  const byId = new Map(rows.map((row) => [row.id, row]));

  // Products that no longer exist are left out.
  const lines = [...saved].flatMap(([id, wanted]) => {
    const product = byId.get(id);
    if (!product) return [];
    const quantity = Math.min(wanted, product.stock);
    return [
      { product, wanted, quantity, totalCents: quantity * product.priceCents },
    ];
  });

  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotalCents: lines.reduce((sum, line) => sum + line.totalCents, 0),
  };
});

export type BagLine = Awaited<ReturnType<typeof getBag>>["lines"][number];

/** Current stock, or null if there is no such product. */
async function readStock(id: number) {
  const [row] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return row?.stock ?? null;
}

type AddResult =
  | { status: "added" }
  | { status: "limit"; stock: number }
  | { status: "sold-out" | "full" | "missing" };

/** Adds one, unless the bag already holds all the stock. */
export async function addOne(id: number): Promise<AddResult> {
  const stock = await readStock(id);
  if (stock === null) return { status: "missing" };
  if (stock === 0) return { status: "sold-out" };

  const saved = await readSavedBag();
  if (!saved.has(id) && saved.size >= MAX_LINES) return { status: "full" };
  const current = saved.get(id) ?? 0;
  if (current >= stock) return { status: "limit", stock };

  await saveBag(saved.set(id, current + 1));
  return { status: "added" };
}

/**
 * Changes a line that is already in the bag, up to the current stock. Returns
 * the quantity saved, or null if the line is gone or sold out.
 */
export async function setQuantity(id: number, quantity: number) {
  const stock = await readStock(id);
  const saved = await readSavedBag();
  if (!stock || !saved.has(id)) return null;

  const allowed = Math.min(quantity, stock);
  await saveBag(saved.set(id, allowed));
  return allowed;
}

export async function removeLine(id: number) {
  const saved = await readSavedBag();
  saved.delete(id);
  await saveBag(saved);
}
