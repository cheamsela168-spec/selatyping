import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface MarioFxHandle {
  spawnBurst: (x: number, yFromTop: number, count: number, color: string, speed?: number) => void;
  spawnBrickDebris: (x: number, yFromTop: number) => void;
  spawnCoinPop: (x: number, yFromTop: number, count?: number) => void;
  spawnDust: (x: number, yFromTop: number, count?: number) => void;
  spawnShockwave: (x: number, yFromTop: number, color?: string) => void;
  spawnFirework: (x: number, yFromTop: number) => void;
  clear: () => void;
}

interface Particle {
  active: boolean;
  kind: 'spark' | 'brick' | 'coin' | 'dust' | 'ring';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rot: number;
  vrot: number;
}

const POOL_SIZE = 180;
const FIREWORK_COLORS = ['#FDE047', '#FB7185', '#34D399', '#60A5FA', '#F97316', '#FFFFFF'];

export const MarioFxCanvas = React.forwardRef<
  MarioFxHandle,
  { ambientColor: string; active: boolean }
>(({ ambientColor, active }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<Particle[]>([]);
  const cursorRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 960, h: 400 });
  const ambientColorRef = useRef<string>(ambientColor);
  const activeRef = useRef<boolean>(active);

  ambientColorRef.current = ambientColor;
  activeRef.current = active;

  // Initialize fixed ring buffer once
  if (poolRef.current.length === 0) {
    for (let i = 0; i < POOL_SIZE; i++) {
      poolRef.current.push({
        active: false,
        kind: 'spark',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        life: 0,
        maxLife: 1,
        color: '#FDE047',
        rot: 0,
        vrot: 0,
      });
    }
  }

  const alloc = (): Particle => {
    const p = poolRef.current[cursorRef.current];
    cursorRef.current = (cursorRef.current + 1) % POOL_SIZE;
    p.active = true;
    p.life = 0;
    p.rot = 0;
    p.vrot = 0;
    return p;
  };

  useImperativeHandle(ref, () => ({
    spawnBurst(x, y, count, color, speed = 220) {
      for (let i = 0; i < count; i++) {
        const p = alloc();
        const angle = Math.random() * Math.PI * 2;
        const mag = speed * (0.35 + Math.random() * 0.75);
        p.kind = 'spark';
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * mag;
        p.vy = Math.sin(angle) * mag - 90;
        p.size = 3 + Math.random() * 4;
        p.maxLife = 0.4 + Math.random() * 0.35;
        p.color = color;
      }
    },
    spawnBrickDebris(x, y) {
      const dirs = [
        { vx: -150, vy: -320, vr: -9 },
        { vx: -65, vy: -390, vr: -6 },
        { vx: 65, vy: -390, vr: 6 },
        { vx: 150, vy: -320, vr: 9 },
        { vx: -105, vy: -230, vr: -11 },
        { vx: 105, vy: -230, vr: 11 },
      ];
      for (const d of dirs) {
        const p = alloc();
        p.kind = 'brick';
        p.x = x;
        p.y = y;
        p.vx = d.vx;
        p.vy = d.vy;
        p.size = 11;
        p.maxLife = 0.85;
        p.color = '#C2410C';
        p.vrot = d.vr;
      }
    },
    spawnCoinPop(x, y, count = 1) {
      for (let i = 0; i < count; i++) {
        const p = alloc();
        p.kind = 'coin';
        p.x = x + (i - (count - 1) / 2) * 18;
        p.y = y;
        p.vx = (i - (count - 1) / 2) * 48;
        p.vy = -340 - i * 28;
        p.size = 10;
        p.maxLife = 0.72;
        p.color = '#FACC15';
      }
    },
    spawnDust(x, y, count = 5) {
      for (let i = 0; i < count; i++) {
        const p = alloc();
        p.kind = 'dust';
        p.x = x + (Math.random() - 0.5) * 16;
        p.y = y;
        p.vx = -40 - Math.random() * 65;
        p.vy = -22 - Math.random() * 42;
        p.size = 5 + Math.random() * 6;
        p.maxLife = 0.35 + Math.random() * 0.2;
        p.color = '#FFFFFF';
      }
    },
    spawnShockwave(x, y, color = '#FDE047') {
      const p = alloc();
      p.kind = 'ring';
      p.x = x;
      p.y = y;
      p.vx = 0;
      p.vy = 0;
      p.size = 14;
      p.maxLife = 0.42;
      p.color = color;
    },
    spawnFirework(x, y) {
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = 18;
      for (let i = 0; i < count; i++) {
        const p = alloc();
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 90 + Math.random() * 140;
        p.kind = 'spark';
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.size = 3.5 + Math.random() * 3;
        p.maxLife = 0.65 + Math.random() * 0.35;
        p.color = color;
      }
    },
    clear() {
      for (const p of poolRef.current) p.active = false;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: Math.max(1, rect.width), h: Math.max(1, rect.height) };
      canvas.width = Math.round(sizeRef.current.w * dpr);
      canvas.height = Math.round(sizeRef.current.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const motes = Array.from({ length: 14 }, (_, idx) => ({
      x: (idx * 97) % 1000,
      y: 45 + ((idx * 53) % 210),
      r: 1.8 + (idx % 3) * 0.9,
      speed: 14 + (idx % 4) * 7,
      phase: idx * 0.9,
    }));

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h } = sizeRef.current;

      ctx.clearRect(0, 0, w, h);

      // Gentle ambient motes / fireflies / golden specks
      ctx.fillStyle = ambientColorRef.current;
      for (const m of motes) {
        m.x -= m.speed * dt;
        if (m.x < -10) m.x = w + 10;
        const my = m.y + Math.sin(now * 0.0018 + m.phase) * 9;
        ctx.globalAlpha = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(now * 0.003 + m.phase));
        ctx.beginPath();
        ctx.arc(m.x % (w + 20), my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (activeRef.current || poolRef.current.some((p) => p.active)) {
        for (const p of poolRef.current) {
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            continue;
          }
          const t = p.life / p.maxLife;
          const alpha = 1 - t;

          if (p.kind === 'ring') {
            ctx.save();
            ctx.globalAlpha = alpha * 0.85;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 4 * (1 - t);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size + t * 58, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            continue;
          }

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'spark') p.vy += 520 * dt;
          if (p.kind === 'brick') {
            p.vy += 980 * dt;
            p.rot += p.vrot * dt;
          }
          if (p.kind === 'coin') p.vy += 920 * dt;
          if (p.kind === 'dust') p.vx *= 0.94;

          ctx.save();
          ctx.globalAlpha = alpha;
          if (p.kind === 'spark') {
            ctx.fillStyle = p.color;
            ctx.translate(p.x, p.y);
            ctx.rotate(t * 5);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          } else if (p.kind === 'brick') {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.strokeStyle = '#451A03';
            ctx.lineWidth = 1.8;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.85);
            ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.85);
          } else if (p.kind === 'coin') {
            const spinW = Math.max(0.28, Math.abs(Math.cos(p.life * 16)));
            ctx.translate(p.x, p.y);
            ctx.scale(spinW, 1);
            ctx.fillStyle = '#FACC15';
            ctx.strokeStyle = '#92400E';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 1.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FEF9C3';
            ctx.fillRect(-2, -p.size * 0.55, 4, p.size * 1.1);
          } else if (p.kind === 'dust') {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha * 0.65;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.7 + t * 0.9), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="mario-fx-canvas"
      className="pointer-events-none absolute inset-0 z-25 h-full w-full"
      aria-hidden="true"
    />
  );
});

MarioFxCanvas.displayName = 'MarioFxCanvas';
