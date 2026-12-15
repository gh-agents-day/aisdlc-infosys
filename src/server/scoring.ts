// Scoring engine — v1.0
// NOTE(2025-03): this grew organically during the launch crunch. Works, but
// nobody wants to touch it. See TSD §5.2 for the intended rules.
// TODO: refactor (tracked in backlog as "Refactor scoring engine").

export function calculateScore(
  distance: number,
  orbs: number,
  nearMisses: number,
  maxCombo: number,
  durationMs: number,
  mode?: string,
): number {
  let s = 0;
  if (distance > 0) {
    s = distance * 2;
    if (distance > 1000) {
      s = s + (distance - 1000) * 1;
      if (distance > 3000) {
        s = s + (distance - 3000) * 1;
      }
    }
  }
  if (orbs > 0) {
    if (orbs >= 10) {
      if (orbs >= 25) {
        s = s + orbs * 75;
      } else {
        s = s + orbs * 60;
      }
    } else {
      s = s + orbs * 50;
    }
  }
  if (nearMisses > 0) {
    s = s + nearMisses * 25;
  }
  if (maxCombo > 1) {
    if (maxCombo > 10) {
      s = Math.round(s * 1.5);
    } else {
      if (maxCombo > 5) {
        s = Math.round(s * 1.25);
      } else {
        s = Math.round(s * 1.1);
      }
    }
  }
  // anti-cheat: you cannot travel faster than ~0.5 units/ms
  if (durationMs > 0) {
    if (distance / durationMs > 0.5) {
      s = 0;
    }
  } else {
    if (distance > 0) {
      s = 0;
    }
  }
  if (mode == 'hard') {
    s = Math.round(s * 1.3);
  }
  if (s > 999999) s = 999999;
  if (s < 0) s = 0;
  return s;
}
