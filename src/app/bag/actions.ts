"use server";

import { refresh } from "next/cache";
import { addOne, removeLine, setQuantity } from "@/lib/bag";

// Anyone can call these with any values, so they check every argument. They
// never accept a price. No sign-in is needed: a request can only change the
// bag in its own cookie.

const isPositiveInteger = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) > 0 &&
  (value as number) < 1_000_000_000;

export type BagResult = { ok: boolean; message: string };

const unavailable: BagResult = {
  ok: false,
  message: "This piece is no longer available.",
};

export async function addToBag(productId: number): Promise<BagResult> {
  if (!isPositiveInteger(productId)) return unavailable;

  const result = await addOne(productId);
  switch (result.status) {
    case "added":
      return { ok: true, message: "Added to your bag." };
    case "limit":
      return {
        ok: false,
        message: `Only ${result.stock} available, and your bag already has ${
          result.stock === 1 ? "it" : "them all"
        }.`,
      };
    case "sold-out":
      return { ok: false, message: "This piece has just sold out." };
    case "full":
      return {
        ok: false,
        message: "Your bag is full. Remove a piece to add another.",
      };
    case "missing":
      return unavailable;
  }
}

export async function setBagQuantity(
  productId: number,
  quantity: number,
): Promise<BagResult> {
  if (!isPositiveInteger(productId)) return unavailable;
  if (!isPositiveInteger(quantity)) {
    return { ok: false, message: "Choose a quantity of 1 or more." };
  }

  const saved = await setQuantity(productId, quantity);
  if (saved === null) {
    // Nothing was saved, so ask for the current bag explicitly.
    refresh();
    return unavailable;
  }
  return saved < quantity
    ? { ok: false, message: `Only ${saved} available.` }
    : { ok: true, message: "" };
}

export async function removeFromBag(productId: number): Promise<BagResult> {
  if (!isPositiveInteger(productId)) return unavailable;
  await removeLine(productId);
  return { ok: true, message: "" };
}
