# Git Beyond the Basics II — GitHub End to End
### Facilitator guide · 30 minutes · Intermediate-to-advanced

> **How to use this guide.** It's both your study material *and* your script. Each block gives you: the concept, the exact commands, the mistake you'll see on your team, and the line that hands off to the next block.
> `$` marks a terminal command. **TIP** boxes are shortcuts; **CAREFUL** boxes flag operations that break shared history or leak credentials.

---

## The idea holding the workshop together

These aren't 11 loose topics. They're **one story: the life of a change**, and each topic is a stop along that route.

```
          UNDO             MERGE            TAG             SHIP          AUTOMATE        DOCUMENT
   checkout · reset  →  merge/squash/  →  annotated tag  →  Release   →   Actions +   →   Wiki + Gist
   revert · reflog       rebase-merge      + SemVer         on GitHub     secrets/scan
```

If the room takes away **one thing**, make it this:

> **Private history you rewrite (`reset`). Shared history you correct by adding (`revert`). Repetitive work you don't correct at all — you automate it (`Actions`).**

---

## Learning objectives

By the end, participants will be able to:

1. Undo precisely: choose between `checkout/switch`, `reset --soft/--mixed/--hard` and `revert` based on whether the history is private or shared, and rescue work with `reflog`.
2. Deliberately pick a merge strategy (merge commit, squash, rebase-merge) and enforce it in GitHub so the team stops improvising.
3. Tag versions with annotated tags + SemVer, and turn a tag into a GitHub Release with auto-generated notes.
4. Read and write a GitHub Actions workflow: triggers, jobs, steps, secrets.
5. Protect credentials with secret scanning and push protection — and know what to do once a secret has already leaked.
6. Know where each kind of documentation belongs: `/docs`, the Wiki, or a Gist.

---

## Agenda and timing

| # | Block | Time | Topics covered |
|---|-------|------|----------------|
| 0 | Opening and the map of a change | 2 min | — |
| 1 | Undo without fear **+ challenge** | 8 min | `checkout`, `switch`, `reset`, `revert`, `reflog` |
| 2 | Merge: pick one strategy | 4 min | merge commit · squash · rebase-merge |
| 3 | Tag and ship | 4 min | `tag`, SemVer, GitHub Releases |
| 4 | Automate: Actions and secrets | 8 min | workflows, triggers, secrets, secret scanning |
| 5 | Document: Wiki and Gist | 2 min | Wiki, Gist |
| 6 | Do's & Don'ts, close and Q&A | 2 min | — |

