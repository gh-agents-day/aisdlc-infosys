# Exercise 04 — Copilot coding agent: a new feature (Power-ups)

> **Duration:** 25 min · **GitHub / Copilot features:** assign issue to Copilot, custom agent selection, Agent sessions, setup steps, MCP (Playwright) in the cloud agent, workflow-run approval · **Goal:** an issue becomes a reviewed PR with screenshots, without you writing the code.

## Background
The **Power-ups** story (shield, slow-mo, magnet) is the most visible Season 1 feature. It touches the engine, renderer, HUD and tests. That's a good fit for the **cloud coding agent**, which works asynchronously in an Actions-powered environment, on its own branch, and opens a draft PR.

## Step 1 — Read the story
Open the **Power-ups** issue from exercise 03. Good agent tasks have clear acceptance criteria and pointers to files and FR IDs. Edit the issue if anything is vague. The agent works from what you write.

## Step 2 — Assign it to Copilot
On the issue, open **Assignees** and choose **Copilot**. In the dialog:
- **Custom agent:** `game-dev`. It knows the canvas conventions and uses the `canvas-game-feature` skill.
- **Additional instructions** (optional):
  ```text
  Keep power-up spawns seeded via state.rng. Add HUD badges with countdowns.
  Take a Playwright screenshot of a run with an active shield and include it in the PR.
  ```
- Leave the base branch as `main`.

Within seconds Copilot reacts with 👀 and opens a **draft PR** titled *[WIP] …*.

> 🔁 **Other ways to start the same work:**
> - VS Code chat: select **Cloud** as the agent target and type `Implement issue #<n>`.
> - CLI: `gh agent-task create "Implement issue #<n>" --follow`
> - **Multiple agents:** if your org enabled partner agents, assign the same issue to a second agent and compare the PRs.

## Step 3 — Watch the agent session
On the PR, click **View session**, or open the **Agents** panel on GitHub.com, or the **Agent sessions** view in VS Code. You'll see:
1. **Setup steps** from `copilot-setup-steps.yml`: `npm ci` and Chromium.
2. The agent reading `AGENTS.md`, the instructions and the skill.
3. Edits, `npm test` runs, and **Playwright MCP** calls (`browser_navigate`, `browser_take_screenshot`).

You can steer it mid-session by commenting on the PR.

## Step 4 — Approve the workflow run
By default, Actions workflows **don't run automatically** on agent-pushed commits. On the PR, click **Approve and run workflows**. This is a deliberate human checkpoint before agent code runs in CI.

## Step 5 — Review & try it
When the agent requests your review:
1. Read the PR description: FR IDs, test summary, **screenshot**.
2. In VS Code (GitHub Pull Requests extension): **Checkout** the PR, run `npm run dev` and play. Can you catch a shield and survive a crash?

Leave the PR open; you'll iterate on it in exercise 07.

## Verify
- [ ] A Copilot PR exists for Power-ups with passing checks
- [ ] The PR body references FR IDs and includes a screenshot from the Playwright MCP
- [ ] You saw the setup steps and tool calls in the session log
- [ ] Power-ups visibly work in the game (HUD badge and countdown)

> **Productivity benefit:** the agent works in the background while you do something else. You spend your time reviewing and steering, not typing boilerplate.

**Next:** [Exercise 05 — Local agent: Theme switcher](exercise-05-local-agent-feature.md)
