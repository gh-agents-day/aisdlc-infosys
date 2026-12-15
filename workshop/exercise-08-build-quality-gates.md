# Exercise 08 — Build, quality gates & GitHub Code Quality

> **Duration:** 15 min · **GitHub / Copilot features:** GitHub Actions CI/PR builds, job summaries, artifacts, coverage quality gate, GitHub Code Quality (maintainability and reliability) with Copilot Autofix, rulesets · **Goal:** make quality measurable and enforced, and let AI close the gaps.

## Background
Every PR, human or agent, runs `.github/workflows/ci.yml`:

```mermaid
flowchart LR
  A[npm ci] --> B[lint] --> C[typecheck] --> D[tests + coverage gate] --> E[build] --> F[package artifact]
```

The **coverage gate** lives in `vitest.config.ts` (`coverage.thresholds`). If coverage drops below it, the build fails. Exercise 11 builds on that.

## Step 1 — Read a CI run
Open **Actions → CI** for any recent PR:
- the **job summary** shows a 🧪 coverage table
- the **artifacts** are `coverage` (an HTML report) and `neon-drift-app`, the deployable package CD uses in exercise 12

## Step 2 — Raise the bar and watch the gate fail
```bash
git checkout main && git pull && git checkout -b chore/raise-coverage-gate
```
In `vitest.config.ts`, raise all four thresholds (currently 45–50) to `70`, then:
```bash
npm run coverage            # ❌ fails locally: "does not meet global threshold"
git commit -am "chore: raise coverage gate to 70%" && git push -u origin HEAD && gh pr create --fill
```
The PR's **Build & test** check fails, and the ruleset blocks merging. 🚫

## Step 3 — Let the test-engineer agent close the gap
On the PR, comment:
```text
@copilot coverage gate is now 70%. Add focused tests (do not touch production code) until npm run coverage passes. Prioritise players.ts, replays.ts, engine.ts and ui/*.
```
Or locally: select the **test-engineer** agent in VS Code with the same prompt. When CI goes green, merge.

## Step 4 — GitHub Code Quality
Open **Security → Code quality** (the *Code quality* section of the repo):
- **Maintainability and reliability** findings on the default branch. Expect complexity in `scoring.ts` if the refactor hasn't merged yet, unused values, and error handling.
- Open a finding and use **Copilot Autofix** to generate a fix, then open a PR.
- On new PRs, Code Quality comments on newly introduced issues, next to Copilot code review.

Optional: in the `main-protection` ruleset, add a **code quality** requirement (minimum severity) so new reliability problems block merges.

## Step 5 (optional) — Explain a failure with Copilot
On any failed job, click **Explain error** (Copilot) for a summary of the root cause and a suggested fix.

## Verify
- [ ] You saw the coverage table in the job summary and the uploaded artifacts
- [ ] Raising the gate made the PR fail, and agent-written tests made it pass
- [ ] You opened at least one Code Quality finding and generated a fix

> **Productivity benefit:** quality targets go up without slowing the team down, because the agent writes the tests needed to meet them.

**Next:** [Exercise 09 — GitHub Advanced Security](exercise-09-ghas.md)
