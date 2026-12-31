import { useEffect, useRef } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface AmbientBackdropProps {
  nightMix: number; // 0 = warm ivory editorial, 1 = midnight velvet
}

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  isChampagne: boolean;
}

export function AmbientBackdrop({ nightMix }: AmbientBackdropProps) {
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars: StarParticle[] = [];

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(120, Math.max(48, Math.floor((width * height) / 16000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.4 + 0.5,
        baseAlpha: Math.random() * 0.55 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
        isChampagne: Math.random() > 0.65,
      }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.5 + 0.5 * Math.sin(time * 0.0015 + s.phase);
        const alpha = s.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.isChampagne
          ? `rgba(230, 194, 139, ${alpha})`
          : `rgba(255, 248, 242, ${alpha})`;
        ctx.fill();
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    setup();
    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', setup);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setup);
    };
  }, []);

  const clampedMix = Math.max(0, Math.min(1, nightMix));

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Act I: Warm Silk Editorial Canvas */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: 1 - clampedMix,
          background:
            'radial-gradient(circle at 18% 18%, rgba(251, 226, 217, 0.85) 0%, rgba(250, 242, 236, 1) 52%, rgba(246, 231, 222, 1) 100%)',
        }}
      >
        {/* Reference-inspired soft pink & lavender bokeh orbs */}
        <div
          className="animate-float-slow absolute -left-16 top-[16%] h-64 w-64 rounded-full bg-[#F5C6CE]/35 blur-2xl sm:h-80 sm:w-80"
        />
        <div
          className="animate-float-slow absolute right-[4%] top-[12%] h-44 w-44 rounded-full bg-[#D9CFF0]/45 blur-xl sm:h-60 sm:w-60"
          style={{ animationDelay: '-2.2s' }}
        />
        <div
          className="animate-float-slow absolute bottom-[12%] right-[10%] h-56 w-56 rounded-full bg-[#DFD2EE]/40 blur-2xl sm:h-72 sm:w-72"
          style={{ animationDelay: '-4s' }}
        />
        <div
          className="animate-float-slow absolute bottom-[18%] left-[12%] h-48 w-48 rounded-full bg-[#F7CFD7]/40 blur-xl"
          style={{ animationDelay: '-1.2s' }}
        />

        {/* Delicate floating Lucide stationery flourishes */}
        <Heart
          className="absolute left-[8%] top-[6%] h-3.5 w-3.5 text-[#D8829D]/35"
          fill="currentColor"
        />
        <Sparkles className="absolute left-[32%] top-[4%] h-3.5 w-3.5 text-[#C88A6B]/30" />
        <Heart
          className="absolute right-[24%] top-[7%] h-3.5 w-3.5 text-[#D8829D]/30"
          fill="currentColor"
        />
      </div>

      {/* Act II: Midnight Velvet Obsidian Sky */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: clampedMix,
          background:
            'radial-gradient(ellipse at 50% 0%, #24111E 0%, #120B17 52%, #09070E 100%)',
        }}
      >
        <div className="absolute left-1/2 top-[15%] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#C88A6B]/10 blur-[110px]" />
        <canvas ref={starCanvasRef} className="h-full w-full" />
      </div>

      {/* Subtle paper-grain overlay */}
      <div className="paper-grain absolute inset-0 mix-blend-multiply" />
    </div>
  );
}

