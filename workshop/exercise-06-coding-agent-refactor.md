# Exercise 06 — Coding agent: refactoring brownfield code

> **Duration:** 15 min · **GitHub / Copilot features:** label-driven assignment to Copilot (automation and API), characterisation tests, behaviour-preserving refactor · **Goal:** pay down tech debt safely, hands-free.

## Background
`src/server/scoring.ts` is the classic "don't touch it" function: nested ifs, magic numbers and six positional arguments. Season 1 needs to change scoring, so it must be cleaned up first, **without changing behaviour**.

This time you won't assign Copilot by hand. You'll use the **label-driven automation** that the CI and Deploy Doctors also use later.

## Step 1 — Look at the debt
Open `src/server/scoring.ts` and the seeded issue **Refactor scoring engine (calculateScore)**. The acceptance criteria require **characterisation tests first**. That's how you refactor code you don't fully trust.

## Step 2 — Hand it to the agent with a label
Add the label **`agent-ready`** to the issue.

That triggers `.github/workflows/auto-assign-copilot.yml`, which calls the REST API:
```json
POST /repos/{owner}/{repo}/issues/{n}/assignees
{
  "assignees": ["copilot-swe-agent[bot]"],
  "agent_assignment": { "base_branch": "main", "custom_agent": "", "custom_instructions": "Follow AGENTS.md …" }
}
```
Open **Actions → Auto-assign to Copilot** to see the run, then return to the issue. Copilot is now the assignee.

> The workflow picks a **custom agent by label**: `tests` gives `test-engineer`, and `ui` gives `game-dev`. A refactor uses the default agent.

## Step 3 — Review the refactor PR
When the PR is ready, check:
- **Commit order:** the tests come *before* the refactor (look at the commits tab).
- `it.each` tables cover every TSD §5.2 boundary.
- Named constants and small pure functions replace the nested ifs.
- **No test was modified to make it pass**, and the coverage of `scoring.ts` is about 100%.

Ask a question right in the PR:
```text
@copilot why did you keep the anti-cheat check separate from the multiplier logic?
```

## Verify
- [ ] The issue was assigned to Copilot automatically by the label
- [ ] The PR adds characterisation tests and keeps the API behaviour identical
- [ ] CI is green and coverage went **up**

> **Productivity benefit:** tech-debt tickets that sat in the backlog for months get done in the background, with tests that make the change safe.

**Next:** [Exercise 07 — PR collaboration, AI review & policies](exercise-07-pr-collaboration.md)
