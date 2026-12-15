import type { GameState } from './engine';
import type { ParticleSystem } from './particles';
import type { Theme } from './theme';

interface Star {
  x: number;
  y: number;
  s: number;
}

export class Renderer {
  private gridOffset = 0;
  private stars: Star[] = [];
  shake = 0;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly width: number,
    private readonly height: number,
    public theme: Theme,
  ) {
    for (let i = 0; i < 70; i++) {
      this.stars.push({ x: Math.random() * width, y: Math.random() * height, s: Math.random() * 1.6 + 0.2 });
    }
  }

  draw(state: GameState, particles: ParticleSystem, dt: number, time: number): void {
    const { ctx } = this;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake = Math.max(0, this.shake - dt * 0.03);
    }
    this.drawBackground(state.speed * dt, time);
    this.drawOrbs(state);
    this.drawObstacles(state);
    if (!state.over) this.drawShip(state, time);
    particles.draw(ctx);
    ctx.restore();
  }

  private drawBackground(scroll: number, time: number): void {
    const { ctx, width, height, theme } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, width + 40, height + 40);

    // twinkling stars
    for (const st of this.stars) {
      st.y += scroll * 0.15 * st.s;
      if (st.y > height) st.y -= height;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(time * 0.003 + st.x);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(st.x, st.y, st.s, st.s);
    }
    ctx.globalAlpha = 1;

    // striped synth sun
    const cx = width / 2;
    const cy = 150;
    const r = 95;
    const sun = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sun.addColorStop(0, theme.sunTop);
    sun.addColorStop(1, theme.sunBottom);
    ctx.save();
    ctx.shadowColor = theme.sunBottom;
    ctx.shadowBlur = 40;
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = theme.skyBottom;
    for (let i = 0; i < 6; i++) {
      const y = cy + 10 + i * 14;
      ctx.fillRect(cx - r, y, r * 2, 2 + i * 1.2);
    }

    // scrolling neon grid
    this.gridOffset = (this.gridOffset + scroll) % 40;
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = this.gridOffset - 40; y <= height; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  private drawObstacles(state: GameState): void {
    const { ctx } = this;
    ctx.save();
    for (const o of state.obstacles) {
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = o.color;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(o.x + 3, o.y + 3, o.w - 6, 3);
    }
    ctx.restore();
  }

  private drawOrbs(state: GameState): void {
    const { ctx, theme } = this;
    ctx.save();
    for (const orb of state.orbs) {
      const pulse = 1 + Math.sin(orb.phase) * 0.2;
      ctx.shadowColor = theme.orb;
      ctx.shadowBlur = 20;
      ctx.fillStyle = theme.orb;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(orb.x - 2, orb.y - 2, orb.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawShip(state: GameState, time: number): void {
    const { ctx, theme } = this;
    const s = state.ship;
    const cx = s.x + s.w / 2;
    ctx.save();
    ctx.translate(cx, s.y + s.h / 2);
    ctx.rotate(s.tilt);
    // engine flame
    const flame = 10 + Math.sin(time * 0.05) * 4;
    ctx.fillStyle = '#ff2bd6';
    ctx.shadowColor = '#ff2bd6';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(-7, s.h / 2 - 4);
    ctx.lineTo(0, s.h / 2 + flame);
    ctx.lineTo(7, s.h / 2 - 4);
    ctx.fill();
    // hull
    ctx.shadowColor = theme.ship;
    ctx.shadowBlur = 25;
    ctx.strokeStyle = theme.ship;
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, -s.h / 2);
    ctx.lineTo(s.w / 2, s.h / 2);
    ctx.lineTo(0, s.h / 2 - 9);
    ctx.lineTo(-s.w / 2, s.h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
