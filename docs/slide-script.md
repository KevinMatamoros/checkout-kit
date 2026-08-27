# Speaker script — Git Beyond the Basics II: GitHub End to End
### Slide-by-slide script · 17 slides · exactly 30 min

> **How to use this script:**
> - Text in **block quotes (`>`)** is narration you can read almost verbatim. Adjust it to your voice.
> - The **directions** tell you what to demo, what to ask, and when to pause.
> - **🎤 Audience questions:** use them if energy dips or you're running ahead.
> - The **⭐ key moments** are the 6 slides that have to land. If you run short, cut anything else first.
> - **Slide 7 (the challenge) is your buffer.** Behind schedule? Turn it into a 45-second demo of your own.

---

## Structure

| Block | Slides | Time |
|-------|--------|------|
| Opening | 1–2 | 2 min |
| 1 · Undo without fear | 3–7 | 8 min |
| 2 · Merge | 8–9 | 4 min |
| 3 · Tag and ship | 10–11 | 4 min |
| 4 · Automate | 12–15 | 8 min |
| 5 · Document | 16 | 2 min |
| Close | 17 | 2 min |
| **Q&A** | — | *off the clock* |

**Total:** 30 min net. Keep 5 minutes of Q&A outside the timer.

---

## Slide 1 · Title
**Opening**

### Narration

> "Good morning. Before anything else, quick show of hands: **who here has run `git reset --hard` and felt that two-second silence right after?** *(pause, look around)* Great. We're all friends here."
>
> "The next 30 minutes are **not a tour of Git commands**. They're the story of **one change**: from the moment you write it on your machine to the moment it reaches production — versioned, shipped and documented. And along that route there are six decisions that most teams make out of habit instead of judgment."
>
> "That's what we're here to fix."

### Do
- Introduce yourself in 20 seconds. This is a short workshop — don't spend more.
- Set the contract: **questions at the end**, because in 30 minutes one long interruption eats an entire block.

### Handoff
> "Here's the map."

---

## Slide 2 · The map of a change
**Opening**

```
     UNDO           MERGE           TAG            SHIP         AUTOMATE      DOCUMENT
 checkout · reset  merge/squash/  annotated tag   Release      Actions +      Wiki +
 revert · reflog   rebase-merge   + SemVer        on GitHub    secrets        Gist
```

### Narration

> "Six stops. And notice something: only the first one is *Git*. The other five are **GitHub** — and that's the whole point of today."
>
> "Because almost all of us use GitHub as 'the place I push my code to.' GitHub is actually the team's integration engine, versioning engine, automation engine and knowledge base. What we're going to look at is, literally, **30 lines of YAML and five checkboxes in Settings**. That's the entire gap between a team that fights Git and a team that doesn't."

### 🎤 Audience questions
1. *"How many of you have an Actions workflow running on your main repo today?"*
2. *"And how many have ever opened the Settings tab on your repo?"* — the gap between those two shows of hands is your justification for the workshop.

### Handoff
> "Let's start with the most urgent one: when something went wrong."

---

## Slide 3 · The three areas · `switch` and `restore`
**Block 1**

```
 working directory  →  staging (index)  →  repository
     your files            git add           git commit
                    + HEAD = "where am I"
```

```bash
git switch branch          git restore app.js
git switch -c new          git restore --staged app.js
git switch -               git restore --source=HEAD~2 app.js
```

### Narration

> "Every undo command becomes obvious once you know **which area it touches**. Three areas and a pointer. That's Git."
>
> "And here's the first useful piece of news today: **`git checkout` is broken by design**. It did two completely different jobs — switching branches and restoring files — and that's the cause of half the Git confusion in the world. Since version 2.23 they're split into two commands: **`switch` for branches, `restore` for files.**"
>
> "If you change one habit from this workshop tomorrow, make it this one. `git restore --staged` instead of `git reset` to unstage. A command that says what it does."

### Do
- Live demo: `git restore --staged` vs. `git restore` on the same file, showing `git status` in between.
- Mention **detached HEAD** in 10 seconds: *"it's not an error, it's 'I'm looking at the past.' You leave with `git switch -`."*

### Handoff
> "That's for files. What about when the problem is already a commit?"

---

## ⭐ Slide 4 · `reset`: the three modes
**Block 1**

| Mode | HEAD | Staging | Files |
|---|:-:|:-:|:-:|
| `--soft` | ✔ | — | — |
| `--mixed` *(default)* | ✔ | ✔ | — |
| `--hard` | ✔ | ✔ | ✔ |

### Narration

