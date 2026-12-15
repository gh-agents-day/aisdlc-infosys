# Exercise 02 — A new requirement arrives: agent orchestration updates BRD/FRD/TSD

> **Duration:** 20 min · **GitHub / Copilot features:** custom agents, subagents and handoffs, todo lists, agent-made edits reviewed as a PR · **Goal:** turn a business change request into traceable, versioned requirements using a team of agents.

## Background
Marketing has sent **CR-001 "Season 1: Power Up!"** (`docs/requirements/incoming/CR-001-season-1.md`). In most teams, turning a CR into updated BRD, FRD and TSD documents takes a BA and an architect several days.

Here a **coordinator agent**, `season-orchestrator`, delegates to three specialists:

```mermaid
sequenceDiagram
  participant You
  participant O as season-orchestrator
  participant A as requirements-analyst
  participant S as solution-architect
  participant P as backlog-planner
  You->>O: Process CR-001
  O->>A: subagent: update BRD + FRD
  A-->>O: new BR/FR IDs + assumptions
  O->>S: subagent: design + update TSD
  S-->>O: TSD sections + risks
  O-->>You: traceability table (issues next exercise)
```

Each specialist has **limited tools**. For example, the analyst can only read and edit, and its instructions restrict it to `docs/requirements/`. That's least privilege for agents.

## Step 1 — Read the CR and the agents
1. Open `docs/requirements/incoming/CR-001-season-1.md`.
2. Open `.github/agents/season-orchestrator.agent.md`. Note the `agents:` allow-list, the `agent` tool (used to invoke subagents) and the `handoffs:` buttons.

## Step 2 — Create a branch
```bash
git checkout -b docs/cr-001-season-1
```

## Step 3 — Run the orchestrator
In Copilot Chat, pick **season-orchestrator** from the agent picker and send:
```text
Process #file:docs/requirements/incoming/CR-001-season-1.md.
Run stages 1 (requirements-analyst) and 2 (solution-architect) only — we will create the backlog in the next exercise.
```
Watch the todo list and the **subagent** calls. Each specialist runs in its own context and reports back.

> 🔁 **Alternative (handoffs):** if your VS Code doesn't run subagents, use the handoff buttons that appear under the response: **1 · Analyse CR & update BRD/FRD**, then **2 · Design & update TSD**.

## Step 4 — Review the doc changes
Open the **Source Control** diff for `BRD.md`, `FRD.md` and `TSD.md`. Check:
- New IDs continue from the existing ones (`BR-8…`, `FR-30…`). Existing IDs are not renumbered.
- Every FR has **testable** acceptance criteria and traces to a BR.
- The open questions have a recommended answer.
- The TSD names concrete files (`engine.ts`, `theme.ts`, …), new endpoints, and any **new env vars that Terraform must set**.
- Versions are bumped to 1.1, with change-log rows.

Not happy? Ask for changes in chat:
```text
FR for power-ups: make the shield last until the next crash only, and add an acceptance criterion that power-ups never spawn in the first 10 seconds.
```

## Step 5 — Open a PR
```bash
git add docs/requirements && git commit -m "docs: CR-001 Season 1 requirements (BRD/FRD/TSD v1.1)"
git push -u origin docs/cr-001-season-1
gh pr create --fill --title "docs: CR-001 Season 1 requirements"
```
Merge it after review (requirements are reviewed like code). Exercise 07 covers PR policies in depth.

## Verify
- [ ] BRD, FRD and TSD are at v1.1 with change-log entries referencing CR-001
- [ ] New FRs for power-ups, daily challenge, achievements and themes, each with acceptance criteria
- [ ] The TSD has an implementation order and risks
- [ ] PR merged to `main`

> **Productivity benefit:** a multi-day BA and architecture hand-off becomes a 10-minute agent run with a human reviewing the result. Traceability (CR → BR → FR → TSD) is consistent, not best-effort.

**Next:** [Exercise 03 — Requirements → GitHub Issues](exercise-03-backlog-issues.md)
