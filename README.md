# 🚀 Neon Drift — AI-Driven SDLC Workshop with GitHub & GitHub Copilot

> Take a **real brownfield app** from a new business requirement to a **production deploy**, and through a **production incident**, with agents doing most of the work. You stay in control at every approval gate.

**Neon Drift** is a neon arcade dodger: steer a glowing ship through falling neon bars, grab orbs, and chain near-miss combos up a global leaderboard. It has been "in production" since v1.0, with requirement docs, tech debt and a few security problems, like most real apps.

Then marketing sends **CR-001 "Season 1: Power Up!"** (power-ups, daily challenges, achievements, themes), and you use the GitHub platform and GitHub Copilot to ship it.

```mermaid
flowchart LR
  CR[📄 New requirement<br/>CR-001] --> ORCH[🧠 Custom agents<br/>orchestration]
  ORCH --> DOCS[BRD / FRD / TSD<br/>updated]
  ORCH --> ISS[🎫 GitHub Issues<br/>epic + stories]
  ISS --> CA[☁️ Copilot coding agent<br/>features & refactors]
  ISS --> LA[💻 Local agent<br/>VS Code]
  CA --> PR[🔀 Pull request<br/>@copilot · AI review · policies]
  LA --> PR
  PR --> CI[⚙️ CI build<br/>tests · coverage gate · Code Quality]
  PR --> GHAS[🛡️ GHAS<br/>CodeQL + Autofix · secrets · deps]
  CI -- fails --> DOC1[🩺 CI Failure Doctor<br/>agentic workflow] --> ISS
  PR --> MAIN[main]
  MAIN --> AW[🤖 Agentic workflows<br/>tests · docs]
  MAIN --> CD[🚀 CD + Terraform<br/>staging → approval → prod]
  CD -- smoke test fails --> DOC2[🚑 Deploy Doctor<br/>rollback + incident] --> ISS
```

## What you will see (feature map)

| Area | What you do | Exercise |
|---|---|---|
| **Requirement docs** | Existing BRD/FRD/TSD; a new CR arrives | [00](workshop/exercise-00-prerequisites.md), [02](workshop/exercise-02-requirement-to-docs.md) |
| **Custom agents** | `season-orchestrator` delegates to the analyst, architect and planner agents, and updates BRD/FRD/TSD | [02](workshop/exercise-02-requirement-to-docs.md) |
| **GitHub Issues** | Epic, stories and sub-issues created through the GitHub MCP server | [03](workshop/exercise-03-backlog-issues.md) |
| **Assign to coding agent: new feature** | Power-ups story implemented by the cloud agent, with a UI screenshot in the PR | [04](workshop/exercise-04-coding-agent-feature.md) |
| **Local agent** | Theme switcher built with the `game-dev` agent in VS Code, then delegated to the cloud | [05](workshop/exercise-05-local-agent-feature.md) |
| **Assign to coding agent: refactoring** | `scoring.ts` refactor with characterisation tests | [06](workshop/exercise-06-coding-agent-refactor.md) |
| **PR** | `@copilot` iterations, Agent sessions, MCP, stacked PRs, Fix with Copilot, Copilot code review (AI approval), policies and approvals | [07](workshop/exercise-07-pr-collaboration.md) |
| **Build and code quality** | CI/PR build, coverage quality gate, GitHub Code Quality (maintainability, reliability), rulesets | [08](workshop/exercise-08-build-quality-gates.md) |
| **GHAS** | CodeQL and Copilot Autofix ("Generate fix"), secret protection and push protection, AI-detected secrets, dependency review, security policies | [09](workshop/exercise-09-ghas.md) |
| **Agentic workflows** | Unit-test generator and docs generator | [10](workshop/exercise-10-agentic-workflows.md) |
| **Automation: failure loop** | Build fails, **CI Failure Doctor** opens an issue, `agent-ready` label, the coding agent fixes it | [11](workshop/exercise-11-failure-to-fix-loop.md) |
| **Deploy and release (Terraform)** | Merge to main, CI, then CD, staging, approval, then production | [12](workshop/exercise-12-terraform-deploy.md) |
| **Deploy incident** | **Deploy Doctor** rolls back to the working version, opens an incident, the agent fixes it, and it is redeployed | [13](workshop/exercise-13-deploy-incident.md) |

## Agenda (about 4 h 40 min, plus breaks)