> **NOTE — when time gets away from you.** The heart is **blocks 1 and 4**. Cut block 5 first (2 min, it's informational), then the challenge in block 1. Never cut `revert` or `secrets`: those are the two that prevent real incidents.

---

## Prep (15 minutes before)

- [ ] Terminal at a large font (≥ 18pt) with a short prompt. `export PS1="$ "`.
- [ ] Sandbox repo ready: `bash demo/setup-demo.sh` (creates `/tmp/git-demo` with history and branches already staged for the demos).
- [ ] Browser tabs open: one of your repos at **Settings → General → Pull Requests**, plus the **Actions**, **Releases** and **Settings → Secrets and variables** tabs.
- [ ] `git config --global alias.lg "log --oneline --graph --all --decorate"` — you'll use it ten times.
- [ ] If you're demoing `gh`, check `gh auth status`.

---

# Block 0 · Opening and the map of a change (2 min)

**Opening question (hands up):**
*"Who here has run `git reset --hard` and felt that two-second silence right after?"*

**The frame:**

> "We're not doing a tour of commands today. We're following **one change** from the moment you write it to the moment it reaches production, versioned and documented. There are six stops on that route, and at every one of them there's a decision most teams make out of habit rather than judgment. That's what we're here to fix."

Show the map (the six stops). Make the point that **GitHub isn't "where the code goes"** — it's the team's integration, versioning, automation and knowledge engine.

---

# Block 1 · Undo without fear (8 min)

## 1.1 · The three areas (30 s, non-negotiable)

Every undo command becomes obvious once you know **which area it touches**:

```
 working directory   →   staging (index)   →   repository (commits)
    your files              git add              git commit
```

Plus a fourth piece: **HEAD**, the "where am I" pointer.

## 1.2 · `checkout` is overloaded — use `switch` and `restore`

`git checkout` did two completely different jobs, and that's the source of half of Git's confusion. Since Git 2.23 they're split:

```bash
$ git switch feature-x            # change branch (was: checkout feature-x)
$ git switch -c new-branch        # create and switch (was: checkout -b)
$ git switch -                    # back to the previous branch

$ git restore app.js              # discard working-directory changes
$ git restore --staged app.js     # unstage, keep the change
$ git restore --source=HEAD~2 app.js   # pull the file as of 2 commits ago
```

**Detached HEAD** — the state that scares people for no reason:

```bash
$ git switch --detach a1b2c3d     # HEAD points at a commit, not a branch
$ git switch -                    # leave; or git switch -c rescue to keep work
```

> **TIP** Detached HEAD isn't an error. It's "I'm looking at the past." It's only risky if you commit there and walk away — and even then you haven't lost anything: it's in the `reflog`.

## 1.3 · `reset` — move the branch backwards

`reset` moves the branch pointer. What changes between modes is **how far it drags the other areas**:

| Mode | Moves HEAD | Touches staging | Touches your files | What it's for |
|------|:---:|:---:|:---:|---|
| `--soft` | Yes | No | No | Redo the last N commits: everything lands staged |
| `--mixed` *(default)* | Yes | Yes | No | Undo commits and rebuild them from scratch |
| `--hard` | Yes | Yes | **Yes** | Clean slate — **destructive** |

The headline use, **a local squash without interactive rebase**:

```bash
$ git reset --soft HEAD~3         # the 3 commits vanish, their changes stay staged
$ git commit -m "feat(auth): add refresh-token rotation"
```

And the classic unstage:

```bash
$ git reset app.js                # = git restore --staged app.js
```

> **CAREFUL** `reset --hard` discards **uncommitted changes with no safety net** — the reflog saves commits, not a dirty working directory. Before a questionable `--hard`: `git stash -u`.

## 1.4 · `revert` — undo forwards

`revert` **deletes nothing**: it creates a new commit whose content is the inverse of the original. History stays intact, which is exactly why it's the only safe option on `main`.

```bash
$ git revert a1b2c3d                    # inverse commit, opens the editor
$ git revert --no-edit a1b2c3d          # no editor
$ git revert -n a1b2c3d^..e4f5g6h       # revert a range, one commit at the end
$ git commit -m "revert: roll back release 2.3.0"

$ git revert -m 1 <merge-sha>           # reverting a MERGE: -m 1 = keep main
```

> **TIP** `-m 1` means "parent number 1 is the one I want to keep," and parent 1 of a merge commit is always the branch that was merged into. It's the most common interview question about revert.

### The golden rule of this block

> **`reset` rewrites → only for history nobody else has.**
> **`revert` adds → for anything already on `main`.**

Not sure which side you're on? `git branch -r --contains <sha>`. If the commit is on a remote, it's public.

## 1.5 · `reflog` — the safety net (45 s)

`reflog` records **every move of HEAD** over the last ~90 days, including commits that no longer belong to any branch.

```bash
$ git reflog
a1b2c3d HEAD@{0}: reset: moving to HEAD~3
9f8e7d6 HEAD@{1}: commit: feat: user profile screen     ← "lost"
...
$ git reset --hard HEAD@{1}       # recovered
```

> **Line for the room:** *"In Git, if it was ever committed, it's almost never lost. It's unreferenced, which is a very different thing."*

## ⚡ 2-minute challenge — "fix the mess"

The sandbox repo (`/tmp/git-demo`) already has 3 junk commits and one bad commit on `main`.

1. Squash the last 3 commits on `feature-x` into one with a decent message. *(Answer: `git reset --soft HEAD~3 && git commit`)*
2. On `main`, undo the commit `"fix: bump timeout to 300s"` **without rewriting history**. *(Answer: `git revert <sha>`)*
3. Use `reflog` to recover the commit you squashed in step 1.

**Debrief (30 s):** *"Did anyone use reset in step 2? Why would that have been a problem if that branch were already on the remote?"*

**Handoff:**
> "Good. We can fix our own work now. Next: the moment our work mixes with everybody else's."

---

# Block 2 · Merge: pick one strategy (4 min)

## 2.1 · The three PR buttons

GitHub gives you three ways to close a pull request. **They're not cosmetic — they change what you can do afterwards.**

| Strategy | What lands on `main` | You gain | You lose |
|---|---|---|---|
| **Merge commit** (`--no-ff`) | Every commit + a merge commit | Faithful history; the PR is visible in the graph | Noise; `main`'s log is full of WIP |
| **Squash and merge** | **1 commit per PR** | Readable `main`; reverting a PR is one command | Intra-PR detail |
| **Rebase and merge** | Every PR commit, rewritten, no merge commit | Linear *and* granular | Demands that **every** commit be good; SHAs change |

Visually:

```
merge commit      squash            rebase-merge
   *  merge         * PR#42            * c3'
  /|                *                  * c2'
 * | c2             *                  * c1'
 * | c1             *                  *
  \|
   *                *
```

## 2.2 · Fast-forward: why sometimes "nothing happens"

If `main` hasn't moved since you branched, `git merge` just **moves the pointer**: no merge commit, and the branch disappears from the graph.

```bash
$ git merge feature-x             # fast-forward when possible
$ git merge --no-ff feature-x     # force the merge commit: the PR stays visible
$ git merge --squash feature-x    # bring changes to staging, you make the commit
```

## 2.3 · Configure it once, in Settings

The most common team failure here is that everyone picks a different button and `main` ends up with all three shapes mixed together.

**Settings → General → Pull Requests:**
- Leave **only** the button the team agreed on enabled.
- Turn on *Automatically delete head branches*.
- Under **Rules / Rulesets**: *Require linear history* if you chose squash or rebase.

## 2.4 · Practical recommendation

- **Product team, PRs that live 1–3 days → Squash.** `main` reads like a changelog and reverting a feature is a single `git revert`.
- **Library or a repo audited commit-by-commit → Merge commit.** You need the full reasoning trail.
- **Rebase-merge** only if the team already has atomic-commit discipline. Without it, you get the worst of both worlds.

> **TIP** `git config --global merge.conflictstyle zdiff3` — also shows the common ancestor in conflicts. It's the one-line change that cuts conflict-resolution time the most.

**Handoff:**
> "The change is on main. Now it needs a name: this is version 2.4.0."

---

# Block 3 · Tag and ship (4 min)

## 3.1 · Lightweight vs. annotated tags

```bash
$ git tag v1.2.0                             # LIGHTWEIGHT: a pointer, no metadata
$ git tag -a v1.2.0 -m "Release 1.2.0"       # ANNOTATED: its own object with author,
                                             # date, message — and signable with -s
```

> **Always annotated for releases.** A lightweight tag doesn't tell you who tagged or when, and `git describe` ignores it by default.

## 3.2 · Tags do NOT travel with `git push`

This is the number-one stumble:

```bash
$ git push origin v1.2.0          # push ONE tag
$ git push --follow-tags          # commits + the annotated tags pointing at them
$ git tag -d v1.2.0                          # delete locally
$ git push origin --delete v1.2.0            # delete on the remote
$ git tag -a v1.2.0 <sha>                    # tag a commit from the past
$ git describe --tags                        # v1.2.0-14-gabc1234 → version your builds
```

> **CAREFUL** Moving a published tag is the most antisocial operation in Git: anyone who already fetched it keeps the old one and never finds out. If you got it wrong, ship `v1.2.1`.

## 3.3 · SemVer in 20 seconds

```
   MAJOR . MINOR . PATCH
     │       │       └── fixes a bug, compatible
     │       └────────── adds functionality, compatible
     └────────────────── breaks compatibility
```

## 3.4 · GitHub Releases = tag + notes + binaries

A Release is a tag **with presentation**: release notes, attached artifacts, a pre-release flag, and a feed people can follow.

The feature almost nobody uses and everybody should: **Generate release notes**. GitHub walks the PRs merged since the previous tag and writes the notes for you.

```bash
$ gh release create v1.2.0 --generate-notes
$ gh release create v1.2.0 --generate-notes --title "1.2.0 — Profiles" ./dist/app.zip
$ gh release create v1.3.0-rc.1 --prerelease --generate-notes
```

And it's configured by label in `.github/release.yml`:

```yaml
changelog:
  categories:
    - title: 🚀 New features
      labels: [feature, enhancement]
    - title: 🐛 Fixes
      labels: [bug, fix]
    - title: 🔒 Security
      labels: [security]
  exclude:
    labels: [chore, ci]
```

> **The link back to block 2:** auto-generated notes come from **PR titles**. If you squash, the PR title *is* the commit. Squash + Conventional Commits + auto notes is the combination that makes the changelog write itself.

**Handoff:**
> "So who creates that release? Nobody. The tag does."

---

# Block 4 · Automate: Actions and secrets (8 min)

## 4.1 · Anatomy of a workflow (2 min)

A YAML file under `.github/workflows/`. Three levels, that's it:

```
workflow   →   jobs        →   steps
(the .yml)     (parallel,      (sequential,
                own VM)         same VM)
```

```yaml
name: CI

on:                              # ── WHEN
  pull_request:
  push:
    branches: [main]

jobs:                            # ── WHAT
  test:
    runs-on: ubuntu-latest       # ── WHERE (a clean VM, every time)
    steps:
      - uses: actions/checkout@v4          # `uses` = a reusable action
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: npm
      - run: npm ci                        # `run` = shell
      - run: npm test
```

The four triggers that cover 90% of cases:

| Trigger | Fires when | Typical use |
|---|---|---|
| `pull_request` | A PR opens or updates | Tests, lint — the quality gate |
| `push: branches: [main]` | Merge to main | Deploy to staging |
| `push: tags: ['v*']` | A tag is published | **Release** |
| `workflow_dispatch` | Manual button in the UI | Prod deploys, maintenance jobs |
| `schedule: cron` | On a schedule | Reports, cleanup, dependency checks |

> **TIP** `workflow_dispatch` is the most underrated of the lot: it turns any script that today runs "whoever knows how, from their laptop" into an auditable button anyone on the team can press.

## 4.2 · The workflow that closes the loop (2 min)

This is where the workshop comes together. **The tag from block 3 fires the release from block 3, with nobody touching the UI:**

```yaml
name: Release

on:
  push:
    tags: ['v*']

permissions:
  contents: write                # required to create the release

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0         # the notes need the full history
      - run: gh release create "$GITHUB_REF_NAME" --generate-notes
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

**Demo it live:** `git tag -a v0.1.0 -m "first release" && git push origin v0.1.0` → switch to the Actions tab → the release appears on its own.

## 4.3 · Secrets (1.5 min)

**Settings → Secrets and variables → Actions.**

- **Secrets**: encrypted, read with `${{ secrets.NAME }}`, and GitHub **masks them in logs** (they show up as `***`).
- **Variables**: same idea, unencrypted, for non-sensitive config (`${{ vars.API_URL }}`).
- **`GITHUB_TOKEN`**: always present, minted when the job starts and **dies when it ends**. Don't create your own.
- Scopes: repository · **environment** (with approval rules) · organization.

> **CAREFUL** Secrets are **not** exposed to workflows triggered by PRs from forks — that's deliberate. If your fork CI "can't find the secret," the design is wrong, not the secret.

## 4.4 · Secret scanning and push protection (2 min)

The real-world scenario: somebody commits an API key.

**GitHub has two layers:**

1. **Push protection** — blocks the `git push` on the spot, before the secret ever enters the repo. It recognizes known provider patterns (AWS, Stripe, npm, OpenAI, Slack…). This is the layer you want.
2. **Secret scanning** — scans what's already there and alerts under **Security → Secret scanning alerts**; with verified partners, GitHub even **notifies the provider** so they can revoke the token.

Enable both under **Settings → Code security**. Free for public repos; for private repos it's part of GitHub Advanced Security.

### What to do when a secret has already leaked

> **The rule that saves incidents: ROTATE FIRST, CLEAN UP AFTER.**

1. **Revoke/rotate the credential** at the provider. Right now.
2. *Then* clean the history (`git filter-repo`, or GitHub's assistant).
3. Have everyone re-clone.

**Why that order:** deleting the commit **does not invalidate the token**. The repo could have been cloned, forked, indexed or cached. A secret that was ever exposed must be treated as compromised forever, even once the commit is gone.

**Local prevention:** a `pre-commit` hook with `gitleaks` or `detect-secrets` — it catches the secret before it even leaves your machine.

## 4.5 · Automations worth turning on day one (30 s)

Mention these fast — they're the quick wins:

- **`dependabot.yml`** — automatic dependency-update PRs and vulnerability alerts.
- **`actions/labeler`** — labels PRs based on which folders they touch.
- **`actions/stale`** — closes abandoned issues and PRs.
- **`CODEOWNERS`** — assigns reviewers automatically by file path.
- **Branch rulesets** — "you can't merge with CI red": the real quality gate.

**Handoff:**
> "The change is integrated, versioned, shipped and automated. What's left is what the team will need six months from now: the context."

---

# Block 5 · Document: Wiki and Gist (2 min)

## 5.1 · The Wiki — the Git repo you didn't know you had

A GitHub Wiki **is an independent Git repository**:

```bash
$ git clone https://github.com/user/repo.wiki.git
```

You can edit it from the browser or from your editor, with history and diffs. But **it doesn't live with the code**: it isn't part of PRs, it isn't reviewed alongside the change, it doesn't branch with it.

### The rule for deciding where things go

| Where | What belongs there | Why |
|---|---|---|
| **`/docs` in the repo** | ADRs, API contracts, contributing guide, architecture | Changes **with the code**; must be reviewed in the same PR |
| **Wiki** | Onboarding, runbooks, processes, team decisions, FAQ | Changes on a different rhythm; edited by people who don't open PRs |
| **`README.md`** | What it is, how to run it, where everything else lives | It's the front door |

> **The warning sign:** if your Wiki holds API documentation, it's already out of date. Anything that describes the code has to version with the code.

## 5.2 · Gist — snippets with Git underneath

A Gist is a mini-repository: it has history, it can be cloned, commented on and embedded.

```bash
$ gh gist create script.sh --public -d "Rollback script"
$ gh gist create --filename log.txt -   # from stdin, perfect for pasting logs
$ gh gist list
```

Real uses: attaching a long log to a ticket without cluttering it, sharing a config snippet, embedding examples inside the Wiki.

> **CAREFUL — GitHub's most dangerous misconception.** A "secret" gist **is not private**: it doesn't show up in search or on your profile, but **anyone with the URL can read it**, with no account and no session. Never put credentials, customer data or database dumps in a "secret" gist.

---

# Block 6 · Close (2 min)

## Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| `revert` on shared branches | `reset --hard` + `push --force` on `main` |
| `switch` / `restore` instead of `checkout` | Improvise the merge strategy PR by PR |
| **Annotated** tags + SemVer | Move a published tag |
| `--follow-tags` when you push | Assume `git push` pushes tags |
| Secrets in Settings, read via `${{ secrets.X }}` | Credentials in the `.yml`, a committed `.env`, or a gist |
| Rotate the credential **before** cleaning history | Believe that deleting the commit invalidated the token |
| `/docs` for anything that describes the code | Document the API in the Wiki |

## The summary in three lines

1. **Private history gets rewritten; public history gets corrected by adding.**
2. **One merge strategy, decided once and enforced in Settings.**
3. **If you do it twice by hand, it's a workflow.**

## Closing

> "Everything we saw today is 30 lines of YAML and five checkboxes in Settings. The difference between a team that fights Git and one that doesn't is almost never how much Git they know — it's how many of those decisions they wrote down instead of leaving to everyone's habits."

## Takeaways

- The cheatsheet (`CHEATSHEET.md`) — one page, printable.
- The sandbox repo (`demo/setup-demo.sh`) to replay block 1 with zero risk.
- Two copy-paste-ready workflows (`demo/.github/workflows/`).

## Q&A questions you'll get (and the short answers)

- **"How do I revert a merge?"** → `git revert -m 1 <sha>`. And watch out: if you later re-merge the branch, Git considers it already integrated — you have to revert the revert.
- **"Rebase or merge?"** → Rebase for *your* branch before the PR; merge/squash to integrate into main. Never rebase something you've already shared.
- **"Does Actions cost money?"** → Free and unlimited on public repos; included minutes per plan on private ones, with overage billed.
- **"How do I test a workflow without 20 commits?"** → `act` locally, or `workflow_dispatch` on a test branch.
- **"Can I protect main without being an org admin?"** → You need repo admin; org-level rulesets need an owner.
