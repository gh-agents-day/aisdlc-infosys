---
description: Finds the least-covered Neon Drift modules and opens a PR with focused Vitest tests.
on:
  workflow_dispatch:
  schedule: weekly
permissions:
  contents: read
  issues: read
  pull-requests: read
engine: copilot
network:
  allowed:
    - defaults
    - node
tools:
  edit:
  bash: ["npm ci", "npm test", "npm run coverage", "npx vitest *", "cat *", "ls *"]
  github:
    toolsets: [default]
safe-outputs:
  create-pull-request:
    title-prefix: "[test-bot] "
    labels: [tests, automation]
    draft: false
timeout-minutes: 20
---
# Unit Test Generator 🧪

You are the test engineer for **Neon Drift**, a TypeScript canvas game with an Express API.
Read `AGENTS.md` and `.github/skills/api-unit-tests/SKILL.md` first.

## Task
1. Run `npm ci`, then `npm run coverage`. Read the coverage table.
2. Pick the **3 files with the lowest line coverage** from `src/server/**` and `client/src/game/engine.ts` / `physics.ts` / `rng.ts` / `client/src/ui/*`.
3. For each file, add focused, deterministic Vitest tests under `tests/` that mirror the source path. Follow the conventions:
   - API tests use `supertest` with `createApp(new JsonStore())`.
   - Engine tests use `createRng(42)`.
   - Use FR IDs from `docs/requirements/FRD.md` in test names where they apply.
4. **Do not change any production code.** If you find a bug, add an `it.skip` test that describes it and mention it in the PR body.
5. Run `npm run coverage` again and confirm that all tests pass.
6. Open a pull request. The body must include a before/after coverage table and the list of new test files.

If coverage is already above 90% for every file, do nothing.
