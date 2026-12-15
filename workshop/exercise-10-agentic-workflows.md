# Exercise 10 — Agentic workflows: unit tests & docs on autopilot

> **Duration:** 20 min · **GitHub / Copilot features:** GitHub Agentic Workflows (`gh aw`), Markdown workflows compiled to Actions, safe outputs, sandboxed agents with a network firewall · **Goal:** automate recurring engineering chores with agents that run inside GitHub Actions.

## Background
An **agentic workflow** is a GitHub Actions workflow whose steps are written in **natural language**:
- `.github/workflows/<name>.md` is what you write (frontmatter plus instructions).
- `gh aw compile` produces `<name>.lock.yml`, a hardened Actions workflow. Commit both.
- The agent runs **read-only** in a sandbox with a network firewall. Anything it wants to *change* (a PR, an issue, a comment, dispatching a workflow) goes through declared **safe outputs**, which are executed by separate, permission-scoped jobs.

| Workflow | Trigger | Safe output |
|---|---|---|
| `unit-test-generator.md` | weekly, or manual | `create-pull-request` (tests only) |
| `docs-generator.md` | push to `main` touching routes | `create-pull-request` (`docs/api.md`) |
| `ci-failure-doctor.md` | CI failed | `create-issue` (`agent-ready`), used in exercise 11 |
| `deploy-doctor.md` | CD failed | `dispatch-workflow: rollback` and `create-issue`, used in exercise 13 |

## Step 1 — Read one
Open `.github/workflows/unit-test-generator.md`. Note:
- `engine: copilot`
- `tools.bash`: an allow-list of commands (`npm test`, `npm run coverage`, …)
- `network.allowed: [defaults, node]`, so the npm registry is reachable and nothing else is
- `safe-outputs.create-pull-request` with a title prefix and labels

Then open the compiled `unit-test-generator.lock.yml` and scroll through it. That's a lot of generated YAML you didn't have to write.

## Step 2 — Run the unit-test generator
```bash
gh aw run unit-test-generator
gh aw status                      # watch it
```
(Or **Actions → Unit Test Generator → Run workflow**.) In a few minutes a PR titled **`[test-bot] …`** appears with new tests and a before/after coverage table. Review it and merge it.

## Step 3 — Run the docs generator
It runs automatically when route code changes on `main` (for example, after the XSS fix from exercise 09 merged). Run it on demand too:
```bash
gh aw run docs-generator
```
Result: a `[docs-bot]` PR that creates or updates `docs/api.md` (endpoints, examples, `curl` commands) and fixes any drift in the TSD API table.

## Step 4 — Inspect what the agent did
```bash
gh aw logs unit-test-generator     # download and summarise runs (tokens, tools, duration)
gh aw audit <run-id>               # detailed audit of one run
```

## Step 5 (challenge) — Write your own
```bash
gh aw new weekly-leaderboard-report
```
Make it run weekly and create an **issue** summarising the top 10 pilots, new pilots this week and the highest combo. Hint: give it `bash: ["curl *"]` against your deployed `/api/leaderboard`, plus a `network.allowed` entry for your app's domain. Then `gh aw compile` and push.

## Verify
- [ ] A `[test-bot]` PR raised coverage without touching production code
- [ ] A `[docs-bot]` PR created `docs/api.md`
- [ ] You can explain why the agent itself can't push to `main` (sandbox and safe outputs)

> **Productivity benefit:** recurring chores like tests, docs, triage and reports run continuously in the background, with the same review gates as any other PR.

**Next:** [Exercise 11 — Failure-to-fix loop](exercise-11-failure-to-fix-loop.md)