> "`reset` moves your branch pointer backwards. The only thing that changes between the three modes is **how far it drags the other two areas**. Read it like this: soft moves only the branch; mixed also clears the staging area; hard also overwrites your files."
>
> "The headline case, the one you'll use tomorrow:" *(type it live)*
>
> ```
> git reset --soft HEAD~3
> git commit -m "feat(profile): add user profile screen"
> ```
>
> "You had three commits that said `wip`, `wip 2` and `it works now`. All three disappear, **their changes stay in the staging area**, and you write one decent commit. That's a squash without touching interactive rebase. Ten seconds."
>
> "And the warning: **`--hard` is the only one that can genuinely lose work.** The reflog saves commits, but it doesn't save a dirty working directory. If you're unsure before a `--hard`: `git stash -u` first, and sleep well."

### Do
- **Type the `reset --soft` live** in the sandbox repo. Show `git log --oneline` before and `git status` after. This is the "oh, right" moment of the block.

### 🎤 Question
*"Who had ever used `--soft` before?"* — usually very few hands. It's the best gift you give in this block.

### Handoff
> "Perfect for your own work. But what if that commit is already on `main`?"

---

## ⭐ Slide 5 · `revert` and the golden rule
**Block 1**

> ### `reset` rewrites → history **nobody else has**
> ### `revert` adds → anything **already on `main`**

```bash
git revert <sha>              git revert -m 1 <merge-sha>
```

### Narration

> "`revert` deletes nothing. **It creates a new commit whose content is the inverse of the original.** History stays intact — the mistake and its correction, both — and that's exactly why it's the only safe option on a shared branch."
>
> "Someone's thinking: 'but then the mistake stays there forever, it's ugly.' Yes. And that's exactly what you want: **a `main` that tells the truth**. The alternative is rewriting history under the feet of eight people who already cloned it, and that isn't tidying up — it's an incident."
>
> "And this —*(point at the golden rule)*— is the only rule you need to memorize today. How do you know which side you're on? `git branch -r --contains <sha>`. **If the commit shows up on a remote, it's public. You revert it.**"
>
> "One bonus that comes up in every interview: reverting a *merge* needs `-m 1`. `-m 1` means 'parent number 1 is the one I want to keep,' and parent 1 of a merge commit is **always** the branch it was merged into. That is: `main`."

### Do
- Demo: `git revert` on the `fix: bump timeout to 300s` commit in the sandbox. Show `git log` with both commits — the bad one and its inverse.

### Handoff
> "And what if I already ran `reset --hard` on something I needed?"

---

## Slide 6 · `reflog`: the safety net
**Block 1**

```bash
$ git reflog
a1b2c3d HEAD@{0}: reset: moving to HEAD~3
9f8e7d6 HEAD@{1}: commit: feat: profile screen   ← "lost"

$ git reset --hard HEAD@{1}
```

### Narration

> "The reflog records **every move of HEAD** over the last ninety days. Including commits that no longer belong to any branch and that `git log` will never show you."
>
> "Keep this line and give it to the next colleague you find panicking: **in Git, if it was ever committed, it's almost never lost. It's unreferenced, which is a very different thing.**"

### Handoff
> "Your turn. Two minutes."

---

## Slide 7 · ⚡ Challenge: fix the mess
**Block 1 · THIS IS THE BUFFER**

```bash
bash demo/setup-demo.sh      # → /tmp/git-demo
```

1. Squash the 3 commits on `feature-x` into one with a decent message.
2. On `main`, undo `"fix: bump timeout to 300s"` **without rewriting history**.
3. Use `reflog` to recover what you squashed in step 1.

### Do
- **Visible timer.** Two minutes, not a second more.
- Walk the room. The mistake you'll see: `reset --hard` on step 2. It's the *pedagogically perfect* mistake — let it happen.
- **30-second debrief:** *"Did anyone use `reset` in step 2? Hands up, no shame. Now imagine that branch was already on the remote and three people had it cloned."*

> **If you're behind:** don't drop it — do it yourself in 45 seconds, narrating out loud. The demo is worth more than the agenda.

### Handoff
> "We can fix our own work now. Next: the moment our work mixes with everybody else's."

---

## ⭐ Slide 8 · The three PR buttons
**Block 2**

| | Lands on `main` | You gain | You lose |
|---|---|---|---|
| **Merge commit** | Commits + merge | Faithful history | Noise |
| **Squash** | **1 commit per PR** | Readable `main` | Intra-PR detail |
| **Rebase-merge** | Every commit, linear | Linear + granular | Demands good commits |

### Narration

