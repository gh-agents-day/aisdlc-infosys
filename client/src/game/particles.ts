export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export class ParticleSystem {
  particles: Particle[] = [];
  texts: FloatingText[] = [];

  burst(x: number, y: number, color: string, count: number, speed = 0.25): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random());
      const life = 400 + Math.random() * 500;
      this.particles.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life, maxLife: life, color, size: 2 + Math.random() * 3 });
    }
  }

  trail(x: number, y: number, color: string): void {
    const life = 250 + Math.random() * 200;
    this.particles.push({ x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 0.05, vy: 0.25, life, maxLife: life, color, size: 2 + Math.random() * 2 });
  }

  float(x: number, y: number, text: string, color: string): void {
    this.texts.push({ x, y, text, color, life: 900 });
  }

  update(dt: number): void {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    for (const t of this.texts) {
      t.y -= dt * 0.05;
      t.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px "Courier New", monospace';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 400);
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }
}
