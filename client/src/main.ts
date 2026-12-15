import './styles.css';
import { createGame, liveScore, runStats, update, type GameState } from './game/engine';
import { attachInput } from './game/input';
import { ParticleSystem } from './game/particles';
import { Renderer } from './game/renderer';
import { createRng } from './game/rng';
import { currentTheme } from './game/theme';
import { api } from './api';
import { renderLeaderboard } from './ui/leaderboard';
import { updateHud } from './ui/hud';

const W = 480;
const H = 720;
const NAME_KEY = 'neon-drift:pilot';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

const canvas = $<HTMLCanvasElement>('#game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d')!;

const theme = currentTheme;
const renderer = new Renderer(ctx, W, H, theme);
const particles = new ParticleSystem();
const input = attachInput(canvas, W);
const hud = { score: $('#hud-score'), combo: $('#hud-combo'), distance: $('#hud-distance') };
const overlay = $('#overlay');
const menuPanel = $('#menu-panel');
const overPanel = $('#over-panel');
const nameInput = $<HTMLInputElement>('#pilot-name');
const leaderboardEl = $('#leaderboard');

type Mode = 'menu' | 'playing' | 'over';
let mode: Mode = 'menu';
let state: GameState = newGame();
let last = performance.now();

nameInput.value = localStorage.getItem(NAME_KEY) ?? '';

function newGame(): GameState {
  return createGame(W, H, createRng(Date.now()), theme.obstacles);
}

function start(): void {
  state = newGame();
  mode = 'playing';
  overlay.classList.add('hidden');
  $('#submit-result').textContent = '';
  $<HTMLButtonElement>('#submit-btn').disabled = false;
}

function gameOver(): void {
  mode = 'over';
  renderer.shake = 18;
  const stats = runStats(state);
  $('#over-score').textContent = liveScore(state).toLocaleString();
  $('#over-stats').innerHTML = `
    <div><b>${stats.distance}</b><span>distance</span></div>
    <div><b>${stats.orbs}</b><span>orbs</span></div>
    <div><b>${stats.nearMisses}</b><span>near misses</span></div>
    <div><b>x${stats.maxCombo}</b><span>best combo</span></div>`;
  setTimeout(() => {
    menuPanel.classList.add('hidden');
    overPanel.classList.remove('hidden');
    overlay.classList.remove('hidden');
    nameInput.focus();
  }, 700);
}

async function submit(): Promise<void> {
  const name = nameInput.value.trim();
  const result = $('#submit-result');
  if (name.length < 2) {
    result.textContent = 'Pilot name needs at least 2 characters';
    return;
  }
  localStorage.setItem(NAME_KEY, name);
  $<HTMLButtonElement>('#submit-btn').disabled = true;
  try {
    const res = await api.submitScore(name, runStats(state));
    result.innerHTML = `Official score <b>${res.entry.score.toLocaleString()}</b>` + (res.rank ? ` · Rank <b>#${res.rank}</b>` : '');
    if (res.rank && res.rank <= 3) celebrate();
    await refreshLeaderboard();
  } catch (e) {
    result.textContent = `Could not submit score (${(e as Error).message})`;
    $<HTMLButtonElement>('#submit-btn').disabled = false;
  }
}

function celebrate(): void {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => particles.burst(60 + Math.random() * (W - 120), 120 + Math.random() * 300, theme.obstacles[i % theme.obstacles.length], 40, 0.35), i * 150);
  }
}

async function refreshLeaderboard(): Promise<void> {
  try {
    renderLeaderboard(leaderboardEl, await api.leaderboard(), nameInput.value.trim());
  } catch {
    leaderboardEl.innerHTML = '<li class="muted">Leaderboard offline</li>';
  }
}

async function showVersion(): Promise<void> {
  try {
    const v = await api.version();
    $('#version').textContent = `v${v.version} · ${v.environment} · ${v.commit.slice(0, 7)}`;
  } catch {
    $('#version').textContent = 'offline';
  }
}

function handleEvents(): void {
  for (const ev of state.events) {
    if (ev.type === 'orb') {
      particles.burst(ev.x, ev.y, theme.orb, 14);
      particles.float(ev.x, ev.y - 10, '+50', theme.orb);
    } else if (ev.type === 'nearMiss') {
      particles.float(ev.x, ev.y - 20, 'NEAR MISS!', theme.ship);
    } else if (ev.type === 'crash') {
      particles.burst(ev.x, ev.y, theme.ship, 60, 0.4);
      particles.burst(ev.x, ev.y, '#ff2bd6', 40, 0.3);
    }
  }
  state.events = [];
}

function loop(now: number): void {
  const dt = Math.min(now - last, 50);
  last = now;
  if (mode === 'playing') {
    update(state, input, dt);
    particles.trail(state.ship.x + state.ship.w / 2, state.ship.y + state.ship.h, theme.ship);
    handleEvents();
    if (state.over) gameOver();
  }
  particles.update(dt);
  renderer.draw(state, particles, dt, now);
  updateHud(hud, liveScore(state), state.combo, state.distance);
  requestAnimationFrame(loop);
}

// --- wiring
$('#start-btn').addEventListener('click', start);
$('#again-btn').addEventListener('click', start);
$('#submit-btn').addEventListener('click', submit);
nameInput.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && mode !== 'playing' && document.activeElement !== nameInput) {
    e.preventDefault();
    start();
  }
});
$('#search-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $<HTMLInputElement>('#search-input').value;
  $('#search-results').innerHTML = await api.searchPilots(q);
});

refreshLeaderboard();
showVersion();
requestAnimationFrame(loop);
