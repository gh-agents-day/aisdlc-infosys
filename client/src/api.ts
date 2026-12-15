export interface LeaderboardRow {
  rank: number;
  playerId: string;
  playerName: string;
  avatarColor: string;
  score: number;
  distance: number;
}

export interface SubmitResult {
  entry: { score: number; playerId: string };
  rank: number | null;
  personalBest: boolean;
}

export interface VersionInfo {
  version: string;
  commit: string;
  environment: string;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export const api = {
  leaderboard: () => fetch('/api/leaderboard?limit=10').then((r) => json<LeaderboardRow[]>(r)),
  version: () => fetch('/api/version').then((r) => json<VersionInfo>(r)),
  searchPilots: (name: string) => fetch(`/api/players/search?name=${encodeURIComponent(name)}`).then((r) => r.text()),
  submitScore: (playerName: string, stats: object) =>
    fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName, ...stats }),
    }).then((r) => json<SubmitResult>(r)),
};
