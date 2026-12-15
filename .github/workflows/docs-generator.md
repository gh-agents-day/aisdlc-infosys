---
description: Keeps docs/api.md in sync with the Express routes whenever API code changes on main.
on:
  push:
    branches: [main]
    paths:
      - "src/server/routes/**"
      - "src/server/app.ts"
  workflow_dispatch:
permissions:
  contents: read
  issues: read
  pull-requests: read
engine: copilot
tools:
  edit:
  github:
    toolsets: [default]
safe-outputs:
  create-pull-request:
    title-prefix: "[docs-bot] "
    labels: [documentation, automation]
timeout-minutes: 15
---
# API Docs Generator 📚

You maintain the API reference for **Neon Drift**.

## Task
1. Read `src/server/app.ts` and every file in `src/server/routes/` to find all endpoints.
2. Read `src/server/store/types.ts` for the request and response shapes.
3. Create or update `docs/api.md` with:
   - an overview table (method, path, purpose, FR ID from `docs/requirements/FRD.md`)
   - one section per endpoint: description, parameters/body (with types), responses (status codes + example JSON), and a `curl` example
   - a "Changelog" line at the bottom noting the date and the latest commit SHA on main
4. Also make sure the **API** table in `docs/requirements/TSD.md` §3 matches the code. Fix any rows that drifted.
5. If nothing changed compared with the current docs, do not open a PR. Otherwise open a pull request summarising what changed.

Write clear, concise docs for game developers. Do not invent endpoints that are not in the code.
