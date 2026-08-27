import test from "node:test";
import assert from "node:assert/strict";
import { subtotal, lineTotal, checkout } from "../src/cart.js";

const ITEMS = [
  { sku: "mug",    name: "Enamel mug",   unitPrice: 1250, quantity: 2 },
  { sku: "sticker", name: "Logo sticker", unitPrice: 399, quantity: 1 },
];

test("subtotal multiplies and sums every line", () => {
  assert.equal(subtotal(ITEMS), 2899);
  assert.equal(subtotal([]), 0);
});

test("lineTotal validates the shape of an item", () => {
  assert.throws(() => lineTotal({ unitPrice: 100, quantity: 0 }), RangeError);
  assert.throws(() => lineTotal({ unitPrice: 100, quantity: 1.5 }), RangeError);
  assert.throws(() => lineTotal({ unitPrice: -100, quantity: 1 }), RangeError);
  assert.throws(() => lineTotal({ unitPrice: 12.5, quantity: 1 }), TypeError);
  assert.throws(() => lineTotal(null), TypeError);
});

test("lineTotal accepts integer-like strings from input fields", () => {
  assert.equal(lineTotal({ unitPrice: "1250", quantity: "2" }), 2500);
});

test("subtotal rejects a non-array", () => {
  assert.throws(() => subtotal("nope"), TypeError);
});

test("checkout prices a plain order", () => {
  const r = checkout({ items: ITEMS });
  assert.equal(r.subtotal, 2899);
  assert.equal(r.discount, 0);
  assert.equal(r.tax, 0);
  assert.equal(r.total, 2899);
  assert.equal(r.code, null);
});

test("tax is charged on the discounted amount, not the subtotal", () => {
  const r = checkout({ items: ITEMS, code: "SAVE10", taxRate: 0.07 });
  assert.equal(r.subtotal, 2899);
  assert.equal(r.discount, 290);
  assert.equal(r.taxable, 2609);
  assert.equal(r.tax, 183);          // 7% of 2609, not of 2899
  assert.equal(r.total, 2792);
});

test("checkout accepts taxRate as a numeric string", () => {
  const r = checkout({ items: ITEMS, code: "SAVE10", taxRate: "0.07" });
  assert.equal(r.tax, 183);
  assert.equal(r.total, 2792);
});

test("an unknown code is ignored rather than fatal", () => {
  const r = checkout({ items: ITEMS, code: "BOGUS", taxRate: 0.07 });
  assert.equal(r.discount, 0);
  assert.equal(r.code, null);
  assert.equal(r.total, 3102);
});

test("checkout never returns a negative total", () => {
  const cheap = [{ sku: "pin", unitPrice: 300, quantity: 1 }];
  const r = checkout({ items: cheap, code: "WELCOME5", taxRate: 0.07 });
  assert.equal(r.total, 0);
  assert.ok(r.total >= 0);
});

test("checkout with no arguments prices an empty order", () => {
  assert.throws(() => checkout(), TypeError);
  assert.equal(checkout({ items: [] }).total, 0);
});
