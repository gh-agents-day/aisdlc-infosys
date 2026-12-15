# Functional Requirements Document (FRD) — Neon Drift

| Field | Value |
|---|---|
| Document version | 1.0 |
| Status | Approved — in production |
| Traces to | [BRD](BRD.md) v1.0 |

## 1. Gameplay
| ID | Requirement | Traces | Acceptance criteria |
|---|---|---|---|
| FR-1 | The ship moves left and right at the bottom of a 480×720 play field. | BR-1, BR-6 | Arrow keys, A/D, and pointer drag all steer the ship. The ship cannot leave the field. |
| FR-2 | Neon bars spawn at the top and scroll down. Speed rises over time up to a cap. | BR-1 | Spawn interval shrinks from 600 ms to 260 ms. Speed rises from 0.22 to 0.75 px/ms. |
| FR-3 | Touching a bar ends the run with a crash effect. | BR-1 | The hitbox is smaller than the sprite. Crash particles and screen shake play. |
| FR-4 | Orbs can be collected for points. | BR-1 | Each orb shows "+50" and a particle burst. |
| FR-5 | A **near miss** happens when the ship passes a bar with a horizontal gap under 22 px. | BR-1 | Shows "NEAR MISS!" and increments the combo. |
| FR-6 | The **combo** counter rises with each orb or near miss and resets after 2.5 s without one. | BR-2 | The HUD shows "xN COMBO" and pulses at 5 or more. |
| FR-7 | The HUD shows the live score, the combo and the distance. | BR-1 | It updates every frame. |

## 2. Scores and leaderboard
| ID | Requirement | Traces | Acceptance criteria |
|---|---|---|---|
| FR-10 | After a crash, the player enters a pilot name and submits the run stats. | BR-2 | The name must be 2–16 characters. It is remembered in local storage. |
| FR-11 | The server calculates the official score from the run stats, using the rules in TSD §5.2. | BR-4 | The client never sends a score. A run faster than 0.5 units/ms scores 0. |
| FR-12 | The response includes the official score and the pilot's rank. | BR-2 | Top 3 triggers a confetti burst. |
| FR-13 | The leaderboard shows the top 10 pilots, one row each with their best score, highest first. | BR-3 | Medals for ranks 1–3. The current pilot is highlighted. |
| FR-14 | Pilot search returns matching pilot names. | BR-5 | Matching ignores case and is a substring match. |

## 3. Operations
| ID | Requirement | Traces | Acceptance criteria |
|---|---|---|---|
| FR-20 | `GET /healthz` returns `{status:"ok"}`. | BR-7 | Used by deployment smoke tests. |
| FR-21 | The footer shows the version, environment and commit. | BR-7 | Sourced from `GET /api/version`. |

## 4. Change log
| Version | Date | Change | Author |
|---|---|---|---|
| 1.0 | 2025-03-14 | Initial release | BA team |
