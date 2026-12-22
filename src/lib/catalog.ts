import { asc, desc, eq, isNotNull, ne } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

// Storefront reads. Results, including stock, can be a few minutes old, so
// anything that sells a product must read its stock from the database instead.

const productFields = {
  slug: products.slug,
  name: products.name,
  detail: products.detail,
  description: products.description,
  label: products.label,
  priceCents: products.priceCents,
  stock: products.stock,
  details: products.details,
  photos: products.photos,
  category: {
    id: categories.id,
    slug: categories.slug,
    name: categories.name,
  },
};

const selectProducts = () =>
  db
    .select(productFields)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id));

export type Product = Awaited<ReturnType<typeof selectProducts>>[number];

/** Categories with a photo, in the order they were added. */
export async function getCategoryTiles() {
  "use cache";
  cacheLife("minutes");

  const rows = await db
    .select({
      slug: categories.slug,
      name: categories.name,
      photo: categories.photo,
    })
    .from(categories)
    .where(isNotNull(categories.photo))
    .orderBy(asc(categories.id));
  return rows.flatMap(({ photo, ...row }) => (photo ? [{ ...row, photo }] : []));
}

export async function getNewArrivals(count = 8) {
  "use cache";
  cacheLife("minutes");

  return selectProducts()
    .orderBy(desc(products.createdAt), desc(products.id))
    .limit(count);
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");

  const [product] = await selectProducts()
    .where(eq(products.slug, slug))
    .limit(1);
  return product ?? null;
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("minutes");

  return db.select({ slug: products.slug }).from(products);
}

/** Other products, with those from the same category first. */
export async function getRelatedProducts(
  slug: string,
  categoryId: number,
  count = 4,
) {
  "use cache";
  cacheLife("minutes");

  return selectProducts()
    .where(ne(products.slug, slug))
    .orderBy(
      desc(eq(products.categoryId, categoryId)),
      desc(products.createdAt),
      desc(products.id),
    )
    .limit(count);
}
