import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, products } from "@/db/schema";
import { MAX_STOCK, type ProductValues } from "@/lib/product-input";

// Server-only. Uncached catalog reads and changes for the admin pages. Nothing
// here checks the role: call requireAdmin first. After a change, the action
// must expire `catalogTag` so the store shows it.

/** Units that unpaid orders hold, by product. They're already out of `stock`. */
const heldUnits = db
  .select({
    productId: orderItems.productId,
    units: sql<number>`sum(${orderItems.quantity})::int`.as("units"),
  })
  .from(orderItems)
  .innerJoin(orders, eq(orderItems.orderId, orders.id))
  .where(inArray(orders.paymentStatus, ["pending", "processing"]))
  .groupBy(orderItems.productId)
  .as("held");

const selectProducts = () =>
  db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      detail: products.detail,
      description: products.description,
      label: products.label,
      priceCents: products.priceCents,
      stock: products.stock,
      held: sql<number>`coalesce(${heldUnits.units}, 0)`,
      details: products.details,
      photos: products.photos,
      category: { id: categories.id, name: categories.name },
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(heldUnits, eq(heldUnits.productId, products.id));

export type AdminProduct = Awaited<ReturnType<typeof selectProducts>>[number];

/** Every product, newest first. */
export async function getAdminProducts() {
  return selectProducts().orderBy(desc(products.createdAt), desc(products.id));
}

/** Every product, lowest stock first. */
export async function getInventory() {
  return selectProducts().orderBy(asc(products.stock), asc(products.name));
}

export async function getAdminProduct(id: number) {
  const [product] = await selectProducts().where(eq(products.id, id)).limit(1);
  return product ?? null;
}

export async function getCategoryOptions() {
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));
}

export async function insertProduct(
  values: ProductValues & { slug: string; stock: number },
) {
  await db.insert(products).values(values);
}

/** Leaves the slug and stock alone. Returns false if the product is gone. */
export async function saveProduct(id: number, values: ProductValues) {
  const rows = await db
    .update(products)
    .set(values)
    .where(eq(products.id, id))
    .returning({ id: products.id });
  return rows.length > 0;
}

/**
 * Changes stock only if it's still `expected`, so that an order placed in the
 * meantime isn't overwritten. Returns the stock that is there now, or null if
 * the product is gone.
 */
export async function saveStock(id: number, expected: number, stock: number) {
  const [saved] = await db
    .update(products)
    .set({ stock })
    .where(and(eq(products.id, id), eq(products.stock, expected)))
    .returning({ stock: products.stock });
  if (saved) return { saved: true, stock: saved.stock };
  return readUnsaved(id);
}

/**
 * Adds units, or removes them if `change` is negative. It works from the stock
 * in the database, so an order placed at the same time is kept. Changes nothing
 * if the result would be under 0 or over the limit. Returns the stock that is
 * there now, or null if the product is gone.
 */
export async function changeStock(id: number, change: number) {
  const next = sql`${products.stock} + ${change}`;
  const [saved] = await db
    .update(products)
    .set({ stock: next })
    .where(and(eq(products.id, id), sql`${next} between 0 and ${MAX_STOCK}`))
    .returning({ stock: products.stock });
  if (saved) return { saved: true, stock: saved.stock };
  return readUnsaved(id);
}

/** The stock of a product that wasn't changed, or null if it's gone. */
async function readUnsaved(id: number) {
  const [current] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return current ? { saved: false, stock: current.stock } : null;
}
