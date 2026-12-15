import { describe, expect, it } from 'vitest';
import { createGame, update } from '../../client/src/game/engine';
import { createRng } from '../../client/src/game/rng';

const idle = { left: false, right: false, pointerX: null };

describe('game engine', () => {
  it('starts a new game with the ship near the bottom', () => {
    const state = createGame(480, 720, createRng(1), ['#fff']);
    expect(state.over).toBe(false);
    expect(state.ship.y).toBeGreaterThan(500);
  });

  it('travels distance over time', () => {
    const state = createGame(480, 720, createRng(1), ['#fff']);
    update(state, idle, 16);
    expect(state.distance).toBeGreaterThan(0);
  });
});
