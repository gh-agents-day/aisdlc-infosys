import type { Player, ScoreEntry } from './types.js';

const ts = '2026-11-01T18:00:00.000Z';
const prefs = { sound: true, trailColor: '#00f0ff' };

export const seedPlayers: Player[] = [
  { id: 'p-nova', name: 'NovaKat', avatarColor: '#ff2bd6', prefs, createdAt: ts },
  { id: 'p-byte', name: 'ByteRider', avatarColor: '#00f0ff', prefs, createdAt: ts },
  { id: 'p-pix', name: 'PixelPilot', avatarColor: '#fffb00', prefs, createdAt: ts },
  { id: 'p-glitch', name: 'Glitch', avatarColor: '#7cff00', prefs, createdAt: ts },
  { id: 'p-vee', name: 'Vector Vee', avatarColor: '#ff8a00', prefs, createdAt: ts },
  { id: 'p-syn', name: 'Synthia', avatarColor: '#a26bff', prefs, createdAt: ts },
];

function run(id: string, p: Player, score: number, distance: number, orbs: number): ScoreEntry {
  return {
    id,
    playerId: p.id,
    playerName: p.name,
    score,
    distance,
    orbs,
    nearMisses: Math.round(orbs / 2),
    maxCombo: Math.min(12, orbs),
    durationMs: distance * 20,
    createdAt: ts,
  };
}

export const seedScores: ScoreEntry[] = [
  run('s1', seedPlayers[0], 18450, 4200, 31),
  run('s2', seedPlayers[1], 15210, 3600, 24),
  run('s3', seedPlayers[2], 12980, 3100, 22),
  run('s4', seedPlayers[3], 9870, 2500, 15),
  run('s5', seedPlayers[4], 7420, 2050, 11),
  run('s6', seedPlayers[5], 5130, 1600, 8),
  run('s7', seedPlayers[0], 11020, 2900, 18),
];
