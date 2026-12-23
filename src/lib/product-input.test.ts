// Run with `pnpm test`. Node loads these files directly, so runtime imports
// need relative .ts paths.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isId,
  MAX_STOCK,
  parseNewProduct,
  parsePrice,
  parseProduct,
  parseStock,
  parseUnits,
} from "./product-input.ts";

test("parseStock accepts whole numbers from 0 to the limit", () => {
  assert.equal(parseStock("0"), 0);
  assert.equal(parseStock(" 12 "), 12);
  assert.equal(parseStock("007"), 7);
  assert.equal(parseStock(String(MAX_STOCK)), MAX_STOCK);
});

test("parseStock refuses everything else", () => {
  const refused = ["", " ", "-1", "+1", "1.5", "1,5", "1e2", "0x1", "abc"];
  for (const text of [...refused, "NaN", "Infinity", "1000000", "1 2", "١"]) {
    assert.equal(parseStock(text), null, text);
  }
});

test("parseUnits accepts whole numbers from 1 to 9,999", () => {
  assert.equal(parseUnits("1"), 1);
  assert.equal(parseUnits(" 25 "), 25);
  assert.equal(parseUnits("9999"), 9999);
});

test("parseUnits refuses zero, signs and everything else", () => {
  for (const text of ["", "0", "000", "-5", "+5", "1.5", "1e2", "10000", "x"]) {
    assert.equal(parseUnits(text), null, text);
  }
});

test("isId accepts only positive integers that fit in the database", () => {
  assert.equal(isId(1), true);
  for (const value of [0, -1, 1.5, NaN, Infinity, 1e9, "1", null, undefined]) {
    assert.equal(isId(value), false, String(value));
  }
});

test("parsePrice reads euros as whole cents", () => {
  assert.equal(parsePrice("1890"), 189000);
  assert.equal(parsePrice("1890.5"), 189050);
  assert.equal(parsePrice("1890,50"), 189050);
  assert.equal(parsePrice("0.29"), 29);
  for (const text of ["", "1,890", "1.890", "-5", "1e3", "1234567"]) {
    assert.equal(parsePrice(text), null, text);
  }
});

const productForm = (changes: Record<string, string> = {}) => {
  const form = new FormData();
  const values = {
    name: "Wool coat",
    detail: "Black",
    description: "A coat.",
    categoryId: "1",
    price: "1890",
    stock: "3",
    details: "Wool",
    "photo-0-src": "https://images.unsplash.com/photo-1",
    "photo-0-alt": "A coat",
    ...changes,
  };
  for (const [name, value] of Object.entries(values)) form.append(name, value);
  return form;
};

test("a new product needs a valid stock", () => {
  const created = parseNewProduct(productForm());
  assert.ok(created.ok);
  assert.equal(created.values.stock, 3);

  const refused = parseNewProduct(productForm({ stock: "-1" }));
  assert.ok(!refused.ok);
  assert.deepEqual(Object.keys(refused.errors), ["stock"]);
});

test("editing a product never carries its stock", () => {
  const edited = parseProduct(productForm({ stock: "999" }));
  assert.ok(edited.ok);
  assert.equal("stock" in edited.values, false);
});
