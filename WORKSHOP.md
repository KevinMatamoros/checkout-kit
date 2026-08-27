# Using this repo in the workshop

Every demo below runs on real code with real tests. Nothing is staged with empty files.

> Reset to a clean state at any time:
> ```bash
> git reset --hard v1.0.0 && git switch main
> ```

---

## Stop 01 · Undo

### `reset --soft` — squash a messy branch

`feature/loyalty-discount` deliberately carries three throwaway commits.

```bash
git switch feature/loyalty-discount
git log --oneline -3          # wip / wip 2 / ok now
npm test                      # green — the code is fine, the history is not

git reset --soft HEAD~3
git status                    # all three commits' changes, staged
git commit -m "feat(discounts): add LOYALTY15 code for returning customers"
```

### `revert` — undo a bad commit on shared history

Make the mistake live, so the fix means something:

```bash
git switch main
# break the order of operations: tax before the discount
sed -i '' 's/const tax = applyRate(taxable, taxRate);/const tax = applyRate(sub, taxRate);/' src/cart.js
npm test                      # 2 failing
git commit -am "fix: charge tax on the full subtotal"

npm test                      # still red — this is now in the history
git revert --no-edit HEAD
npm test                      # green again, and the record of both is intact
```

Worth pausing on **which** two tests fail:

```
not ok - tax is charged on the discounted amount, not the subtotal
not ok - checkout never returns a negative total
```

The first is the obvious one. The second is the interesting one: on a $3 order with
a $5 coupon, the customer now pays $0.21 of tax on an order they got for free. One
wrong operand, two different ways to be wrong — which is the argument for the test
suite, not just for the revert.

The point to land: `git log` now shows the mistake *and* its correction. That is
what you want on a branch other people have already pulled.

### `reflog` — recover what you squashed

```bash
git reflog
git switch feature/loyalty-discount
git reset --hard HEAD@{N}     # the pre-squash commit is still there
```

---

## Stop 02 · Merge

Open a PR from `feature/loyalty-discount` and expand the merge-button dropdown.
The three choices produce three different `main` histories:

```bash
git log --oneline --graph --all --decorate
```

Then show **Settings → General → Pull Requests** and disable the two buttons the
team did not agree on.

---

## Stop 03 · Tag

`npm version` bumps `package.json` **and** creates the annotated tag in one step —
which is why the release workflow can assert that the two agree.

```bash
npm version minor             # 1.0.0 -> 1.1.0, creates tag v1.1.0
git show v1.1.0               # an annotated tag is an object: author, date, message

git push                      # note: the tag did NOT go up
git push --follow-tags        # now it did
```

---

## Stop 04 · Ship

Pushing the tag fires [`.github/workflows/release.yml`](.github/workflows/release.yml).
It runs the tests, checks the tag matches `package.json`, and creates the Release with
notes generated from the PR titles merged since the previous tag.

Show the Release page, then [`.github/release.yml`](.github/release.yml) — the label
categories that grouped those notes.

---

## Stop 05 · Automate

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — the anatomy slide, live:
  triggers, a matrix that runs Node 20 and 22 **in parallel as separate jobs**,
  `uses` vs `run`, and `concurrency` cancelling superseded runs.
- Open a PR and watch the checks appear. Push a commit while CI is still running to
  show the previous run being cancelled.
- [`.github/CODEOWNERS`](.github/CODEOWNERS) — note the second line: any PR touching
  `src/money.js` requests review automatically.
- [`.github/dependabot.yml`](.github/dependabot.yml) — monthly PRs for the actions.

### Secrets

This repo needs no secrets, which is itself the lesson: `GITHUB_TOKEN` in the release
workflow is minted when the job starts and dies when it ends. Nobody created it.

### Secret scanning

Live demo — commit something that *looks* like a real key and watch the push get blocked:

```bash
echo 'const stripeKey = "sk_live_EXAMPLE_REMOVED";' >> src/config.js
git commit -am "chore: add payment config"
git push          # push protection refuses it
```

> Then say the important part: **rotate first, clean up after.** Deleting the commit
> does not invalidate the token.

---

## Stop 06 · Document

- **`/docs`** — this file and the README: they describe the code, so they change in the
  same PR as the code.
- **Wiki** — where the workshop's room notes and FAQ would go: different rhythm, edited
  by people who don't open PRs.
- **Gist** — paste a failing `npm test` output to share it, and point out that a
  "secret" gist is unlisted, not private.
