import { circleRectOverlap, clamp, horizontalGap, rectsOverlap, type Rect } from './physics';
import type { Rng } from './rng';

export interface Ship extends Rect {
  tilt: number;
}

export interface Obstacle extends Rect {
  color: string;
  passed: boolean;
}

export interface Orb {
  x: number;
  y: number;
  r: number;
  taken: boolean;
  phase: number;
}

export type GameEvent =
  | { type: 'orb'; x: number; y: number }
  | { type: 'nearMiss'; x: number; y: number }
  | { type: 'crash'; x: number; y: number };

export interface InputState {
  left: boolean;
  right: boolean;
  pointerX: number | null;
}

export interface GameState {
  width: number;
  height: number;
  ship: Ship;
  obstacles: Obstacle[];
  orbs: Orb[];
  speed: number;
  distance: number;
  orbsCollected: number;
  nearMisses: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  elapsedMs: number;
  spawnTimer: number;
  orbTimer: number;
  over: boolean;
  events: GameEvent[];
  rng: Rng;
  palette: string[];
}

export const TUNING = {
  shipSpeed: 0.55, // px per ms
  baseSpeed: 0.22, // px per ms
  maxSpeed: 0.75,
  accel: 0.0000075, // px per ms per ms
  firstSpawnMs: 600,
  minSpawnMs: 260,
  orbEveryMs: 1100,
  nearMissPx: 22,
  comboWindowMs: 2500,
  pxPerDistanceUnit: 8,
};

export function createGame(width: number, height: number, rng: Rng, palette: string[]): GameState {
  return {
    width,
    height,
    ship: { x: width / 2 - 16, y: height - 110, w: 32, h: 40, tilt: 0 },
    obstacles: [],
    orbs: [],
    speed: TUNING.baseSpeed,
    distance: 0,
    orbsCollected: 0,
    nearMisses: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    elapsedMs: 0,
    spawnTimer: TUNING.firstSpawnMs,
    orbTimer: TUNING.orbEveryMs,
    over: false,
    events: [],
    rng,
    palette,
  };
}

function bumpCombo(state: GameState): void {
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.comboTimer = TUNING.comboWindowMs;
}

function spawnObstacle(state: GameState): void {
  const w = 50 + state.rng() * 130;
  const x = state.rng() * (state.width - w);
  const color = state.palette[Math.floor(state.rng() * state.palette.length)];
  state.obstacles.push({ x, y: -24, w, h: 18, color, passed: false });
}

function spawnOrb(state: GameState): void {
  state.orbs.push({ x: 20 + state.rng() * (state.width - 40), y: -20, r: 9, taken: false, phase: state.rng() * Math.PI * 2 });
}

/** Advance the simulation by dt milliseconds. Mutates and returns state. */
export function update(state: GameState, input: InputState, rawDt: number): GameState {
  if (state.over) return state;
  const dt = Math.min(rawDt, 50);
  state.elapsedMs += dt;
  state.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + state.elapsedMs * TUNING.accel);
  state.distance += (state.speed * dt) / TUNING.pxPerDistanceUnit;

  // --- ship movement
  const ship = state.ship;
  let dir = 0;
  if (input.pointerX !== null) {
    const center = ship.x + ship.w / 2;
    if (Math.abs(input.pointerX - center) > 4) dir = input.pointerX > center ? 1 : -1;
  } else {
    dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  }
  ship.x = clamp(ship.x + dir * TUNING.shipSpeed * dt, 0, state.width - ship.w);
  ship.tilt += (dir * 0.35 - ship.tilt) * 0.2;

  // --- spawning
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnObstacle(state);
    state.spawnTimer = Math.max(TUNING.minSpawnMs, TUNING.firstSpawnMs - state.elapsedMs * 0.004);
  }
  state.orbTimer -= dt;
  if (state.orbTimer <= 0) {
    spawnOrb(state);
    state.orbTimer = TUNING.orbEveryMs;
  }

  // --- move world
  const dy = state.speed * dt;
  for (const o of state.obstacles) o.y += dy;
  for (const orb of state.orbs) {
    orb.y += dy;
    orb.phase += dt * 0.006;
  }

  // --- collisions (hitbox slightly smaller than the sprite: feels fair)
  const hitbox: Rect = { x: ship.x + 6, y: ship.y + 8, w: ship.w - 12, h: ship.h - 12 };
  for (const o of state.obstacles) {
    if (rectsOverlap(hitbox, o)) {
      state.over = true;
      state.events.push({ type: 'crash', x: ship.x + ship.w / 2, y: ship.y + ship.h / 2 });
      return state;
    }
    if (!o.passed && o.y > ship.y + ship.h) {
      o.passed = true;
      if (horizontalGap(hitbox, o) < TUNING.nearMissPx) {
        state.nearMisses += 1;
        bumpCombo(state);
        state.events.push({ type: 'nearMiss', x: ship.x + ship.w / 2, y: ship.y });
      }
    }
  }
  for (const orb of state.orbs) {
    if (!orb.taken && circleRectOverlap(orb, hitbox)) {
      orb.taken = true;
      state.orbsCollected += 1;
      bumpCombo(state);
      state.events.push({ type: 'orb', x: orb.x, y: orb.y });
    }
  }

  // --- combo decay
  if (state.combo > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  // --- cleanup
  state.obstacles = state.obstacles.filter((o) => o.y < state.height + 40);
  state.orbs = state.orbs.filter((o) => !o.taken && o.y < state.height + 40);
  return state;
}

/** Score shown live in the HUD. The official score is calculated by the server. */
export function liveScore(state: GameState): number {
  const base = state.distance * 2 + state.orbsCollected * 50 + state.nearMisses * 25;
  return Math.floor(base * (1 + Math.min(state.combo, 20) * 0.05));
}

export function runStats(state: GameState) {
  return {
    distance: Math.floor(state.distance),
    orbs: state.orbsCollected,
    nearMisses: state.nearMisses,
    maxCombo: state.maxCombo,
    durationMs: Math.floor(state.elapsedMs),
  };
}