| # | Exercise | Time |
|---|---|---|
| 00 | [Prerequisites and setup](workshop/exercise-00-prerequisites.md) | 15 min |
| 01 | [Explore the brownfield app with Copilot](workshop/exercise-01-explore-brownfield.md) | 15 min |
| 02 | [New requirement to updated BRD/FRD/TSD (agent orchestration)](workshop/exercise-02-requirement-to-docs.md) | 20 min |
| 03 | [Requirements to GitHub Issues](workshop/exercise-03-backlog-issues.md) | 15 min |
| 04 | [Coding agent: new feature (Power-ups)](workshop/exercise-04-coding-agent-feature.md) | 25 min |
| 05 | [Local agent: Theme switcher](workshop/exercise-05-local-agent-feature.md) | 20 min |
| 06 | [Coding agent: refactoring](workshop/exercise-06-coding-agent-refactor.md) | 15 min |
| 07 | [PR collaboration, AI review and policies](workshop/exercise-07-pr-collaboration.md) | 25 min |
| 08 | [Build, quality gates and Code Quality](workshop/exercise-08-build-quality-gates.md) | 15 min |
| 09 | [GitHub Advanced Security](workshop/exercise-09-ghas.md) | 25 min |
| 10 | [Agentic workflows: tests and docs](workshop/exercise-10-agentic-workflows.md) | 20 min |
| 11 | [Failure-to-fix loop](workshop/exercise-11-failure-to-fix-loop.md) | 20 min |
| 12 | [Deploy with Terraform: CI then CD](workshop/exercise-12-terraform-deploy.md) | 25 min |
| 13 | [Deploy incident: rollback, fix, redeploy](workshop/exercise-13-deploy-incident.md) | 25 min |

> ⏱️ **Short on time?** Exercises 00–04, 07, 09 and 11 make a strong 2.5-hour session. Exercises 12–13 need an Azure subscription; a facilitator can run them as a live demo.

## Prerequisites

**Licences and features** (organisation or enterprise owner):
- GitHub Copilot **Business** or **Enterprise**, with the **Copilot coding agent** enabled (and optionally partner agents) and MCP servers allowed.
- **GitHub Advanced Security**: *Secret Protection* and *Code Security* (code scanning and Copilot Autofix, dependency review).
- **GitHub Code Quality** enabled for the repository.
- GitHub Actions enabled, plus a fine-grained **PAT** for auto-assigning issues to Copilot (see exercise 00).
- An **Azure subscription** for exercises 12–13 (S1 App Service is about USD 70 per month; destroy it after the workshop).

**Tools:** VS Code with GitHub Copilot Chat, GitHub Pull Requests extension, Git, Node.js 20+, GitHub CLI (`gh`) with the `gh aw` extension, Terraform 1.6+, Azure CLI. Or use **Codespaces**: the dev container installs everything.

## Repository map

```
├── client/                 # 🎮 Vite + TypeScript canvas game
├── src/server/             # ⚙️ Express 5 API (scores, leaderboard, players)
├── tests/                  # 🧪 Vitest + supertest
├── docs/requirements/      # 📄 BRD, FRD, TSD (+ incoming/CR-001-season-1.md)
├── infra/                  # 🏗️ Terraform for Azure App Service (+ staging slot)
├── .github/
│   ├── agents/             # 🧠 custom agents (orchestrator, analyst, architect, planner, game-dev, test-engineer)
│   ├── instructions/       # path-scoped Copilot instructions
│   ├── skills/             # agent skills (canvas-game-feature, api-unit-tests)
│   ├── prompts/            # reusable prompt files
│   ├── workflows/          # CI, CodeQL, CD, Infra, Rollback + agentic workflows (*.md → *.lock.yml)
│   └── copilot-instructions.md
├── AGENTS.md               # rules for every coding agent
├── scripts/seed-workshop.sh
└── workshop/               # 📚 the exercises (+ patches/ for the failure scenarios)
```

## Quick start

```bash
npm ci
npm run dev        # game on http://localhost:5173, API on :3000
npm test           # unit + API tests
npm run coverage   # coverage with the quality gate
```

Then open **[Exercise 00](workshop/exercise-00-prerequisites.md)**.

## Facilitator notes
- Each attendee works in their **own copy** of the repo (template or fork), so agents, issues and environments do not collide.
- `workshop/patches/` holds the deterministic "break it" changes used in exercises 11 and 13.
- Agentic workflows are authored as `.md` and compiled with `gh aw compile`. Commit the `.lock.yml` files too.
- AI output varies from run to run. The *Verify* checklists check outcomes, not exact text.
