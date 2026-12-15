export interface PlayerPrefs {
  sound: boolean;
  trailColor: string;
}

export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  prefs: PlayerPrefs;
  createdAt: string;
}

export interface RunStats {
  distance: number;
  orbs: number;
  nearMisses: number;
  maxCombo: number;
  durationMs: number;
}

export interface ScoreEntry extends RunStats {
  id: string;
  playerId: string;
  playerName: string;
  score: number;
  createdAt: string;
}

export interface LeaderboardRow {
  rank: number;
  playerId: string;
  playerName: string;
  avatarColor: string;
  score: number;
  distance: number;
  createdAt: string;
}

/** Persistence port. The app only talks to this interface. */
export interface Store {
  listPlayers(): Player[];
  getPlayer(id: string): Player | undefined;
  findPlayerByName(name: string): Player | undefined;
  addPlayer(player: Player): Player;
  listScores(): ScoreEntry[];
  addScore(entry: ScoreEntry): ScoreEntry;
}
