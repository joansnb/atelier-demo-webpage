import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNotNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

// Storefront reads. Results, including stock, can be a few minutes old, so
// anything that sells a product must read its stock from the database instead.

/** On every read here. Admin changes expire it, so the store shows them at once. */
export const catalogTag = "catalog";

const productFields = {
  id: products.id,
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
  cacheTag(catalogTag);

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

export async function getCategory(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  const [category] = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return category ?? null;
}

export async function getCategorySlugs() {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  return db.select({ slug: categories.slug }).from(categories);
}

/** Every product in the category, newest first. */
export async function getCategoryProducts(categoryId: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  return selectProducts()
    .where(eq(products.categoryId, categoryId))
    .orderBy(desc(products.createdAt), desc(products.id));
}

export async function getNewArrivals(count = 8) {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  return selectProducts()
    .orderBy(desc(products.createdAt), desc(products.id))
    .limit(count);
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  const [product] = await selectProducts()
    .where(eq(products.slug, slug))
    .limit(1);
  return product ?? null;
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  return db.select({ slug: products.slug }).from(products);
}

/** Products that match every word of what a shopper typed, best match first. */
export async function searchProducts(query: string) {
  // Letters and numbers only, so words are safe in tsquery and LIKE patterns.
  const words = query
    .slice(0, 80)
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .match(/[\p{L}\p{M}\p{N}]+/gu);
  return words ? findProducts(words) : [];
}

async function findProducts(words: string[]) {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  // The description is left out: it mentions other items to wear with a piece.
  const text = sql`(
    setweight(to_tsvector('english', ${products.name}), 'A') ||
    setweight(to_tsvector('english', ${categories.name} || ' ' || ${products.detail}), 'B') ||
    setweight(to_tsvector('english', array_to_string(${products.details}, ' ')), 'C')
  )`;
  const toQuery = (value: string) => sql`to_tsquery('english', ${value})`;
  const all = toQuery(words.map((word) => `${word}:*`).join(" & "));

  // Finds "coats" in "overcoat". Short words would match too much: "red" is in
  // "structured".
  const inName = (word: string) => {
    const stem = word.replace(/s$/, "");
    return stem.length > 3 ? ilike(products.name, `%${stem}%`) : undefined;
  };

  return selectProducts()
    .where(
      and(
        // False when there are only words such as "the" and "for", which
        // to_tsquery drops. Next to other words they are ignored.
        sql`numnode(${all}) > 0`,
        ...words.map((word) => {
          const one = toQuery(`${word}:*`);
          return or(
            sql`numnode(${one}) = 0`,
            sql`${text} @@ ${one}`,
            inName(word),
          );
        }),
      ),
    )
    .orderBy(
      desc(sql`ts_rank(${text}, ${all})`),
      desc(products.createdAt),
      desc(products.id),
    );
}

/** Other products, with those from the same category first. */
export async function getRelatedProducts(
  slug: string,
  categoryId: number,
  count = 4,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag(catalogTag);

  return selectProducts()
    .where(ne(products.slug, slug))
    .orderBy(
      desc(eq(products.categoryId, categoryId)),
      desc(products.createdAt),
      desc(products.id),
    )
    .limit(count);
}
