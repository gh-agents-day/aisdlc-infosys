# Copilot instructions — Neon Drift

You are working on **Neon Drift**, a neon arcade dodger. It is TypeScript end to end: an Express 5 API in `src/server` and a Vite canvas client in `client/`. Read `AGENTS.md` for commands and rules.

## Conventions
- TypeScript strict mode, ES modules. Server-side relative imports end in `.js` (NodeNext).
- Small, pure, testable functions. Game logic lives in `client/src/game/engine.ts`, which has no DOM access.
- Visual constants (colors, glow) come from `client/src/game/theme.ts`. Do not hard-code hex colors in the renderer.
- API errors are JSON `{ error: string }` with a correct 4xx status.
- Tests use Vitest + supertest and live in `tests/` (mirroring `src/` and `client/src`). Use `new JsonStore()` with no path to get an in-memory store.

## Requirements traceability
Requirements are in `docs/requirements/{BRD,FRD,TSD}.md`, with IDs like `BR-3`, `FR-11` and `TSD §5.2`. Reference these IDs in PR descriptions and in test names where useful.

## Pull requests
- Title format: `feat(scope): …`, `fix(scope): …`, `refactor(scope): …`, `docs: …`, `test: …`.
- The PR body lists the FR IDs it implements, how it was tested, and a screenshot for UI changes.
