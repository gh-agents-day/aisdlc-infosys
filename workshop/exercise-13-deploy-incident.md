# Exercise 13 — Deploy incident: auto-rollback, AI root cause, fix & redeploy

> **Duration:** 25 min · **GitHub / Copilot features:** agentic workflow on CD failure, `dispatch-workflow` safe output (rollback), incident issue → coding agent, Terraform fix, redeploy · **Goal:** recover production in minutes and get the permanent fix from an agent.

## Background
Season 1 needs a **season id** in every environment. A developer previews it on staging first and ships **v1.1**. Staging looks perfect and the smoke tests pass. Then production breaks right after the swap. 😱

It's a classic config-drift bug: the setting exists **only on the staging slot**, as a *sticky* slot setting, so it doesn't follow the code into production.

```mermaid
sequenceDiagram
  participant CD
  participant Prod as Production
  participant DD as 🚑 Deploy Doctor (agentic)
  participant RB as Rollback workflow
  participant Bot as Copilot coding agent
  CD->>Prod: swap v1.1 → production
  CD-->>CD: ❌ post-swap smoke test (/api/leaderboard 500)
  CD->>DD: workflow_run: failure
  DD->>RB: dispatch-workflow: rollback
  RB->>Prod: swap back → v1.0 ✅
  DD->>Bot: [Incident] issue (agent-ready)
  Bot-->>CD: fix PR (Terraform + safe default) → merge → CI → CD → v1.1 ✅
```

## Step 1 — Preview the season on staging (infra PR)
```bash
git checkout main && git pull && git checkout -b infra/season-preview
git apply workshop/patches/season-config-staging.patch
git diff   # NEON_SEASON_ID on the staging slot only, marked sticky
git commit -am "infra: preview Season 1 on staging" && git push -u origin HEAD && gh pr create --fill
```
Read the **Terraform plan** comment and merge. Approve the **infra** environment and wait for `apply` to finish.

## Step 2 — Ship v1.1
```bash
git checkout main && git pull && git checkout -b release/v1.1
git apply workshop/patches/breaking-release-v1.1.patch
npm version 1.1.0 --no-git-tag-version
git add -A && git diff --cached   # version 1.1.0; leaderboard now tags responses with the current season
npm test   # ✅ passes locally (no NODE_ENV=production)
git commit -am "feat: Season 1 season id (v1.1.0)" && git push -u origin HEAD && gh pr create --fill
```
CI is green, so merge it. (Did Copilot code review flag the missing production config? Sometimes it does.)

## Step 3 — Watch the release go wrong
1. **CD → Deploy to staging slot**: ✅ (staging has `NEON_SEASON_ID`)
2. Open the **staging** URL: the leaderboard works and the footer shows `v1.1.0 · staging`.
3. **Approve production.** CD swaps the slots, and then the **post-swap smoke test fails**: `/api/leaderboard` returns **500**.
4. Open the **production** URL quickly: the footer says `v1.1.0 · production`, and the leaderboard shows **"Leaderboard offline"**. 🔥

## Step 4 — The Deploy Doctor responds
Open **Actions → Deploy Doctor** (triggered by the failed CD run):
1. It sees that the failure happened **after the swap**, so production is affected.
2. It **dispatches the `Rollback` workflow** through its `dispatch-workflow` safe output.
3. **Rollback** swaps the slots back. Refresh production: the footer is back to **`v1.0.x`** and the leaderboard works again. ⏪ That's the working version restored, in minutes.
4. It diagnoses the root cause from the logs and the diff (`currentSeason()` throws in production because `NEON_SEASON_ID` is set only on the staging slot, as a sticky setting) and opens an **`[Incident] …`** issue with the impact, timeline, evidence and a fix plan, labelled `agent-ready`.

## Step 5 — The agent fixes it, you redeploy
1. **Auto-assign** hands the incident to Copilot. Its PR typically:
   - declares `NEON_SEASON_ID` in the **production** `app_settings` in `infra/main.tf` (the rule in `.github/instructions/terraform.instructions.md`)
   - makes `currentSeason()` degrade gracefully, logging a warning and returning a default instead of crashing a request
   - adds a regression test that runs with `NODE_ENV=production` and no season id
2. Review the PR, including the **Terraform plan comment**, then merge.
3. Approve **infra** (the setting is added to production), and wait for **CI → CD**.
4. Approve **production** again. The smoke test passes, and the footer shows **`v1.1.0 · production`** with a working leaderboard. ✅

## Step 6 — Retro (2 min)
Ask Copilot Chat (with `#` the incident issue):
```text
Write a blameless post-incident review for this incident: timeline, impact, root cause, what went well (auto-rollback), and 3 preventive actions (e.g. config parity check in CI).
```
Bonus: turn one preventive action into an issue and label it `agent-ready`.

## Verify
- [ ] The broken release reached production, and the post-swap smoke test caught it
- [ ] The Deploy Doctor dispatched **Rollback**, and production returned to the previous version
- [ ] An `[Incident]` issue with the root cause was auto-assigned to Copilot
- [ ] The fix was deployed through CI → CD with approvals, and production runs v1.1.0 healthy

> **Productivity benefit:** recovery time drops from "page someone, find the bug, hotfix" to an automatic rollback in minutes, with a diagnosed, ready-to-review permanent fix waiting.

---

## 🏁 You did it!
You took a brownfield app through the **whole AI-driven SDLC**: requirement, agent-orchestrated docs, issues, cloud and local agents, governed PRs, quality gates, GHAS, agentic automation, Terraform release, and incident recovery.

**Clean up:** `az group delete -n rg-<app_name> --yes --no-wait` and `az group delete -n rg-<app_name>-tfstate --yes --no-wait`.