> "GitHub gives you three buttons to close a PR. And most people press whichever one is default without thinking about it. **They're not cosmetic — they change what you can do afterwards.**"
>
> "**Merge commit** keeps everything: the fifteen commits from the PR plus a merge commit. Faithful history, but `main`'s log ends up full of 'wip' and 'fix the test.'"
>
> "**Squash** turns the whole PR into one commit. Main reads like a changelog and — this is the important part — **reverting an entire feature is a single `git revert`**. That's where it connects to what we just covered."
>
> "**Rebase-merge** replays every commit onto main with no merge commit. Linear and granular, which sounds ideal, but it demands that *every* commit in the PR be good. Without that discipline, you get the worst of both worlds."
>
> "My recommendation, and I'll own it: **product team with PRs that live one to three days, squash.** Library audited commit-by-commit, merge commit. Rebase-merge only if you already knew you wanted it."

### Do
- Open a real PR on screen and expand the merge-button dropdown. A lot of people don't know that dropdown exists.

### Handoff
> "But the decision is worthless if it lives in each person's head."

---

## Slide 9 · Decide it once, in Settings
**Block 2**

**Settings → General → Pull Requests**
☑ Leave **one** button enabled · ☑ *Automatically delete head branches*
**Rules → Rulesets:** *Require linear history* · *Require status checks*

### Narration

> "The most common team failure in this block isn't picking the wrong strategy. It's **not picking one**: everybody presses a different button, and six months later `main` has all three shapes mixed in and nobody can read the history."
>
> "The fix is two minutes in Settings: **disable the buttons you didn't agree on**. That isn't bureaucracy — it's taking away a decision people shouldn't have to make on every single PR."

### Do
- Show it live. It's literally three checkboxes; seeing it removes the excuse.

### Handoff
> "The change is on main. Time to give it a name."

---

## Slide 10 · Tags: annotated, always
**Block 3**

```bash
git tag -a v1.2.0 -m "Release 1.2.0"   # ✅ object: author, date, message, signable
git tag v1.2.0                         # ❌ lightweight: just a pointer

git push origin v1.2.0                 # 👈 tags do NOT travel with git push
git push --follow-tags
git describe --tags                    # v1.2.0-14-gabc1234
```

### Narration

> "Two kinds of tag. The **lightweight** one is a pointer and nothing else: you don't know who tagged it or when. The **annotated** one is a real Git object with author, date, message, and it can be signed. **For releases, always annotated.** The `-a` is the difference."
>
> "And now the number-one stumble in the whole ecosystem: **`git push` does not push your tags.** You tag, you push, you go get coffee, and the tag is still sitting on your machine. You push it explicitly, or with `--follow-tags`."
>
> "Last warning of this block: **moving a published tag is the most antisocial operation in Git.** Whoever already fetched it keeps the old one and never finds out. If you got it wrong, you ship `v1.2.1`. Tags are immutable by social contract."

### Do
- SemVer in one sentence, pointing at the slide: *"MAJOR breaks, MINOR adds, PATCH fixes."* Don't linger — almost everyone knows it.

### Handoff
> "And a tag with presentation is a Release."

---

## Slide 11 · Releases: the changelog that writes itself
**Block 3**

```bash
gh release create v1.2.0 --generate-notes
gh release create v1.3.0-rc.1 --prerelease --generate-notes
```

`.github/release.yml` → categories by label

### Narration

> "A Release is a tag **plus presentation**: release notes, attached binaries, a pre-release flag, and a feed people can follow."
>
> "And here's the feature almost nobody uses and everybody should: **Generate release notes**. GitHub walks every PR merged since the previous tag and **writes the notes for you**. With `.github/release.yml` you group them by label: features, fixes, security."
>
> "Notice how everything from today connects: **the notes come from PR titles.** If you squash, the PR title *is* the commit. Squash + decent titles + auto notes = **the changelog stops being a manual chore**. Nobody writes a CHANGELOG.md by hand again."

### Do
- Show a real Release with generated notes. The effect is immediate.

### 🎤 Question
*"Who maintains a CHANGELOG.md by hand today?"* — those faces are your best handoff.

### Handoff
> "And now the good question: **who creates that release?** Nobody. The tag does."

---

## ⭐ Slide 12 · Anatomy of a workflow
**Block 4**

```
workflow (.yml)  →  jobs (parallel, own VM)  →  steps (sequential)
```

```yaml
name: CI
on:                                # ── WHEN
  pull_request:
  push: { branches: [main] }
jobs:                              # ── WHAT
  test:
    runs-on: ubuntu-latest         # ── WHERE (clean VM, every time)
    steps:
      - uses: actions/checkout@v4  # uses = reusable action
      - run: npm ci && npm test    # run  = shell
```

