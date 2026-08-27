import { assertCents, applyRate } from "./money.js";

/**
 * The discount codes this shop honours.
 *
 * Kept as plain data on purpose: adding a code is a one-line diff that reads
 * clearly in a pull request, which is the whole point of a small commit.
 */
export const CODES = Object.freeze({
  SAVE10:   { kind: "percentage", rate: 0.10, label: "10% off" },
  SAVE25:   { kind: "percentage", rate: 0.25, label: "25% off" },
  WELCOME5: { kind: "fixed",      cents: 500, label: "$5.00 off your first order" },
  LOYALTY15: { kind: "percentage", rate: 0.15, label: "15% off, thanks for coming back" },
});

/** Look up a code, case-insensitively. Returns null when it does not exist. */
export function resolve(code) {
  if (typeof code !== "string") return null;
  return CODES[code.trim().toUpperCase()] ?? null;
}

/**
 * How much a discount takes off a given subtotal, in cents.
 *
 * A discount can never exceed the subtotal — otherwise a $5 coupon on a $3
 * order would produce a negative total, and we would be paying the customer.
 */
export function amountFor(discount, subtotalCents) {
  assertCents(subtotalCents);
  if (!discount) return 0;

  const raw =
    discount.kind === "percentage" ? applyRate(subtotalCents, discount.rate)
    : discount.kind === "fixed"    ? discount.cents
    : (() => { throw new TypeError(`Unknown discount kind: ${discount.kind}`); })();

  return Math.min(raw, subtotalCents);
}
