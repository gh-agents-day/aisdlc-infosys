---
name: new-power-up
description: Scaffold a new power-up end to end (engine, rendering, HUD, tests).
agent: game-dev
argument-hint: "power-up name and effect, e.g. 'ghost: pass through bars for 3s'"
---
Implement a new power-up for Neon Drift: **${input:powerup:name and effect}**.

Follow the `canvas-game-feature` skill:
- engine state, spawn (seeded rng), pickup, timed effect, expiry, events
- glowing icon on canvas + HUD badge with countdown
- unit tests with `createRng(42)`
- update FRD and TSD for the new behaviour

Finish by running lint, typecheck and tests.
