# Exercise 11 — The failure-to-fix loop: CI fails → agent triages → agent fixes

> **Duration:** 20 min · **GitHub / Copilot features:** CI quality gate, agentic workflow on `workflow_run`, issue automation with labels, coding agent assignment via API, stacked fix PR · **Goal:** close the loop from a red build to a proposed fix, with no human triage.

## Background
It's Friday afternoon. Marketing wants **"Double XP weekend"** live now, and a developer pushes a quick change to the scoring engine without updating the tests. 🙃

```mermaid
sequenceDiagram
  participant Dev
  participant CI
  participant Doc as 🩺 CI Failure Doctor (agentic)
  participant Auto as Auto-assign workflow
  participant Bot as Copilot coding agent
  Dev->>CI: PR "Double XP weekend"
  CI-->>Dev: ❌ test fails (quality gate)
  CI->>Doc: workflow_run: failure
  Doc->>Doc: read logs + diff → root cause
  Doc->>Auto: issue [CI failure] + label agent-ready
  Auto->>Bot: assign (base-branch = failing PR branch)
  Bot-->>Dev: fix PR stacked on the failing branch ✅
```

## Step 1 — Ship the "quick fix"
```bash
git checkout main && git pull && git checkout -b feat/double-xp
```
In `src/server/scoring.ts`, multiply the final score by **1.5** just before it is clamped to 999,999. Don't touch the tests. That's the "quick fix".

> Haven't merged the scoring refactor from exercise 06? Then `git apply workshop/patches/double-xp-failing-test.patch` makes exactly this change for you.

```bash
git commit -am "feat: double XP weekend" && git push -u origin HEAD
gh pr create --title "feat: Double XP weekend 🎉" --body "Marketing request — ship today!"
```

## Step 2 — Watch it fail
The **CI → Build & test** check goes red: `calculateScore … expected 1500 to be 1000`. The ruleset blocks the merge.

## Step 3 — The doctor investigates
Open **Actions → CI Failure Doctor**. It started automatically from the failed run (`workflow_run`). In its logs you'll see the agent:
1. downloading the failed job logs through the GitHub MCP tools
2. reading the diff and `tests/server/scoring.test.ts`
3. classifying the failure: a test failure caused by an unflagged behaviour change

A new issue appears: **`[CI failure] …`**, labelled `ci-failure`, `bug`, `agent-ready`. Its first line is `base-branch: feat/double-xp`, followed by the evidence (a log excerpt), the root cause, the suggested fix and the acceptance criteria.

## Step 4 — Auto-assignment to the coding agent
The `agent-ready` label triggers **Auto-assign to Copilot**. The job reads `base-branch:` from the issue, so Copilot's fix PR **targets `feat/double-xp`**, not `main`.

A good fix (and what the doctor's issue usually suggests) does not delete the test. It makes the boost an explicit, tested rule, for example an `eventMultiplier` / `XP_EVENT` setting that defaults to `1`, with tests for both normal and Double XP weekends. It also documents it in TSD §5.2.

## Step 5 — Close the loop
1. Review the fix PR, approve the workflow run, and merge it into `feat/double-xp`.
2. CI on the original PR goes ✅.
3. Merge the original PR to `main` (with a human approval).

## Verify
- [ ] The CI failure triggered the CI Failure Doctor automatically
- [ ] An `agent-ready` issue with the root cause was created, and Copilot was assigned automatically
- [ ] Copilot's fix PR was based on the failing branch, and the original PR turned green
- [ ] No test was deleted or weakened, and no threshold was lowered

> **Productivity benefit:** time from a red build to a proposed fix goes from hours (notice, triage, context switch) to minutes, and the fix arrives with an explanation.

**Next:** [Exercise 12 — Deploy with Terraform](exercise-12-terraform-deploy.md)
