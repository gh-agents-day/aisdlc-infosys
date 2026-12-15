# AGENTS.md — Neon Drift

Guidance for AI coding agents (GitHub Copilot cloud agent, local agent mode, and others) working in this repo.

## Project
Neon Drift is a browser arcade dodger. It has an Express 5 API (`src/server`), a Vite + TypeScript canvas client (`client/`), and Terraform for Azure App Service (`infra/`). Requirements live in `docs/requirements` (BRD → FRD → TSD). Every change should trace to an FR-x.

## Commands
| Task | Command |
|---|---|
| Install | `npm ci` |
| Dev (API :3000 + web :5173) | `npm run dev` |
| Lint / typecheck | `npm run lint` / `npm run typecheck` |
| Tests | `npm test` |
| Coverage gate | `npm run coverage` (fails below the thresholds in `vitest.config.ts`) |
| Production build | `npm run build && npm start` |
| Terraform | `terraform -chdir=infra fmt -check && terraform -chdir=infra validate` |

## Rules
- Keep `client/src/game/engine.ts` pure (no DOM, no canvas). Rendering goes in `renderer.ts`, and DOM work goes in `client/src/ui/`.
- Server routes receive the `Store` interface. Never import `JsonStore` in a route.
- The **server** calculates official scores. Never trust a score sent by the client.
- Never build HTML from user input with string concatenation or `innerHTML`. Use `textContent` or escape it.
- Add or update Vitest tests for every behaviour change. Do not lower the coverage thresholds.
- Before opening a PR, `npm run lint && npm run typecheck && npm test` must pass.
- Update the BRD, FRD and TSD (with version bump and change-log row) when behaviour changes.
- UI changes: attach a screenshot to the PR (use the Playwright MCP server when available).
