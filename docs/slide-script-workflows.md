# Speaker script — Automating the life of a change
### The workflow-focused edition · 17 slides · 30 minutes

> This is the **Actions-centred** variant of the workshop. It covers the same eleven
> topics, but half the clock now goes to stops 04 and 05. The balanced original is in
> [`slide-script.md`](slide-script.md).
>
> - Text in **block quotes** is narration you can read almost verbatim.
> - **⭐ key moments** are the five slides that must land. Cut anything else first.
> - **⏱ Slide 12 (the live demo) is where the time goes if a runner queues.** Have the
>   previous release open in a second tab.

---

## Structure

| Block | Slides | Time |
|---|---|---|
| Opening — where the manual work is | 1–2 | 2 min |
| Undo — the on-ramp | 3–4 | 4 min |
| Merge, and making CI a gate | 5 | 3 min |
| Tag as a trigger | 6 | 3 min |
| **Actions: anatomy, triggers, readable runs** | **7–9** | **6 min** |
| **The chain, and watching it run** | **10–12** | **5 min** |
| Secrets and secret scanning | 13–14 | 3 min |
| Four automations for tomorrow | 15 | 2 min |
| Where it gets documented | 16 | 1 min |
| Close | 17 | 1 min |

**Total:** 30 min. Q&A off the clock.

**What changed from the balanced edition:** the undo block lost 4 minutes and the
document block lost 1; Actions gained 3 and the automation chain gained 5. Merge is
now framed around *making CI binding* rather than around history aesthetics.

---

## The spine

Every slide should be answering one running question: **which part of this should a
human still be doing?**

Slides 1–6 build something worth automating. Slides 7–15 automate it. If a section
starts feeling like a Git tutorial, you have drifted — pull it back to the workflow.

---

## Slide 1 · Title

> "Hands up: who has an Actions workflow running on their main repo today? *(pause)*
> And who has ever opened the Settings tab of that repo? *(pause)*"
>
> "That gap is this workshop."
>
> "We're going to follow one change from your editor to a published release. Along the
> way I want you to keep noticing how much of it nobody should be doing by hand.
> Everything on these slides is running right now in a real repository you can clone
> before you leave."

**Do:** 20 seconds on who you are. Questions at the end.

---

## Slide 2 · Where the manual work is

The six stops, each labelled **BY HAND** or **AUTOMATIC**.

> "Six stops in the life of a change. Four say by hand, two say automatic — and by the
> end of today three of the manual ones will have shrunk."
>
> "Undo, merge and tag are the on-ramp. You need clean history and honest tags before
> automation is worth anything. But the payoff is stops 04 and 05, and that is where
> half our time goes."

---

## Slide 3 · reset ⭐ *(on-ramp — keep it moving)*

**Do:** type `git reset --soft HEAD~3` live on `feature/loyalty-discount`.

> "Three commits saying `wip`, `wip 2 forgot the label`, `ok now`. The code is fine —
> the tests pass. The *history* is the problem. Soft-reset, one commit, ten seconds."

**Ask:** *"Who had used `--soft` before?"* Usually very few hands.

---

## Slide 4 · revert and reflog ⭐

**Do:** break the tax line in `src/cart.js`, commit it, run the tests, revert it.

> "Two tests go red, and the second one is the interesting one: on a fully-discounted
> order the customer now pays tax on something that cost them nothing. One wrong
> operand, two ways to be wrong."
>
> "`revert` doesn't delete anything. History keeps the mistake *and* its correction —
> which is exactly why it's the only safe option on a branch other people have pulled."

**The rule, said once, clearly:** private history you rewrite; public history you
correct by adding.

---

## Slide 5 · Merge, and the setting that matters

> "Three buttons, three different histories. My recommendation and I'll own it: product
> team with PRs living one to three days — squash."
>
> "But the line that matters today is the second checkbox. **Your CI can be perfect and
> still be decoration.** Until you turn on *Require status checks to pass*, anyone can
> merge red. That one ruleset is what turns a workflow from a report into a gate."

**Do:** show it live. Three checkboxes.

---

## Slide 6 · Tag as a trigger

> "Reframe the tag. It isn't bookkeeping — it's the **event that starts the release**."
>
> "Which is why we use `npm version` rather than `git tag` by hand: it bumps
> `package.json` and tags in one step, so the two cannot drift. That's what lets the
> workflow assert they agree."
>
> "And: `git push` does not push your tags. You tag, you push, you go get coffee, and
> the tag is still on your laptop."

---

## ⭐ Slide 7 · Anatomy

> "Three levels, no more. Workflow, jobs, steps. **Jobs run in parallel on their own
> clean machines** and cannot see each other's files. Steps run in sequence inside one
> machine and share it."
>
> "Two words and you can read any workflow in the world: **`uses` is an action somebody
> already wrote, `run` is a shell command.** Everything else is configuration."

**Do:** point physically at each level. Then the matrix — those two lines produce two
jobs, and you can see both boxes running side by side in the repo's Actions tab.

---

## ⭐ Slide 8 · The five triggers

> "Choosing the trigger *is* the design decision. The rest of the file is plumbing."

Count them on your fingers. Then land on the last one:

> "`workflow_dispatch` is the most underrated thing in Actions. Every team has a script
> only one person knows how to run. Put it behind a dispatch trigger and it becomes an
> auditable button, with a log of who pressed it and what happened."

---

## ⭐ Slide 9 · Make the run explain itself

