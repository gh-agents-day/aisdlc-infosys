# Exercise 12 — Deploy & release with Terraform: merge → CI → CD

> **Duration:** 25 min · **GitHub / Copilot features:** OIDC to Azure (no secrets), Terraform plan on PR, environments with required reviewers, CI → CD chaining, blue/green slots, deployment history · **Goal:** a gated, repeatable path from `main` to production.

## Background
```mermaid
flowchart LR
  M[merge to main] --> CI[CI: build + test + package]
  CI -- workflow_run success --> S[CD: deploy to staging slot]
  S --> T[smoke test staging]
  T --> A{{production approval}}
  A --> W[swap staging ⇄ production]
  W --> P[post-swap smoke test]
  I[infra/** change] --> PL[Terraform plan → PR comment] --> IA{{infra approval}} --> AP[terraform apply]
```
- **Infra** (`infra/`): App Service (Linux, S1), a `staging` slot, and App Insights.
- **No cloud secrets** are stored in GitHub. Workflows log in to Azure with **OIDC** federated credentials, scoped to environments.
- `APP_ENV` is a **sticky slot setting**, so the footer always shows the right environment.

## Step 1 — Bootstrap Azure ↔ GitHub (once)
```bash
az login
./infra/bootstrap/setup-oidc.sh <owner>/<repo> neon-drift-<your-handle> eastus
```
This creates the Terraform state storage, an Entra app with **federated credentials** (`environment:staging|production|infra|rollback`, `main`, `pull_request`), the GitHub environments, and the repo **variables** (`AZURE_CLIENT_ID`, `APP_NAME`, …).

Then in **Settings → Environments**:
- `production`: add yourself (or your neighbour) as a **required reviewer**
- `infra`: add a **required reviewer**

## Step 2 — Provision with Terraform
**Actions → Infra → Run workflow** on `main`:
1. **Terraform plan**: read the plan in the job log.
2. **Terraform apply** pauses for **infra** approval. Click **Review deployments → Approve**.
3. After a few minutes, the resource group, plan, web app and staging slot exist.

## Step 3 — Infra changes go through PRs too
Ask Copilot (cloud agent or `@copilot` on an issue):
```text
Add a cost-center = "arcade" tag to all Terraform resources via local.tags. Run terraform fmt.
```
On its PR, the **Infra** workflow posts the **Terraform plan as a PR comment**, so reviewers see exactly what will change. Merge it, then approve `infra` again.

## Step 4 — First release: merge → CI → CD
Merge any PR to `main`, or re-run **CI** on `main`. Then:
1. **CI** builds and uploads the `neon-drift-app` artifact.
2. **CD** starts automatically (`workflow_run`). It deploys to **staging**, stamps `GIT_SHA`, and smoke-tests `/healthz`, `/api/version` and `/api/leaderboard`.
3. CD **pauses for production approval**. Open the staging URL (`https://<app>-staging.azurewebsites.net`), play a run, and check that the footer says `staging`.
4. **Approve.** CD swaps the slots and smoke-tests production.

Open `https://<app>.azurewebsites.net`. The footer shows **`v1.x · production · <sha>`**. 🎉

## Step 5 — Look at the release trail
- **Code → Deployments** (environments): a history of what's deployed where, and who approved it
- The CD run summary links the commit, both environments and the approver

## Verify
- [ ] Terraform applied through an approved `infra` environment, and plans appear on PRs
- [ ] A merge to `main` deployed to staging automatically
- [ ] Production was updated only after an approval, through a slot swap
- [ ] The footer shows the production version and commit

> **Productivity benefit:** every release is consistent, approved and auditable, with no secrets stored in the repo, and infrastructure changes are reviewed like code.

**Next:** [Exercise 13 — Deploy incident](exercise-13-deploy-incident.md)
