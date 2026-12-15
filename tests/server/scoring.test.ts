import { describe, expect, it } from 'vitest';
import { calculateScore } from '../../src/server/scoring';

describe('calculateScore', () => {
  it('scores distance only', () => {
    expect(calculateScore(500, 0, 0, 0, 10000)).toBe(1000);
  });

  it('returns 0 for an empty run', () => {
    expect(calculateScore(0, 0, 0, 0, 0)).toBe(0);
  });
});
