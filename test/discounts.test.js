import test from "node:test";
import assert from "node:assert/strict";
import { resolve, amountFor, CODES } from "../src/discounts.js";

test("resolve is case- and whitespace-insensitive", () => {
  assert.equal(resolve("SAVE10"), CODES.SAVE10);
  assert.equal(resolve("save10"), CODES.SAVE10);
  assert.equal(resolve("  Save10 "), CODES.SAVE10);
});

test("resolve returns null for anything unknown", () => {
  assert.equal(resolve("NOPE"), null);
  assert.equal(resolve(""), null);
  assert.equal(resolve(null), null);
  assert.equal(resolve(42), null);
});

test("percentage discounts come off the subtotal", () => {
  assert.equal(amountFor(CODES.SAVE10, 2899), 290);   // 289.9 rounds up
  assert.equal(amountFor(CODES.SAVE25, 2000), 500);
});

test("fixed discounts take a flat amount", () => {
  assert.equal(amountFor(CODES.WELCOME5, 2000), 500);
});

test("a discount never exceeds the subtotal", () => {
  // A $5 coupon on a $3 order must not hand money back to the customer
  assert.equal(amountFor(CODES.WELCOME5, 300), 300);
  assert.equal(amountFor(CODES.WELCOME5, 0), 0);
});

test("no code means no discount", () => {
  assert.equal(amountFor(null, 2000), 0);
});

test("LOYALTY15 takes 15% off for returning customers", () => {
  assert.equal(amountFor(CODES.LOYALTY15, 2000), 300);
  assert.equal(CODES.LOYALTY15.label, "15% off, thanks for coming back");
});
