# Workshop patches

Deterministic "break it" changes for the failure scenarios. Apply them with `git apply <file>` on a new branch.

| Patch | Exercise | What it does |
|---|---|---|
| `double-xp-failing-test.patch` | 11 | Hard-codes a 1.5× "Double XP" boost into `calculateScore`, which fails a unit test in CI. Applies to the v1.0 (pre-refactor) scoring code. After the refactor, make the change by hand. |
| `season-config-staging.patch` | 13 | Terraform: adds `NEON_SEASON_ID` to the **staging slot only**, as a sticky slot setting (config drift). |
| `breaking-release-v1.1.patch` | 13 | Adds `currentSeason()`, which requires `NEON_SEASON_ID` when `NODE_ENV=production`. It is used by `/api/leaderboard`. CI passes, staging passes, production breaks after the swap. |