### Narration

> "A workflow is a YAML file under `.github/workflows/`. And it has **three levels, no more**: the workflow, the jobs and the steps. Jobs run in parallel, each on its own clean virtual machine. Steps run in sequence inside that machine."
>
> "Two words and you can read any workflow in the world: **`uses` is an action somebody already wrote**, and **`run` is a shell command**. That's it. Everything else is configuration."
>
> "And of the triggers, four cover ninety percent:" *(count them on your fingers)*
> - "**`pull_request`** — tests and lint. The quality gate."
> - "**`push` to main** — deploy to staging."
> - "**`push` of tags** — the release. We come back to that in 30 seconds."
> - "**`workflow_dispatch`** — a manual button in the UI. And this one's the most underrated of all: it turns any script that today runs 'whoever knows how, from their laptop' into **an auditable button anyone on the team can press**."
>
> "And as a bonus, four automations you can turn on tomorrow without writing anything: **Dependabot** for dependency updates, **CODEOWNERS** to assign reviewers by folder, **labeler** to tag PRs, and **stale** to close what's been abandoned."

### Do
- Keep the YAML on screen and **physically point** at each level as you name it.
- Mention `concurrency: cancel-in-progress` in one line: *"cancels stale runs on the same PR — stop burning minutes on commits nobody will merge."*

### Handoff
> "Now put it together with the previous block."

---

## ⭐ Slide 13 · The loop closes: the tag fires the release
**Block 4**

```yaml
name: Release
on:
  push:
    tags: ['v*']
permissions:
  contents: write
jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: gh release create "$GITHUB_REF_NAME" --generate-notes
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Narration

> "Twelve lines. Read them: 'when a tag starting with v is pushed, create the release with auto-generated notes.'"
>
> "Which means **your team's entire release process collapses into two commands**:"
>
> ```
> git tag -a v1.2.0 -m "Release 1.2.0"
> git push origin v1.2.0
> ```
>
> "Nobody opens the UI. Nobody writes notes. Nobody forgets to attach the binary. And most importantly: **nobody can do it differently next time.**"
>
> "Two details that will cost you half an hour if I don't say them now: **`fetch-depth: 0`**, because the notes need the full history and checkout only brings the last commit by default; and **`permissions: contents: write`**, because without it the token can't create the release."

### Do
- **Live demo.** Push a tag and switch to the Actions tab. Watching it run on its own is the most memorable moment of the workshop. Have a spare tag ready in case the runner is slow.

### Handoff
> "And there's that word: `secrets`. Let's talk about that, because that's where the real incidents happen."

---

## Slide 14 · Secrets
**Block 4**

**Settings → Secrets and variables → Actions**
Scope: repository · **environment** (with approvals) · organization

```yaml
env:
  API_KEY:      ${{ secrets.API_KEY }}    # encrypted, masked in logs
  API_URL:      ${{ vars.API_URL }}       # variable, non-sensitive
  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}  # automatic and ephemeral
