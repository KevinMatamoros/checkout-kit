# checkout-kit

A tiny, dependency-free checkout calculator. **Cents in, cents out.**

```bash
npx checkout --items 2x1250,1x399 --code SAVE10 --tax 0.07
```

```
  2 lines

  Subtotal                  $28.99
  Discount (SAVE10)         -$2.90
  Tax                        $1.83
  Total                     $27.92

  Applied: 10% off
```

> **This repo is the example for the *Git Beyond the Basics II* workshop.**
> Small enough to read in five minutes, real enough that every demo happens on code
> that actually does something.

### Workshop coverage

| Topic | Where it lives here |
|---|---|
| `checkout` · `switch` · `restore` | [WORKSHOP.md § Stop 01](WORKSHOP.md#stop-01--undo) |
| `reset` (soft / mixed / hard) | The `feature/loyalty-discount` branch — three throwaway commits to squash |
| `revert` | A one-line break in `src/cart.js` that fails two tests, reverted live |
| `reflog` | Recovering the pre-squash commit |
| Merge strategies | The open pull request — three buttons, three histories |
| `tag` | `npm version` + the annotated `v1.0.0` tag |
| Releases | [`.github/workflows/release.yml`](.github/workflows/release.yml) + [`release.yml`](.github/release.yml) note categories |
| GitHub Actions | [`ci.yml`](.github/workflows/ci.yml) — a Node 20/22 matrix, `concurrency`, `uses` vs `run` |
| Workflow automations | [`labeler.yml`](.github/workflows/labeler.yml) · [`stale.yml`](.github/workflows/stale.yml) · [`dependabot.yml`](.github/dependabot.yml) · [`CODEOWNERS`](.github/CODEOWNERS) — all indexed in [`.github/README.md`](.github/README.md) |
| Secret scanning | Push protection, demoed against a key-shaped string |
| Wiki | The [Wiki tab](../../wiki) — its own Git repository |
| Gist | [A failing `npm test` transcript](https://gist.github.com/KevinMatamoros/e2485be71323bef1970840a684facbc6), and why "secret" ≠ private |

The full run order is in **[WORKSHOP.md](WORKSHOP.md)**. What every workflow does, and
how they chain together, is in **[`.github/README.md`](.github/README.md)**. The teaching
material is in [`docs/`](docs) and [`CHEATSHEET.md`](CHEATSHEET.md).

---

## Why it exists

Because `0.1 + 0.2 === 0.30000000000000004`, and a checkout that is off by a
hundredth of a cent per line becomes a reconciliation problem at the end of the
month. Every amount that crosses this library's boundary is an integer number of
cents. Nothing is ever a float.

```js
import { toCents, checkout, format } from "checkout-kit";

toCents(0.1) + toCents(0.2) === toCents(0.3);   // true
toCents(1.005);                                  // 101, not 100
```

That second one is the interesting case: `1.005 * 100` is `100.49999999999999`,
so the obvious implementation rounds to the wrong cent. See
[`src/money.js`](src/money.js) for how it is avoided.

---

## API

### `toCents(amount) -> number`

Parse `"12.50"` or `12.5` into integer cents. Strings are strict — at most two
decimals, because `"12.345"` as a price is a data error worth surfacing.

### `format(cents, currency = "$") -> string`

`format(1250)` → `"$12.50"`. `format(-320)` → `"-$3.20"`.

### `applyRate(cents, rate) -> number`

Apply a rate to an amount, rounding half **away from zero** — `Math.round()`
rounds half toward positive infinity, which is wrong for negative amounts.

### `subtotal(items) -> number`

Sum every line, validating as it goes. An item is
`{ sku, name?, unitPrice, quantity }` with `unitPrice` in integer cents and
`quantity` a positive integer.

### `checkout({ items, code, taxRate }) -> Receipt`

Price a whole order.

```js
checkout({
  items: [{ sku: "mug", unitPrice: 1250, quantity: 2 }],
  code: "SAVE10",
  taxRate: 0.07,
});
// { subtotal: 2500, discount: 250, taxable: 2250, tax: 158,
//   total: 2408, code: "SAVE10", label: "10% off" }
```

**Order of operations is deliberate:** the discount comes off first, then tax is
charged on what the customer actually pays. Taxing before the discount
overcharges them — the kind of bug that reaches accounting long before it
reaches a test.

Two rules the tests pin down:

- A discount **never exceeds the subtotal**. A `$5` coupon on a `$3` order
  leaves a total of `$0`, not `-$2`.
- An **unknown code is ignored**, not fatal. A typo at the till should not
  fail the sale.

### Discount codes

| Code | Effect |
|---|---|
| `SAVE10` | 10% off |
| `SAVE25` | 25% off |
| `WELCOME5` | $5.00 off |

Codes live as plain data in [`src/discounts.js`](src/discounts.js), so adding
one is a one-line diff that reads clearly in a pull request.

---

## Development

```bash
npm test          # 21 tests, node:test, no dependencies
npm run lint      # syntax check
npm run demo      # run the CLI against a sample order
```

Requires Node 20+. There is nothing to install.

## License

MIT
