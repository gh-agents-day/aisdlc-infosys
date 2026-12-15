# Exercise 01 — Explore the brownfield app with Copilot

> **Duration:** 15 min · **GitHub / Copilot features:** Copilot Chat (Ask), prompt files, custom instructions, custom agents, agent skills, MCP · **Goal:** understand an unfamiliar codebase and its "AI-readiness" in minutes.

## Background
Brownfield work starts with understanding. Instead of reading every file, let Copilot give you the tour. This repo is already **AI-ready**: it ships instructions, agents, skills and MCP configuration that make every agent better.

## Step 1 — Run the guided-tour prompt
1. Open Copilot Chat in VS Code and select local agent.
2. Type `/explain-brownfield` and press Enter. This is the prompt file `.github/prompts/explain-brownfield.prompt.md`.
3. Read the result: an architecture diagram, how one game run flows, and the **top 5 tech-debt and risk items**.

> 🎯 Did Copilot spot the `innerHTML` in `client/src/ui/leaderboard.ts`, the HTML built from user input in `players.ts`, the path built from `req.params` in `replays.ts`, and the nested ifs in `scoring.ts`? You'll fix all of these later with different tools.

## Step 2 — Ask follow-up questions
Try:
```text
How is the official score calculated, and why doesn't the server trust the client's score? Cite TSD sections.
```
```text
Which FRD requirements have no automated test today?
```

## Step 3 — Tour the AI customisation layer
Open each file and skim it. These are what make agents behave like a member of *this* team:

| File | What it does |
|---|---|
| `AGENTS.md` | Commands and rules for **every** agent (cloud, local, third-party) |
| `.github/copilot-instructions.md` | Repo-wide conventions for Copilot |
| `.github/instructions/*.instructions.md` | Rules applied by path (`applyTo`), for example server, client, tests and Terraform |
| `.github/agents/*.agent.md` | **Custom agents**: the `season-orchestrator` and its specialists, plus `game-dev` and `test-engineer` |
| `.github/skills/*/SKILL.md` | **Skills**: step-by-step know-how loaded on demand |
| `.vscode/mcp.json` | **MCP servers**: GitHub (issues, PRs) and Playwright (browser) |
| `.github/workflows/copilot-setup-steps.yml` | The cloud agent's environment |

## Step 4 — Start the MCP servers
Open `.vscode/mcp.json` and click **Start** above `github` (sign in when prompted) and above `playwright`. In Chat, switch to **Agent** mode and open the tools picker. You should see `github/*` and `playwright/*` tools.

Quick test (Agent mode):
```text
Using the GitHub MCP server, list the open issues in this repo with their labels.
```

## Verify
- [ ] You can explain the client → API → store flow in one sentence
- [ ] You found at least 3 risk or tech-debt items
- [ ] GitHub and Playwright MCP servers are running in VS Code

> **Productivity benefit:** onboarding onto a brownfield codebase drops from days to minutes, and the customisation files mean every agent follows team conventions from the first prompt.

**Next:** [Exercise 02 — New requirement → BRD/FRD/TSD](exercise-02-requirement-to-docs.md)
