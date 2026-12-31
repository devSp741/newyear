import { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';

export interface CustomBurstPoint {
  x: number;
  y: number;
  key: number;
  kind?: 'tap' | 'firework';
}

interface FireworksCanvasProps {
  burstKey: number;
  continuous: boolean;
  customBurst?: CustomBurstPoint | null;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

const COLORS = [
  '#E6C28B', // champagne gold
  '#DFA992', // rose gold
  '#F9D6DF', // soft blush
  '#FFF3E2', // warm ivory
  '#D4B8E8', // soft starlight lavender
];

export function FireworksCanvas({
  burstKey,
  continuous,
  customBurst,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const rocketsRef = useRef<Rocket[]>([]);

  const spawnBurst = (cx: number, cy: number, withSound = true, count = 42) => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const secondary = COLORS[Math.floor(Math.random() * COLORS.length)];

    ripplesRef.current.push({
      x: cx,
      y: cy,
      radius: 4,
      maxRadius: count > 24 ? 76 : 48,
      alpha: 0.65,
      color,
    });

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const maxSpeed = count > 24 ? 4.2 : 2.9;
      const speed = Math.random() * maxSpeed + 1.2;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.014 + (count > 24 ? 0.011 : 0.022),
        size: Math.random() * 1.8 + 1.0,
        color: i % 3 === 0 ? secondary : color,
        trail: [],
      });
    }
    if (withSound) {
      soundEngine.playFireworkBurst();
    }
  };

  useEffect(() => {
    if (burstKey === 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    spawnBurst(width * 0.5, height * 0.3, true, 44);
    const t1 = window.setTimeout(() => spawnBurst(width * 0.28, height * 0.24, true, 40), 320);
    const t2 = window.setTimeout(() => spawnBurst(width * 0.72, height * 0.27, true, 40), 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [burstKey]);

  useEffect(() => {
    if (!customBurst) return;
    if (customBurst.kind === 'tap') {
      spawnBurst(customBurst.x, customBurst.y, false, 18);
    } else {
      spawnBurst(customBurst.x, customBurst.y, true, 38);
    }
  }, [customBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastAutoLaunch = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (continuous && now - lastAutoLaunch > 1450) {
        lastAutoLaunch = now;
        rocketsRef.current.push({
          x: width * (0.2 + Math.random() * 0.6),
          y: height * 0.92,
          vy: -(Math.random() * 3.5 + 8.2),
          targetY: height * (0.16 + Math.random() * 0.26),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }

      // Draw expanding tap ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i -= 1) {
        const rp = ripplesRef.current[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.14;
        rp.alpha -= 0.025;
        if (rp.alpha <= 0.02) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const r = rocketsRef.current[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          spawnBurst(r.x, r.y, Math.random() > 0.35, 42);
          rocketsRef.current.splice(i, 1);
        }
      }

      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparksRef.current[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.04;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let j = 1; j < s.trail.length; j += 1) {
            ctx.lineTo(s.trail[j].x, s.trail[j].y);
          }
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = s.alpha * 0.45;
          ctx.lineWidth = s.size * 0.9;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [continuous]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      aria-hidden="true"
    />
  );
}
