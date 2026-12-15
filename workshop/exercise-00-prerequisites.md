# Exercise 00 — Prerequisites & setup

> **Duration:** 15 min · **GitHub / Copilot features:** Templates, Codespaces, repository security settings, Copilot coding agent settings, Actions secrets · **Goal:** a working copy of Neon Drift with every feature switched on.

## Background
You've joined the **Arcade Studio** team. Neon Drift v1.0 has been live for a while and players like it, but retention is flat. Over the next few hours you'll ship *Season 1* with agents doing most of the work. First, get your own copy running.

## Step 1 — Create your copy
1. On the workshop repository page, click **Use this template → Create a new repository**.
2. Choose the **organization** that has Copilot Business/Enterprise and GHAS. Make it **private** and include all branches.

> 💡 Every attendee needs their own repo, so agents, issues and environments don't collide.

## Step 2 — Open it and play
**Option A — Codespaces (recommended):** **Code → Codespaces → Create codespace on main**. The dev container installs Node 20, Terraform, Azure CLI, `gh` and `gh aw`.

**Option B — Local:**
```bash
git clone https://github.com/<you>/<repo>.git && cd <repo>
npm ci
npm run dev        # game on http://localhost:5173, API on :3000
npm test           # unit + API tests
npm run coverage   # coverage with the quality gate
gh extension install github/gh-aw
```
Then:
```bash
npm run dev
```
Open http://localhost:5173 and **play a run**. Steer with ←/→ (or drag), grab orbs, skim past bars for **NEAR MISS** combos, crash, enter a pilot name and **submit**. Your row appears on the leaderboard, and the footer shows `v1.0.0 · development · local`.

## Step 3 — Switch on the platform features
In **Settings** for your new repo:

| Where | Enable |
|---|---|
| **Advanced Security** | Dependency graph, Dependabot alerts, Dependabot security updates, **Secret Protection** with **Push protection**, **Code scanning → Copilot Autofix**. Don't enable CodeQL *default setup*; the repo ships an advanced `codeql.yml`. |
| **Code quality** (Advanced Security / Code quality page) | Enable **GitHub Code Quality** |
| **Copilot → Cloud agent** (coding agent) | Make sure the agent is enabled for this repo. |
| **Actions → General** | Allow all actions. Under *Workflow permissions*, enable **Allow GitHub Actions to create and approve pull requests**. |

## Step 4 — Secrets for automation
| Secret | Used by | How |
|---|---|---|
| `COPILOT_ASSIGN_TOKEN` | `auto-assign-copilot.yml`: hands `agent-ready` issues to Copilot | Fine-grained PAT for this repo from developer settings **Resource owner**: the organization that owns your workshop repo, **Repository access**: Only select repositories, then choose your workshop repo. **Repository permissions**:**Metadata: read**, and **Actions, Contents, Issues, Pull requests: read & write**.   |
| `COPILOT_GITHUB_TOKEN` | Agentic workflows (`engine: copilot`) | **Resource owner**: your personal user account, not the org. **Account permissions**: Copilot Requests: Read-only. No repository permissions are needed. |

Generate each fine-grained token with these pre-filled links:

- **`COPILOT_ASSIGN_TOKEN`:** replace `YOUR-ORG` with the organization that owns your workshop repo, then open the URL in your browser:
  ```text
  https://github.com/settings/personal-access-tokens/new?name=COPILOT_ASSIGN_TOKEN&description=Auto-assign+agent-ready+issues+to+Copilot&target_name=YOUR-ORG&expires_in=30&actions=write&contents=write&issues=write&pull_requests=write
  ```
  The resource owner and permissions come pre-filled. Don't change the resource owner on the form, because that resets the permissions. Under **Repository access**, choose **Only select repositories** and pick your repo. The link can't pre-select the repository.
- **`COPILOT_GITHUB_TOKEN`:** [create token](https://github.com/settings/personal-access-tokens/new?name=COPILOT_GITHUB_TOKEN&user_copilot_requests=read). Leave **Resource owner** as your personal account.


```bash
gh secret set COPILOT_ASSIGN_TOKEN        # paste the PAT when prompted
gh aw secrets set COPILOT_GITHUB_TOKEN --value "<PAT>"
gh secret list
gh aw doctor                              # diagnoses anything missing
```

## Step 5 — Seed labels & starter issues
```bash
gh auth login        # if needed
./scripts/seed-workshop.sh # Use Git Bash
```
This creates the labels the agents use (`agent-ready`, `season-1`, `ci-failure`, `incident`, …) and two brownfield issues: the **scoring refactor** and a **pilot card** story.

## Verify
- [ ] The game runs locally or in Codespaces and you submitted a score
- [ ] Advanced Security, Code Quality and the coding agent are enabled
- [ ] `gh aw doctor` reports no blocking errors
- [ ] Issues show the seeded labels and 2 starter issues

> **Productivity benefit:** a dev container and a seed script mean anybody can stand up a fully configured, agent-ready repo in minutes, with no "works on my machine".

**Next:** [Exercise 01 — Explore the brownfield app](exercise-01-explore-brownfield.md)