The slide most Actions talks skip, and the one that decides adoption.

> "The Actions tab is where your team will actually meet your workflow. If every step is
> titled with a raw shell command and the run is called 'Release', nobody learns
> anything from it — they just see red or green."
>
> "Name every step. Use `run-name` so the runs list reads properly. And write a job
> summary: it's markdown appended to `$GITHUB_STEP_SUMMARY`, and it renders at the top
> of the run page."

**Do:** open any run in `checkout-kit`. Every step is named, and the summary explains
the trigger, the ref, the Node version and what each guardrail was checking.

---

## ⭐ Slide 10 · The chain — **this is the talk**

> "Four small config files that hand off to each other. Open a PR touching `src/` — the
> labeler tags it `feature`. You squash-merge, so the PR title becomes the commit
> message. You push a tag. The release workflow reads every PR merged since the last
> tag, groups them by label, and publishes the notes."
>
> *(pause)*
>
> "Nobody wrote a changelog. Nobody remembered to."
>
> "That's what automating the repetitive actually looks like. Not one clever workflow —
> small pieces that compose."

**Do:** show the four files, then the real `v1.0.0` release built by exactly this.

---

## Slide 11 · release.yml line by line

The two details that cost half an hour if nobody tells you:

> "**`fetch-depth: 0`** — checkout brings one commit by default. Generated notes walk
> back to the previous tag. Leave it out and your notes are empty and you have no idea
> why. This is the number-one support question about release notes."
>
> "**`contents: write`** — without it the token is read-only and `gh release create`
> fails."

Then the design point:

> "Two guardrails: the tests must pass, and the tag must match `package.json`. Those
> checks live in the workflow, not in a runbook nobody reads at 6pm on a Friday."

---

## Slide 12 · Watch it happen ⏱

**Do:** run the two commands, switch to the Actions tab, and **stop talking.**

Narrate only the beats: it started on its own · tests running · tag being checked ·
there's the release, with notes nobody wrote.

> **Safety net:** have the previous release open in a second tab. If the runner queues,
> switch to it. Never let GitHub's queue eat your last five minutes.

---

## Slide 13 · Secrets

> "`GITHUB_TOKEN` is the interesting one: it always exists, it's minted when the job
> starts and destroyed when it ends. This repo ships a full release pipeline with
> **zero stored secrets.**"
>
> "And the one that costs an afternoon: secrets are **not** exposed to workflows
> triggered by PRs from forks. Deliberate, not a bug — otherwise anyone could open a PR
> that prints your tokens."

---

## ⭐ Slide 14 · Secret scanning — tell the story

*(pause, shift tone)*

> "This repository's own first push was **rejected**. The blocked content was the
> example string inside our own secret-scanning demo. The tool fired on the material
> written to teach it."
>
> "Nothing leaked — the commits never reached GitHub. But here's the decision that
> mattered. The rejection message offers a URL that unblocks the push. We didn't use
> it. The history had never been pushed, so it was private, so we rewrote it. That's
> the rule from the first block, applied under pressure."
>
> "And then the one to keep: **rotate first, clean up after.** Deleting the commit does
> not invalidate the token. Assume it was cloned, forked, cached or indexed."

**Do:** point them at the full postmortem in the repo's wiki.

---

## Slide 15 · Four for tomorrow

> "None of these need you to write YAML from scratch. Dependabot is one config file — it
> opened four PRs on this repo within a minute of it going public."

Close the block on the ruleset:

> "And one setting. Everything we've built today is optional until *Require status
> checks to pass* is on."

---

## Slide 16 · Where it gets documented

One minute. The rule, applied to today's own material:

> "What describes the code goes in `/docs`, so it's reviewed in the same PR — that's
> why the workflow index lives next to the workflows. Process and context go in the
> wiki: the release runbook, the incident postmortem."

Then the warning that is not optional:

> "A gist marked *secret* is **not private**. It's unlisted. Anyone with the URL opens
> it — no account, no session."

---

## Slide 17 · Close

> "Three lines and I'll let you go."
>
> "One: private history you rewrite, public history you correct by adding."
> "Two: a workflow is only a gate once the ruleset says so. Everything else is a report."
> "Three: if you do it twice by hand, it's a workflow."
>
> *(pause)*
>
> "What I'd want you to leave with isn't any single workflow. It's that **four small
> config files, none of them clever, chained together into a release that documents
> itself.** That's the whole trick."

**Do:** share the repo link **before** opening Q&A.

---

## 🎤 Q&A — likely questions

| Question | Short answer |
|---|---|
| *"Does Actions cost money?"* | Free and unlimited on public repos; included minutes per plan on private, overage billed. |
| *"How do I test a workflow without 20 commits?"* | `act` locally, or `workflow_dispatch` on a test branch. |
| *"Can I reuse a workflow across repos?"* | Yes — reusable workflows (`workflow_call`) and composite actions. Start by copying; extract once you have three. |
| *"How do I pass data between jobs?"* | Job outputs for small values, `actions/upload-artifact` for files. Jobs share nothing else. |
| *"Why did my scheduled workflow not run at 06:00?"* | Cron runs on the default branch only, and GitHub queues under load. It means "at or after". |
| *"How do I revert a merge?"* | `git revert -m 1 <sha>`. If you re-merge later, Git considers it integrated — revert the revert. |
| *"Can I require a human approval before deploy?"* | An environment with required reviewers. The job pauses until someone clicks. |
