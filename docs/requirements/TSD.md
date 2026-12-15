# Technical Specification Document (TSD) — Neon Drift

| Field | Value |
|---|---|
| Document version | 1.0 |
| Status | Approved — in production |
| Traces to | [FRD](FRD.md) v1.0 |

## 1. Architecture
```mermaid
flowchart LR
  B[Browser<br/>Vite + TS canvas client] -- REST/JSON --> A[Express API<br/>Node 20]
  A --> S[(JsonStore<br/>data/neon-drift.json)]
  A --> R[/replays/*.json/]
  subgraph Azure App Service
    A
  end
```
- **Client** (`client/`): vanilla TypeScript and HTML canvas, bundled with Vite to `dist/public`.
- **Server** (`src/server/`): Express 5. It serves the API and the built client.
- **Infra** (`infra/`): Terraform. App Service plan (Linux B1), Web App with a `staging` slot, and Application Insights.

## 2. Module map
| Module | Responsibility |
|---|---|
| `client/src/game/engine.ts` | Pure simulation: spawning, movement, collisions, combo (FR-1..6) |
| `client/src/game/physics.ts` | Geometry helpers |
| `client/src/game/renderer.ts` | Canvas drawing: synthwave sky, grid, glow, ship |
| `client/src/game/particles.ts` | Particle bursts, trail, floating text |
| `client/src/game/theme.ts` | Palette (single `NEON` theme in v1.0) |
| `client/src/ui/*` | HUD and leaderboard DOM rendering |
| `src/server/routes/*` | REST endpoints |
| `src/server/scoring.ts` | Official score calculation (FR-11) |
| `src/server/store/*` | `Store` interface and the JSON-file implementation |

## 3. API
| Method | Path | Body / query | Response |
|---|---|---|---|
| GET | `/healthz` | – | `{status, uptimeSeconds}` |
| GET | `/api/version` | – | `{version, commit, environment}` |
| GET | `/api/leaderboard` | `limit` (≤100) | `LeaderboardRow[]` |
| POST | `/api/scores` | `{playerName, distance, orbs, nearMisses, maxCombo, durationMs}` | `201 {entry, rank, personalBest}` |
| GET | `/api/players` | – | `Player[]` |
| GET | `/api/players/:id` | – | `Player + {gamesPlayed, bestScore}` |
| POST | `/api/players` | `{name, prefs?}` | `201 Player` / `409` if the name is taken |
| GET | `/api/players/search` | `name` | HTML fragment |
| GET | `/api/replays/:file` | – | Ghost replay JSON |

## 4. Persistence
`JsonStore` keeps everything in memory and rewrites `DATA_FILE` on every change. This is acceptable at v1.0 scale (single instance). Moving to Cosmos DB or PostgreSQL is a known follow-up.

## 5. Rules
### 5.1 Simulation tuning (`TUNING` in engine.ts)
Ship speed 0.55 px/ms. World speed rises from 0.22 to 0.75 px/ms (+0.0000075/ms²). One distance unit is 8 px.

### 5.2 Official scoring (`calculateScore`)
1. Distance: 2 points per unit, plus 1 extra point per unit beyond 1,000, plus 1 more beyond 3,000.
2. Orbs: 50 points each. 60 each if 10 or more orbs, 75 each if 25 or more.
3. Near misses: 25 points each.
4. Combo multiplier on the subtotal: max combo 2–5 gives ×1.1, 6–10 gives ×1.25, over 10 gives ×1.5.
5. Anti-cheat: if distance ÷ durationMs > 0.5, or the duration is 0 with a distance above 0, the score is 0.
6. Optional `hard` mode gives ×1.3. The result is clamped to 0–999,999.

## 6. Configuration
| Env var | Default | Purpose |
|---|---|---|
| `PORT` | 3000 | HTTP port |
| `APP_VERSION` | package.json version | Shown in the footer |
| `GIT_SHA` | `local` | Commit shown in the footer |
| `APP_ENV` | `development` | Environment label |
| `DATA_FILE` | `./data/neon-drift.json` | Store location |
| `REPLAY_DIR` | `./replays` | Ghost replays |

## 7. Quality and delivery
- Vitest unit and API tests. The coverage gate is enforced in CI (`vitest.config.ts`).
- CodeQL, dependency review and secret scanning on every PR.
- CI → CD: deploy to the staging slot, smoke test, approval, then swap to production. Rollback is a slot swap back.

## 8. Known technical debt
- `scoring.ts` is hard to read (nested conditionals, magic numbers).
- Low test coverage on the client engine and on player routes.
- No API reference docs.

## 9. Change log
| Version | Date | Change | Author |
|---|---|---|---|
| 1.0 | 2025-03-14 | Initial release | Engineering |
