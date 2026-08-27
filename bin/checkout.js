#!/usr/bin/env node
/**
 * checkout — price an order from the command line.
 *
 *   checkout --items 2x1250,1x399 --code SAVE10 --tax 0.07
 *
 * Item syntax is QUANTITYxUNIT_PRICE_IN_CENTS, comma separated.
 */
import { checkout, format } from "../src/index.js";

function parseItems(spec) {
  return spec.split(",").filter(Boolean).map((part, i) => {
    const match = /^(\d+)x(\d+)$/.exec(part.trim());
    if (!match) {
      throw new Error(`Item ${i + 1} ("${part.trim()}") is not QUANTITYxCENTS, e.g. 2x1250`);
    }
    return { sku: `item-${i + 1}`, quantity: Number(match[1]), unitPrice: Number(match[2]) };
  });
}

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
}

function main() {
  if (process.argv.includes("--help") || process.argv.length <= 2) {
    console.log(`checkout --items 2x1250,1x399 [--code SAVE10] [--tax 0.07]

  --items  QUANTITYxCENTS pairs, comma separated   (required)
  --code   discount code: SAVE10, SAVE25, WELCOME5
  --tax    tax rate as a decimal, e.g. 0.07`);
    return 0;
  }

  const items = parseItems(arg("items", ""));
  if (items.length === 0) throw new Error("No items. Try --items 2x1250");

  const r = checkout({ items, code: arg("code"), taxRate: Number(arg("tax", 0)) });
  const row = (label, cents) => `  ${label.padEnd(22)}${format(cents).padStart(10)}`;

  console.log(`\n  ${items.length} line${items.length === 1 ? "" : "s"}\n`);
  console.log(row("Subtotal", r.subtotal));
  if (r.discount > 0) console.log(row(`Discount (${r.code})`, -r.discount));
  if (r.tax > 0) console.log(row("Tax", r.tax));
  console.log(row("Total", r.total));
  if (r.label) console.log(`\n  Applied: ${r.label}`);
  console.log("");
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(1);
}
