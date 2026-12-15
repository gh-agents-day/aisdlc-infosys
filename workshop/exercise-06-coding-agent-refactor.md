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

### Or: use a Copilot automation (no workflow YAML)

Instead of an Actions workflow, you can set up the same hand-off with **Copilot automations**. They run the cloud agent on a schedule, on repository events, or through the API. ([docs](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/create-automations))

> **Prerequisites:** the repository must be **private or internal**, Copilot cloud agent must be enabled, and the org must allow automations. You need write access to the repository.

1. Go to **Agents → Automations → Create automation → Create manually**.
   > Or pick **Create with agent** and describe the goal in chat. Copilot will propose the triggers, tools and prompt for you.
2. **Name:** `Refactor agent-ready issues`. **Type:** **Shared**, so the automation acts as Copilot and the org is billed. You can't change the type later.
3. **Trigger:** *When an issue is created*, with the search filter `label:agent-ready`. Leave **Configured tools can change** set to **Only this issue**.
   > Automations have no "issue labeled" trigger, so the filter catches new issues that are opened with the label. In this exercise the issue already exists, so step 6 runs the automation against it.
4. **Prompt:**
   ```text
   Implement the issue that triggered this run. Follow AGENTS.md and the
   issue's acceptance criteria. Commit characterisation tests (it.each over
   every TSD §5.2 boundary) BEFORE refactoring. Do not change behaviour or
   modify tests to make them pass. Open a PR that references the issue.
   ```
5. **Tools:** click **Suggest tools**, then keep only what the task needs: read issues, create a branch, push changes, open a pull request and comment. Optionally set a **Per run** AI credit limit (minimum 30). Then click **Create automation**.
6. Open the automation and click **Run**. Set **Trigger** to *When an issue is created*, paste the URL of the **Refactor scoring engine (calculateScore)** issue into **Resource URL**, and click **Run now**.
7. Follow the session under **Automations → Runs**. When it finishes, continue with Step 3.

> **Workflow or automation?** The Actions workflow responds to a **label** and chooses a custom agent per label. An automation is set up in the UI and can run on a schedule (for example, a nightly tech-debt sweep), but its triggers don't include label events.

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
- [ ] The issue was handed to Copilot automatically, either by the label (workflow) or by the automation run
- [ ] The PR adds characterisation tests and keeps the API behaviour identical
- [ ] CI is green and coverage went **up**

> **Productivity benefit:** tech-debt tickets that sat in the backlog for months get done in the background, with tests that make the change safe.

**Next:** [Exercise 07 — PR collaboration, AI review & policies](exercise-07-pr-collaboration.md)