```

### Narration

> "Secrets are stored encrypted in Settings and read with `${{ secrets.NAME }}`. GitHub also **masks them in the logs**: if somebody echoes the token, the output shows asterisk asterisk asterisk. That's a net, not an excuse."
>
> "Next to them are **variables**, for configuration that isn't sensitive. And the **`GITHUB_TOKEN`**, which always exists, is minted when the job starts and **dies when it ends**. Don't create that one yourself."
>
> "And one that will save you an afternoon of debugging: **secrets are not exposed to workflows triggered by PRs from forks.** That's deliberate, not a bug. If your CI for outside contributions 'can't find the secret,' the workflow design is wrong, not the secret."

### Handoff
> "Now the ugly case. Somebody committed the API key."

---

## ⭐ Slide 15 · Secret scanning · **Rotate first, clean up after**
**Block 4**

**1. Push protection** → blocks the push *before* it lands
**2. Secret scanning** → alerts on what's already there and notifies the provider
*Settings → Code security*

> ## If a secret leaked:
> ### 1. **Rotate the credential.** Now. · 2. Clean the history · 3. Everyone re-clones

### Narration

> "GitHub has two layers. **Push protection** blocks the `git push` on the spot, before the secret exists in the repo at all: it recognizes patterns from known providers — AWS, Stripe, npm, Slack, OpenAI. That's the layer you want. And **secret scanning** reviews what's already there, alerts under the Security tab, and with partner providers **tells the provider so they can revoke the token themselves**."
>
> *(pause, shift tone)*
>
> "And now the most important thing in these 30 minutes. When a secret leaks, everyone's instinct is to run and delete the commit. **That's wrong, and in that order it's dangerous.**"
>
> "**Rotate first. Clean up after.** Why? Because **deleting the commit does not invalidate the token.** The repo could have been cloned, forked, indexed by a bot, cached by GitHub's API. A secret that was ever exposed **is compromised forever**, even once the commit is gone from everywhere."
>
> "If you take one operational line from today, make it that one. It has prevented more incidents than any Git command."

### Do
- Mention `gitleaks` or `detect-secrets` as a `pre-commit` hook: *"the same protection, but before it leaves your machine."*
- If you have a test repo, demo push protection blocking a push. It's spectacular. Use a fake key with a valid format.

### Handoff
> "One stop left: what the team will need six months from now."

---

## Slide 16 · Wiki · `/docs` · Gist
**Block 5**

| **`/docs` in the repo** | **Wiki** | **Gist** |
|---|---|---|
| ADRs, API contracts, architecture | Onboarding, runbooks, processes, FAQ | Snippets, logs, examples |
| Changes **with** the code → reviewed in the PR | Changes on another rhythm → no PR | Ephemeral, shareable |

⚠️ A **"secret" gist is not private**: anyone with the URL can read it.

### Narration

> "A fact that surprises almost everyone: **a GitHub Wiki is an independent Git repository.** `git clone` your repo URL with dot-wiki-dot-git on the end, and you edit it from your own editor with history and diffs."
>
> "But **it doesn't live with the code**: it isn't part of PRs, it isn't reviewed alongside the change. And that gives you the rule for where each document goes: **anything that describes the code goes in `/docs`, because it has to change in the same PR. Anything that's team context goes in the Wiki.** The warning sign is simple: if your Wiki documents the API, it's already out of date."
>
> "And **Gist**: a mini-repository for snippets. It has history, it clones, it embeds. Great for pasting a long log into a ticket without cluttering it."
>
> "With one warning that is **not optional**: a gist marked *secret* **is not private**. It doesn't appear in search or on your profile, but **anyone with the URL opens it — no session, no account**. It's an unlisted link, that's all. Never put credentials, customer data or database dumps there."

### Handoff
> "Let's close."

---

## Slide 17 · Do's & Don'ts · Close
**Close**

| ✅ Do | ❌ Don't |
|---|---|
| `revert` on shared branches | `reset --hard` + `push --force` on `main` |
| `switch` / `restore` | `checkout` for everything |
| Annotated tags + `--follow-tags` | Move a published tag |
| One merge strategy, set in Settings | Improvise PR by PR |
| Secrets in Settings | Credentials in the `.yml` or a `.env` |
| **Rotate before cleaning** | Believe deleting the commit is enough |

### Narration

> "Three lines and I'll let you go."
>
> "**One: private history gets rewritten, public history gets corrected by adding.** Reset versus revert. It's the only Git rule you need to memorize."
>
> "**Two: one merge strategy, decided once and enforced in Settings.** That's not bureaucracy; it's taking a decision away from the team that they shouldn't have to make on every PR."
>
> "**Three: if you do it twice by hand, it's a workflow.**"
>
> *(pause)*
>
> "And the close. Everything we saw today is **30 lines of YAML and five checkboxes in Settings**. The difference between a team that fights Git and a team that doesn't is almost never how much Git they know. It's **how many of those decisions they wrote down instead of leaving to everyone's habits**."
>
> "I'm leaving you the cheatsheet, the practice repo and the two copy-paste-ready workflows. Thank you."

### Do
- Share the link/QR for the materials **before** you open Q&A, not after — people start leaving.

---

## 🎤 Q&A — the questions you'll get

| Question | Short answer |
|---|---|
| *"How do I revert a merge?"* | `git revert -m 1 <sha>`. Watch out: if you re-merge the branch later, Git treats it as already integrated — you have to revert the revert. |
| *"Rebase or merge?"* | Rebase for **your** branch before the PR; merge/squash to integrate into main. Never rebase something already shared. |
| *"Does Actions cost money?"* | Free on public repos; included minutes per plan on private ones, overage billed. |
| *"How do I test a workflow without 20 commits?"* | `act` locally, or `workflow_dispatch` on a test branch. |
| *"Can I protect `main` without being an admin?"* | You need repo admin; org rulesets need an owner. |
| *"`git filter-repo` or `filter-branch`?"* | `filter-repo`. Git itself discourages `filter-branch`. |
