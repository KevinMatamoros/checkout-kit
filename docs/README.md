# Documentation

## Two editions of the same workshop

Both cover the same eleven topics in 30 minutes. They differ in where the clock goes.

| | Balanced | **Workflow-focused** |
|---|---|---|
| Script | [`slide-script.md`](slide-script.md) | **[`slide-script-workflows.md`](slide-script-workflows.md)** |
| Deck | [`../slides/Git-Beyond-the-Basics-II.pptx`](../slides) | **[`../slides/Git-Beyond-the-Basics-II-Workflows.pptx`](../slides)** |
| Undo (reset/revert/reflog) | 8 min | 4 min |
| Merge strategies | 4 min | 3 min — framed around making CI binding |
| Tag and ship | 4 min | 3 min — the tag as a *trigger* |
| **Actions and automation** | **8 min** | **13 min** |
| Wiki and Gist | 2 min | 1 min |

Pick the workflow-focused edition when the room already knows `reset` and `revert` and
the value is in what happens after a merge. Pick the balanced one for a mixed-seniority
room, or when nobody has a CI pipeline yet.

## Everything else

| File | What it is |
|---|---|
| [`facilitator-guide.md`](facilitator-guide.md) | Study material: concepts, exact commands, common mistakes. Read this first if you are going to teach it. Its agenda follows the balanced edition. |
| [`../CHEATSHEET.md`](../CHEATSHEET.md) | One page, for handing out. |
| [`../WORKSHOP.md`](../WORKSHOP.md) | The demo runbook — every command, run against this repo. |
| [`../.github/README.md`](../.github/README.md) | What every workflow does and how they chain. Central to the workflow-focused edition. |

---

## Why these are in `/docs` and not the Wiki

Stop 06 of the workshop, applied to itself:

- **`/docs`** holds anything that describes the material and must change *with* it — an
  edit to a deck and an edit to its script land in the same pull request.
- **The [wiki](https://github.com/KevinMatamoros/checkout-kit/wiki)** holds the release
  runbook, the incident postmortem, onboarding and the FAQ: different rhythm, edited by
  people who do not open PRs.
- **A [gist](https://gist.github.com/KevinMatamoros/e2485be71323bef1970840a684facbc6)**
  is for something ephemeral you hand someone once.
