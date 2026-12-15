# Business Requirements Document (BRD) — Neon Drift

| Field | Value |
|---|---|
| Product | Neon Drift (browser arcade game) |
| Document version | 1.0 |
| Status | Approved — in production |
| Owner | Product — Arcade Studio |
| Related | [FRD](FRD.md) · [TSD](TSD.md) |

## 1. Purpose
Neon Drift is a free-to-play browser arcade game. It drives brand engagement for Arcade Studio's portfolio. Players start a run in one click, with no install and no sign-up, compete on a public leaderboard, and come back to beat their best.

## 2. Business objectives
| ID | Objective | KPI |
|---|---|---|
| BO-1 | Instant fun: a player starts playing within 5 seconds of page load | Time-to-first-run ≤ 5 s (p75) |
| BO-2 | Competition drives replay | ≥ 3 runs per session (average) |
| BO-3 | Fair play keeps the leaderboard credible | < 1% of submitted scores flagged as cheated |
| BO-4 | Low running cost | Hosting ≤ USD 50 per month at 10k DAU |

## 3. Scope (v1.0)
**In scope:** a single-player endless dodger, a pilot name with no account, a global top-10 leaderboard, a pilot search, and responsive desktop and mobile controls.
**Out of scope:** accounts and passwords, payments, multiplayer, social login.

## 4. Business requirements
| ID | Requirement | Priority |
|---|---|---|
| BR-1 | Players can play an endless arcade run without registering. | Must |
| BR-2 | Players can submit a run under a pilot name (2–16 characters). | Must |
| BR-3 | The game shows a public leaderboard of the top pilots, with one entry per pilot. | Must |
| BR-4 | Official scores are calculated by the server, not trusted from the browser. | Must |
| BR-5 | Players can look up other pilots by name. | Should |
| BR-6 | The game works with a keyboard and with touch. | Must |
| BR-7 | The live version is visible, so support can confirm what is deployed. | Should |

## 5. Stakeholders
| Role | Interest |
|---|---|
| Product owner | Engagement KPIs, roadmap |
| Players | Fun, fairness |
| Live-ops / SRE | Uptime, quick rollback |
| Security | No player data leaks, OWASP Top 10 |

## 6. Assumptions and constraints
- The game is hosted on Azure App Service (Linux, Node 20) and provisioned with Terraform.
- No personal data is collected beyond a self-chosen pilot name.

## 7. Change log
| Version | Date | Change | Author |
|---|---|---|---|
| 1.0 | 2025-03-14 | Initial release | Product |
