"use server";

import { updateTag } from "next/cache";
import { brokenConstraint } from "@/db/errors";
import { insertProduct, saveProduct } from "@/lib/admin-catalog";
import { catalogTag } from "@/lib/catalog";
import {
  isId,
  parseNewProduct,
  parseProduct,
  type FieldErrors,
} from "@/lib/product-input";
import { requireAdmin } from "@/lib/session";

// Anyone can call these with any values, so each one checks the role first and
// then every argument. requireAdmin works by throwing: keep it outside `try`.

const PATH = "/admin/products";

export type ProductResult =
  | { ok: true }
  | { ok: false; message: string; errors?: FieldErrors };

const gone = { ok: false, message: "This product no longer exists." } as const;

const invalid = (errors: FieldErrors): ProductResult => ({
  ok: false,
  message: "Check the marked fields, then save again.",
  errors,
});

/** What to tell the admin when the database refuses a product. */
function explain(error: unknown): ProductResult {
  switch (brokenConstraint(error)) {
    case "products_slug_unique":
      return invalid({ slug: "Another product already uses this address." });
    case "products_category_id_categories_id_fk":
      return invalid({ categoryId: "This category no longer exists." });
  }
  console.error("Couldn't save a product", error);
  return {
    ok: false,
    message: "We couldn't save the product. Please try again.",
  };
}

export async function createProduct(form: FormData): Promise<ProductResult> {
  await requireAdmin(PATH);
  if (!(form instanceof FormData)) return invalid({});
  const input = parseNewProduct(form);
  if (!input.ok) return invalid(input.errors);

  try {
    await insertProduct(input.values);
  } catch (error) {
    return explain(error);
  }
  updateTag(catalogTag);
  return { ok: true };
}

export async function updateProduct(
  id: number,
  form: FormData,
): Promise<ProductResult> {
  await requireAdmin(PATH);
  if (!isId(id)) return gone;
  if (!(form instanceof FormData)) return invalid({});
  const input = parseProduct(form);
  if (!input.ok) return invalid(input.errors);

  try {
    if (!(await saveProduct(id, input.values))) return gone;
  } catch (error) {
    return explain(error);
  }
  updateTag(catalogTag);
  return { ok: true };
}
