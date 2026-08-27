# Git Beyond the Basics II — Cheatsheet
### One page · Print it, stick it on your monitor

---

## 🧭 The rule that settles 80% of the doubt

> **Is the commit already on a remote?**
> **NO** → you may rewrite: `reset`, `amend`, `rebase`.
> **YES** → you may only add: `revert`.
>
> To find out: `git branch -r --contains <sha>`

---

## Moving around · `switch` and `restore`

```bash
git switch branch                  # change branch
git switch -c new                  # create and switch
git switch -                       # back to the previous one
git switch --detach <sha>          # look at the past (detached HEAD)

git restore app.js                 # discard local changes
git restore --staged app.js        # unstage
git restore --source=HEAD~2 app.js # pull the file from 2 commits ago
```

## Undo · `reset`

| Mode | HEAD | Staging | Files | Use |
|---|:-:|:-:|:-:|---|
| `--soft` | ✔ | — | — | Redo the last N commits |
| `--mixed` | ✔ | ✔ | — | Undo and rebuild from scratch *(default)* |
| `--hard` | ✔ | ✔ | ✔ | **Destructive** |

```bash
git reset --soft HEAD~3 && git commit    # local squash of 3 commits
git reset app.js                         # unstage
git reset --hard origin/main             # ⚠️ match the remote, losing everything
```

## Undo in public · `revert`

```bash
git revert <sha>                   # inverse commit
git revert --no-edit <sha>         # skip the editor
git revert -n <sha1>^..<sha2>      # a range as one commit (then: git commit)
git revert -m 1 <merge-sha>        # revert a MERGE (-m 1 = keep main)
```

## Rescue · `reflog`

```bash
git reflog                         # every move of HEAD, ~90 days
git reset --hard HEAD@{3}          # go back to that point
git switch -c rescue <sha>         # save an orphaned commit onto a branch
```

---

## Merge · the 3 PR strategies

| | Lands on `main` | Pick it when… |
|---|---|---|
| **Merge commit** | Every commit + a merge | You need commit-level traceability |
| **Squash** ⭐ | **1 commit per PR** | Product team, short PRs |
| **Rebase-merge** | Every commit, linear | Atomic-commit discipline already exists |

```bash
git merge --no-ff branch           # force the merge commit
git merge --squash branch          # bring changes to staging
git config --global merge.conflictstyle zdiff3   # 👈 better conflict resolution
```

**Set it once:** Settings → General → Pull Requests → leave **one** button enabled + *Automatically delete head branches*.

---

## Tag · `tag`

```bash
git tag -a v1.2.0 -m "Release 1.2.0"   # ANNOTATED — always use this
git tag v1.2.0                         # lightweight (just a pointer) — avoid
git tag -a v1.2.0 <sha>                # tag a commit from the past

git push origin v1.2.0                 # tags do NOT travel with git push
git push --follow-tags                 # commits + annotated tags
git push origin --delete v1.2.0        # delete on the remote
git describe --tags                    # v1.2.0-14-gabc1234
```

**SemVer:** `MAJOR` breaks · `MINOR` adds · `PATCH` fixes.
⚠️ Never move a published tag. Ship the next patch instead.

## Ship · Releases

```bash
gh release create v1.2.0 --generate-notes
gh release create v1.2.0 --generate-notes --title "1.2.0" ./dist/app.zip
gh release create v1.3.0-rc.1 --prerelease --generate-notes
```

Notes come from **PR titles**. Configure categories by label in `.github/release.yml`.

---

## Automate · GitHub Actions

```yaml
name: CI
on:
  pull_request:
  push: { branches: [main] }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4        # uses = reusable action
      - run: npm ci && npm test          # run  = shell
```

| Trigger | For |
|---|---|
| `pull_request` | Tests / lint — the gate |
| `push: branches: [main]` | Deploy to staging |
| `push: tags: ['v*']` | **Automatic release** |
| `workflow_dispatch` | Manual button (underrated!) |
| `schedule: cron` | Reports, cleanup |

**Quick wins:** `dependabot.yml` · `CODEOWNERS` · `actions/labeler` · `actions/stale` · rulesets *"require status checks"*.

---

## 🔒 Secrets

```yaml
env:
  API_KEY: ${{ secrets.API_KEY }}     # encrypted and masked in logs
  API_URL: ${{ vars.API_URL }}        # variable, non-sensitive
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}   # automatic and ephemeral
```

- Settings → **Secrets and variables → Actions**. Scope: repo · environment · organization.
- Secrets do **not** reach PRs from forks. That's deliberate.
- **Push protection** blocks a push carrying a secret. **Secret scanning** alerts on what's already there. Enable both under Settings → Code security.

> ### If a secret leaked: **ROTATE FIRST, CLEAN UP AFTER**
> 1. Revoke the credential at the provider. **Now.**
> 2. Then clean the history (`git filter-repo`).
> 3. Everyone re-clones.
>
> Deleting the commit **does not invalidate the token**. It could already be cloned, forked or indexed.

---

## 📚 Where each document lives

| `/docs` in the repo | Wiki | Gist |
|---|---|---|
| ADRs, API contracts, architecture | Onboarding, runbooks, processes, FAQ | Snippets, logs, examples |
| Changes **with** the code, reviewed in the PR | Changes on another rhythm, no PR | Ephemeral, shareable |

```bash
git clone https://github.com/user/repo.wiki.git   # the Wiki is a git repo
gh gist create script.sh --public -d "description"
gh gist create --filename log.txt -                # from stdin
```

⚠️ A **"secret" gist is NOT private**: anyone with the URL can read it. Never credentials or customer data.

---

## ✅ / ❌

| Do | Don't |
|---|---|
| `revert` on shared branches | `reset --hard` + `push --force` on `main` |
| `switch` / `restore` | `checkout` for everything |
| Annotated tags + `--follow-tags` | Move published tags |
| Secrets in Settings | Credentials in the `.yml` or a committed `.env` |
| Rotate before cleaning | Believe deleting the commit is enough |
| One merge strategy, in Settings | Improvise PR by PR |
