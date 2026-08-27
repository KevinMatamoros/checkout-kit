import { assertCents, applyRate } from "./money.js";
import { resolve, amountFor } from "./discounts.js";

/**
 * @typedef {object} Line
 * @property {string} sku
 * @property {string} [name]
 * @property {number} unitPrice  integer cents
 * @property {number} quantity   positive integer
 */

/** Sum of every line, in cents. Validates as it goes. */
export function subtotal(items) {
  if (!Array.isArray(items)) throw new TypeError("items must be an array");
  return items.reduce((sum, item, i) => sum + lineTotal(item, i), 0);
}

export function lineTotal(item, index = 0) {
  const where = `items[${index}]`;
  if (!item || typeof item !== "object") throw new TypeError(`${where} must be an object`);
  const unitPrice = coerceInteger(item.unitPrice);
  const quantity = coerceInteger(item.quantity);

  assertCents(unitPrice);
  if (unitPrice < 0) throw new RangeError(`${where}.unitPrice cannot be negative`);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError(`${where}.quantity must be a positive integer, got ${item.quantity}`);
  }
  return unitPrice * quantity;
}

/**
 * Price a whole order.
 *
 * Order of operations matters and is deliberate: the discount comes off first,
 * then tax is charged on what the customer actually pays. Taxing before the
 * discount overcharges them, which is the kind of bug that reaches accounting
 * long before it reaches a test.
 *
 * @returns {{subtotal:number, discount:number, taxable:number, tax:number,
 *            total:number, code:(string|null), label:(string|null)}}
 */
export function checkout({ items, code = null, taxRate = 0 } = {}) {
  const sub = subtotal(items);
  const normalizedTaxRate =
    typeof taxRate === "string" ? (taxRate.trim() === "" ? NaN : Number(taxRate)) : taxRate;
  const discount = resolve(code);
  const discountCents = amountFor(discount, sub);
  const taxable = sub - discountCents;
  const tax = applyRate(taxable, normalizedTaxRate);

  return {
    subtotal: sub,
    discount: discountCents,
    taxable,
    tax,
    total: taxable + tax,
    code: discount ? code.trim().toUpperCase() : null,
    label: discount ? discount.label : null,
  };
}

function coerceInteger(value) {
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return value;
}
