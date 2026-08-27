# What automation runs in this repository

Every file in here does one job. This page says which, so you never have to open
four YAML files to find out what happens when you push.

**Each run also explains itself.** Every workflow writes a summary to its own run
page — open the [Actions tab](https://github.com/KevinMatamoros/checkout-kit/actions),
click any run, and the top of the page tells you what it checked and why.

---

## Workflows

| File | Runs when | What it does | Needs |
|---|---|---|---|
| [`workflows/ci.yml`](workflows/ci.yml) | Every PR · every push to `main` | Syntax check + the 21 tests, on **Node 20 and 22 in parallel** | nothing |
| [`workflows/release.yml`](workflows/release.yml) | Push of a tag matching `v*` | Runs tests, checks the tag matches `package.json`, creates the Release with generated notes | `contents: write` |
| [`workflows/labeler.yml`](workflows/labeler.yml) | Every pull request | Labels the PR by the folders it touches | `pull-requests: write` |
| [`workflows/stale.yml`](workflows/stale.yml) | Mondays 06:00 UTC · manual button | Marks items stale after 60 days, closes after 74 | `issues: write` |

## Configuration files (not workflows)

| File | What it configures |
|---|---|
| [`release.yml`](release.yml) | Which label lands a PR in which section of the generated release notes |
| [`labeler.yml`](labeler.yml) | Which paths get which label |
| [`dependabot.yml`](dependabot.yml) | Monthly PRs updating the actions used above |
| [`CODEOWNERS`](CODEOWNERS) | Automatic reviewers by path — note the `src/money.js` line |

> `release.yml` exists **twice** and they are different things: the one in
> `workflows/` is a workflow that runs; the one here is a config file that is only
> read when release notes are generated. That naming is GitHub's, not ours.

---

## How they fit together

The interesting part is not any single workflow — it is that they form a chain
with no human step in it:

```
you open a PR
      │
      ├──► ci.yml         runs the tests on Node 20 + 22
      │
      └──► labeler.yml    labels it `feature` because it touched src/
                                    │
you squash-merge it                 │  the label stays on the PR
      │                             │
      ▼                             │
you run: npm version minor          │
         git push --follow-tags     │
      │                             │
      └──► release.yml  ◄───────────┘
                 reads every PR merged since the last tag,
                 groups them by label per .github/release.yml,
                 and publishes the Release
```

Nobody writes a changelog. The PR title becomes the commit (because merges are
squashed), the label decides the section, and the tag publishes the result.

---

## The four triggers, and why each one

| Trigger | Used by | The point |
|---|---|---|
| `pull_request` | `ci.yml` | The quality gate — catch it before it reaches `main` |
| `push` to a branch | `ci.yml` | Confirm `main` itself is green after a merge |
| `push` of a tag | `release.yml` | The release is a consequence of tagging, not a separate chore |
| `schedule` (cron) | `stale.yml` | Work that has to happen and that everyone forgets |
| `workflow_dispatch` | `stale.yml` | A button, so a manual job is auditable instead of tribal |

## Secrets

There are none, and that is worth noticing. `release.yml` uses
`${{ secrets.GITHUB_TOKEN }}`, which GitHub mints when the job starts and
destroys when it ends. Nobody created it, nobody rotates it, and it cannot leak
between runs.

Real secrets would live under **Settings → Secrets and variables → Actions**, and
would be masked as `***` in logs. They are deliberately **not** exposed to
workflows triggered by pull requests from forks.

## Least privilege

Every workflow declares `permissions:` explicitly, and grants only what it uses —
`ci.yml` gets `contents: read` and nothing more. Without that block a workflow
inherits the repository default, which is usually wider than it needs.
