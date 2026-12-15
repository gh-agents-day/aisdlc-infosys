# Exercise 07 — PR collaboration: @copilot, AI review, stacked PRs & policies

> **Duration:** 25 min · **GitHub / Copilot features:** `@copilot` in PRs, Agent sessions, Copilot code review, Fix with Copilot, MCP in the cloud agent, stacked PRs, rulesets, required approvals · **Goal:** run a realistic PR process where AI does the legwork and policies keep humans in control.

## Background
Agent-written code goes through **the same gates** as human code, and sometimes more. You'll set up the policies first, then work through the Power-ups PR from exercise 04.

## Step 1 — Policies: protect `main` with a ruleset
**Settings → Rules → Rulesets → New branch ruleset**, named `main-protection`, targeting the default branch:

| Rule | Setting |
|---|---|
| Restrict deletions / Block force pushes | ✅ |
| **Require a pull request before merging** | 1 required approval, dismiss stale approvals, require conversation resolution |
| **Automatically request Copilot code review** | ✅, plus *review new pushes* |
| **Require status checks to pass** | `Build & test`, `Analyze (javascript-typescript)`, `dependency-review` |
| **Require code scanning results** | CodeQL, with *security alerts* set to **High or higher** |

> 🧑‍⚖️ **Who approves agent PRs?** The person who asked Copilot to create a PR **can't approve it**, so another human must. Copilot's own review is a **Comment** review: it never counts as an approval. Combined with *require conversation resolution*, every AI review comment must be addressed before merge. **AI reviews, humans approve.**

## Step 2 — AI review: Copilot code review
On the Power-ups PR, open **Reviewers** and pick **Copilot** (if the ruleset didn't already request it). Copilot leaves inline comments, often with suggested changes. Review them:
- Accept a suggestion with **Commit suggestion**.
- For a larger one, click **Fix with Copilot** (or ask `@copilot` to apply it). This hands the fix to the coding agent on the same PR.

## Step 3 — Iterate with `@copilot`
Add a PR comment:
```text
@copilot the power-up HUD badges are hard to see on mobile. Make them 1.5x larger,
add a pulsing glow during the final second, and post a new Playwright screenshot at 390x844.
```
Copilot reacts with 👀, starts a **new agent session** (see **View session**), pushes commits, and uses the **Playwright MCP server** to take the mobile screenshot.

> ⚠️ Only people with write access can trigger `@copilot`, and every agent push needs **Approve and run workflows** again. That's the second human gate.

## Step 4 — Stacked PRs: Achievements on top of Power-ups
Achievements (*Untouchable*, *Shield Saver*, …) depend on the Power-ups code, which isn't merged yet. Stack it:

**Option A — via the API** (base branch = the Power-ups PR branch):
```bash
POWERUPS_BRANCH=$(gh pr view <powerups-pr-number> --json headRefName -q .headRefName)
jq -n --arg b "$POWERUPS_BRANCH" --arg r "$(gh repo view --json nameWithOwner -q .nameWithOwner)" \
  '{assignees:["copilot-swe-agent[bot]"], agent_assignment:{target_repo:$r, base_branch:$b, custom_agent:"game-dev"}}' \
| gh api --method POST repos/{owner}/{repo}/issues/<achievements-issue>/assignees --input -
```
**Option B — UI:** assign the Achievements issue to Copilot and choose the Power-ups branch as the **base branch** in the dialog.

The new PR targets the Power-ups branch and shows **only the achievements diff**. When Power-ups merges, GitHub **retargets** the stacked PR to `main` automatically.

## Step 5 — Merge
1. Resolve all conversations and wait for the required checks to pass.
2. Ask a neighbour to **approve**, since you can't approve the PR you asked Copilot to create.
3. **Squash and merge** Power-ups. Watch the Achievements PR retarget to `main`.

## Verify
- [ ] A ruleset protects `main` (PR, approvals, checks, code scanning, auto Copilot review)
- [ ] Copilot code review comments were addressed (committed, fixed with Copilot, or resolved)
- [ ] An `@copilot` comment produced a new agent session with a Playwright screenshot
- [ ] A stacked PR was retargeted to `main` after the base PR merged

> **Productivity benefit:** reviewers focus on intent and design while Copilot handles nitpicks, fixes and screenshots. Policies guarantee that nothing, human or agent, reaches `main` without checks and a human approval.

**Next:** [Exercise 08 — Build, quality gates & Code Quality](exercise-08-build-quality-gates.md)
