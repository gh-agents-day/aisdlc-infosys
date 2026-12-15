import fs from 'node:fs';
import path from 'node:path';
import type { Player, ScoreEntry, Store } from './types.js';
import { seedPlayers, seedScores } from './seed.js';

interface DbShape {
  players: Player[];
  scores: ScoreEntry[];
}

/**
 * Tiny JSON-file store. Keeps everything in memory and writes the whole
 * file on every change. Good enough for v1.0 (see TSD §4 "Persistence").
 * Pass no filePath to get a pure in-memory store (used by tests).
 */
export class JsonStore implements Store {
  private db: DbShape;

  constructor(private readonly filePath?: string) {
    this.db = this.load();
  }

  private load(): DbShape {
    if (this.filePath && fs.existsSync(this.filePath)) {
      return JSON.parse(fs.readFileSync(this.filePath, 'utf8')) as DbShape;
    }
    return { players: structuredClone(seedPlayers), scores: structuredClone(seedScores) };
  }

  private save(): void {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.db, null, 2));
  }

  listPlayers(): Player[] {
    return [...this.db.players];
  }

  getPlayer(id: string): Player | undefined {
    return this.db.players.find((p) => p.id === id);
  }

  findPlayerByName(name: string): Player | undefined {
    const n = name.trim().toLowerCase();
    return this.db.players.find((p) => p.name.toLowerCase() === n);
  }

  addPlayer(player: Player): Player {
    this.db.players.push(player);
    this.save();
    return player;
  }

  listScores(): ScoreEntry[] {
    return [...this.db.scores];
  }

  addScore(entry: ScoreEntry): ScoreEntry {
    this.db.scores.push(entry);
    this.save();
    return entry;
  }
}
