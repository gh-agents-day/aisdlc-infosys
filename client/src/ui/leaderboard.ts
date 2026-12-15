import type { LeaderboardRow } from '../api';

const MEDALS = ['🥇', '🥈', '🥉'];

export function leaderboardHtml(rows: LeaderboardRow[], highlightName?: string): string {
  if (rows.length === 0) return '<li class="muted">No scores yet — be the first!</li>';
  return rows
    .map((r) => {
      const me = highlightName && r.playerName.toLowerCase() === highlightName.toLowerCase();
      return `<li class="${me ? 'me' : ''}">
        <span class="rank">${MEDALS[r.rank - 1] ?? '#' + r.rank}</span>
        <span class="dot" style="background:${r.avatarColor}"></span>
        <span class="name">${r.playerName}</span>
        <span class="score">${r.score.toLocaleString()}</span>
      </li>`;
    })
    .join('');
}

export function renderLeaderboard(el: HTMLElement, rows: LeaderboardRow[], highlightName?: string): void {
  el.innerHTML = leaderboardHtml(rows, highlightName);
}
