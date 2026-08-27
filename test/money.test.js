import test from "node:test";
import assert from "node:assert/strict";
import { toCents, format, applyRate, assertCents } from "../src/money.js";

test("toCents parses numbers and strings into integer cents", () => {
  assert.equal(toCents(12.5), 1250);
  assert.equal(toCents("12.50"), 1250);
  assert.equal(toCents("0.07"), 7);
  assert.equal(toCents(0), 0);
  assert.equal(toCents("-3.20"), -320);
});

test("toCents survives the classic float problem", () => {
  // 0.1 + 0.2 === 0.30000000000000004 — the reason this module exists
  assert.equal(toCents(0.1) + toCents(0.2), toCents(0.3));
  assert.equal(toCents(1.005), 101);
});

test("toCents rejects anything that is not an amount", () => {
  assert.throws(() => toCents("12.345"), TypeError);
  assert.throws(() => toCents("twelve"), TypeError);
  assert.throws(() => toCents(NaN), TypeError);
  assert.throws(() => toCents(null), TypeError);
});

test("format renders cents for humans", () => {
  assert.equal(format(1250), "$12.50");
  assert.equal(format(7), "$0.07");
  assert.equal(format(0), "$0.00");
  assert.equal(format(-320), "-$3.20");
  assert.equal(format(1250, "€"), "€12.50");
});

test("applyRate rounds half away from zero", () => {
  assert.equal(applyRate(2609, 0.07), 183);   // 182.63
  assert.equal(applyRate(1000, 0.075), 75);
  assert.equal(applyRate(50, 0.5), 25);
  assert.equal(applyRate(-50, 0.5), -25);     // not -24, which Math.round gives
  assert.equal(applyRate(1000, 0), 0);
});

test("applyRate rejects invalid rates", () => {
  assert.throws(() => applyRate(100, -0.1), RangeError);
  assert.throws(() => applyRate(100, NaN), RangeError);
});

test("assertCents refuses fractional amounts", () => {
  assert.equal(assertCents(1250), 1250);
  assert.throws(() => assertCents(12.5), TypeError);
});
