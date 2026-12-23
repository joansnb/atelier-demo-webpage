"use server";

import { refresh, updateTag } from "next/cache";
import { changeStock, saveStock } from "@/lib/admin-catalog";
import { catalogTag } from "@/lib/catalog";
import { isId, parseStock, parseUnits } from "@/lib/product-input";
import { requireAdmin } from "@/lib/session";

// Anyone can call these with any values, so each one checks the role first and
// then every argument. requireAdmin works by throwing: keep it outside `try`.

const PATH = "/admin/inventory";

export type StockResult = {
  ok: boolean;
  /** What happened, in both cases. */
  message: string;
  /** Not saved, because the admin's number was based on old stock. */
  stale?: boolean;
};

const refuse = (message: string): StockResult => ({ ok: false, message });

const gone = "This product no longer exists.";
const failed = "We couldn't save the stock. Please try again.";

/** Adds or removes units, on top of whatever is being sold meanwhile. */
export async function changeUnits(
  id: number,
  direction: "add" | "remove",
  typed: string,
): Promise<StockResult> {
  await requireAdmin(PATH);
  if (!isId(id)) return refuse(gone);
  if (direction !== "add" && direction !== "remove") return refuse(failed);
  const units = typeof typed === "string" ? parseUnits(typed) : null;
  if (units === null) return refuse("Enter a whole number from 1 to 9,999.");

  const adding = direction === "add";
  let result;
  try {
    result = await changeStock(id, adding ? units : -units);
  } catch (error) {
    console.error("Couldn't change stock", error);
    return refuse(failed);
  }
  if (!result) return refuse(gone);
  if (!result.saved) {
    refresh();
    return refuse(
      adding
        ? "Not saved: the total can't be over 999,999."
        : `Not saved: only ${result.stock} available.`,
    );
  }
  updateTag(catalogTag);
  return {
    ok: true,
    message: `${adding ? "Added" : "Removed"} ${units}. ${result.stock} available now.`,
  };
}

/**
 * Sets the total. `expected` is the stock that the admin was looking at when
 * they started typing: if it has changed since, nothing is saved.
 */
export async function setStock(
  id: number,
  expected: number,
  typed: string,
): Promise<StockResult> {
  await requireAdmin(PATH);
  if (!isId(id)) return refuse(gone);
  const stock = typeof typed === "string" ? parseStock(typed) : null;
  if (stock === null) return refuse("Enter a whole number from 0 to 999,999.");
  // Compared with an integer column, which refuses anything else.
  if (!Number.isInteger(expected) || Math.abs(expected) > 1_000_000_000) {
    return refuse(failed);
  }

  let result;
  try {
    result = await saveStock(id, expected, stock);
  } catch (error) {
    console.error("Couldn't set stock", error);
    return refuse(failed);
  }
  if (!result) return refuse(gone);
  if (!result.saved) {
    refresh();
    return {
      ok: false,
      stale: true,
      message: `Not saved: stock changed to ${result.stock} in the meantime. Check the count, then enter the total again.`,
    };
  }
  updateTag(catalogTag);
  return { ok: true, message: `Saved. ${result.stock} available now.` };
}
