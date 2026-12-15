---
description: When a production deployment fails its smoke test, rolls back to the last working version and opens an agent-ready incident issue with the diagnosis.
on:
  workflow_run:
    workflows: ["CD"]
    types: [completed]
    branches: [main]
if: ${{ github.event.workflow_run.conclusion == 'failure' }}
permissions:
  actions: read
  contents: read
  issues: read
  pull-requests: read
engine: copilot
tools:
  github:
    toolsets: [default, actions]
safe-outputs:
  dispatch-workflow:
    workflows: [rollback]
    max: 1
  create-issue:
    title-prefix: "[Incident] "
    labels: [incident, deploy-failure, agent-ready]
    max: 1
timeout-minutes: 15
---
# Deploy Doctor 🚑

The **CD** workflow failed: run `${{ github.event.workflow_run.id }}`, commit `${{ github.event.workflow_run.head_sha }}`.

## 1. Decide whether production is affected
Download the logs of the failed run and find which job failed:
- `Deploy to staging slot` failed: production is untouched. **Do not roll back.** Go to step 3.
- `Swap staging → production` failed **after** the swap step (the post-swap smoke test failed): production is serving a broken build. Go to step 2.

## 2. Restore the working version
Dispatch the `rollback` workflow with input `reason` set to a one-line explanation that includes the bad commit SHA. The rollback swaps the slots back, so production serves the previous build again.

## 3. Diagnose
Find the root cause from the logs and the commit diff (`${{ github.event.workflow_run.head_sha }}` against its parent). Pay special attention to:
- new or changed **environment variables / app settings** in `src/server/**` that are not set in **both** the production site and the `staging` slot in `infra/main.tf` (look for `sticky_settings` and slot-only settings)
- startup errors (the app crashing on boot gives HTTP 5xx or 503 from `/healthz`)
- a version mismatch in `/api/version`

## 4. Report
Create **one** incident issue with:
- **Impact**: what users saw and for how long (from the run timings), and whether a rollback was triggered.
- **Timeline**: deploy, smoke test failure, rollback.
- **Root cause**: evidence with log excerpts, and the file and line in code and/or Terraform.
- **Fix plan for the Copilot coding agent**: exact changes, for example "declare `X` in `azurerm_linux_web_app.app.app_settings` and give it a safe default in `config.ts`", plus a regression test.
- **Acceptance criteria**: `terraform validate` passes, tests are green, and the app starts without the variable (a safe default exists).

The `agent-ready` label hands the issue to the Copilot coding agent. Merging its fix triggers CI, then CD, which redeploys.
