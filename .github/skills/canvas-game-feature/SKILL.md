---
name: canvas-game-feature
description: How to add a gameplay or visual feature to the Neon Drift canvas game (engine state, events, rendering, HUD, theme, tests). Use when implementing power-ups, pickups, HUD widgets, themes, toasts or other in-game features.
---
# Adding a canvas game feature to Neon Drift

## 1. Model it in the engine (pure)
- Add the state to `GameState` in `client/src/game/engine.ts`. Initialise it in `createGame()`.
- Advance it in `update()` using `dt`, in milliseconds. Keep all tuning numbers in `TUNING`.
- For anything that should *look* or *sound* special, push a `GameEvent`, for example `{ type: 'powerup', kind: 'shield', x, y }`, and extend the `GameEvent` union.
- Spawn randomness must come from `state.rng`. Never use `Math.random()` in the engine, because daily challenges rely on seeded determinism.

## 2. Draw it
- `renderer.ts`: add a `drawXxx(state)` method and call it from `draw()`. Use theme colors, plus `shadowColor`/`shadowBlur` for the neon glow.
- `main.ts` `handleEvents()`: turn events into particles (`particles.burst`) and floating text (`particles.float`).

## 3. HUD / DOM
- Add markup in `client/index.html` inside `.hud` or `.side`. Style it in `styles.css` with CSS variables.
- Update it from `ui/hud.ts`. Use `textContent`, never `innerHTML`, for dynamic text.

## 4. Theme-aware
- New colors go into the `Theme` interface in `theme.ts`, with a value in **every** theme.

## 5. Test it
```ts
import { createGame, update } from '../../client/src/game/engine';
import { createRng } from '../../client/src/game/rng';
const state = createGame(480, 720, createRng(42), ['#fff']);
update(state, { left: false, right: false, pointerX: null }, 16);
```
- Cover spawning, the effect, its expiry, and the events it emits.

## 6. Show it
Run `npm run dev`. Take a screenshot of the feature in action (Playwright MCP: `browser_navigate` to http://localhost:5173, then `browser_take_screenshot`) and add it to the PR.
