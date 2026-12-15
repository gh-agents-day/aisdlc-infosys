# Exercise 03 — Requirements → GitHub Issues (backlog)

> **Duration:** 15 min · **GitHub / Copilot features:** GitHub MCP server, Issues, sub-issues, labels, custom agent · **Goal:** turn the approved FRD/TSD into an actionable, agent-ready backlog.

## Background
Requirements only help once they are actionable work items. The `backlog-planner` agent uses the **GitHub MCP server** to create an epic and stories (as **sub-issues**) with acceptance criteria. It labels the well-specified ones `agent-ready`, which the automation uses to hand them to the Copilot coding agent.

## Step 1 — Pull the merged requirements
```bash
git checkout main && git pull
```

## Step 2 — Run the planner (via the orchestrator)
In Copilot Chat, select **season-orchestrator**:
```text
CR-001 docs are merged. Run stage 3 only: create the GitHub backlog for the new Season 1 FRs.
Do NOT add the agent-ready label yet — I will choose which stories go to the coding agent.
```
Approve the GitHub MCP tool calls when prompted (`issue_write` / `sub_issue_write` or similar).

> We hold back `agent-ready` for now, because in the next exercises you'll assign agents yourself, in different ways, to see each option.

## Step 3 — Inspect the backlog on GitHub.com
Open **Issues**:
- The **epic** shows a sub-issue progress bar.
- Each story has **User story / Requirements (FR IDs) / Technical notes / Acceptance criteria / Definition of done**.
- Labels: `season-1`, `story`, plus `ui` or `api`.

Expected stories (names vary): **Power-ups**, **Theme switcher**, **Daily Challenge**, **Achievements**.

## Step 4 (optional) — Put it on a Project board
```bash
gh project create --owner <your-org-or-user> --title "Neon Drift — Season 1"
```
Add the epic and stories, then group the board by **Status**.

## Verify
- [ ] 1 epic plus 4 or more story issues exist, linked as sub-issues
- [ ] Each story references FR IDs and has an acceptance-criteria checklist
- [ ] No duplicate issues

> **Productivity benefit:** the backlog is written from the source requirements, so it is consistent and traceable, and ready for both human and AI developers.

**Next:** [Exercise 04 — Coding agent: new feature](exercise-04-coding-agent-feature.md)
