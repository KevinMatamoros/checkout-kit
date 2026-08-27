/**
 * Money is stored as integer cents. Never as a float.
 *
 * 0.1 + 0.2 === 0.30000000000000004, and a checkout that is off by a hundredth
 * of a cent per line becomes a reconciliation problem at the end of the month.
 * Every amount that crosses this module's boundary is an integer.
 */

/**
 * Parse "12.50" or 12.5 into integer cents.
 *
 * Strings are strict: at most two decimals, because "12.345" as a price is a
 * data error worth surfacing rather than silently rounding.
 *
 * Numbers go through their shortest string representation first. Multiplying
 * directly would reintroduce the very bug this module exists to avoid:
 * 1.005 * 100 is 100.49999999999999, which rounds to the wrong cent. String(1.005)
 * is "1.005", and shifting the decimal point textually gets it right.
 */
export function toCents(amount) {
  if (typeof amount === "number") {
    if (!Number.isFinite(amount)) throw new TypeError(`Not a finite amount: ${amount}`);
    const text = String(amount);
    if (text.includes("e") || text.includes("E")) {
      throw new RangeError(`Amount out of range for cents: ${amount}`);
    }
    return shiftDecimal(text);
  }
  if (typeof amount === "string") {
    if (!/^-?\d+(\.\d{1,2})?$/.test(amount.trim())) {
      throw new TypeError(`Not a valid amount: "${amount}"`);
    }
    return shiftDecimal(amount.trim());
  }
  throw new TypeError(`Cannot read an amount from ${typeof amount}`);
}

/**
 * Move the decimal point two places right, rounding half away from zero.
 * Done on the digits themselves, so no float arithmetic is involved.
 */
function shiftDecimal(text) {
  const [, sign, whole, frac = ""] = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
  const padded = frac.padEnd(3, "0");
  let cents = Number(whole) * 100 + Number(padded.slice(0, 2));
  if (Number(padded[2]) >= 5) cents += 1;
  return sign === "-" ? -cents : cents;
}

/** Format integer cents for display: 1250 -> "$12.50" */
export function format(cents, currency = "$") {
  assertCents(cents);
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${currency}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Apply a rate (0.07 = 7%) to an amount in cents, rounding half away from zero.
 * Banks and tax authorities round half up on positive amounts; Math.round()
 * rounds half toward +Infinity, which is wrong for negative amounts.
 */
export function applyRate(cents, rate) {
  assertCents(cents);
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate < 0) {
    throw new RangeError(`Rate must be a finite number >= 0, got ${rate}`);
  }
  const raw = cents * rate;
  return Math.sign(raw) * Math.round(Math.abs(raw));
}

export function assertCents(value) {
  if (!Number.isInteger(value)) {
    throw new TypeError(`Amount must be integer cents, got ${value}`);
  }
  return value;
}
