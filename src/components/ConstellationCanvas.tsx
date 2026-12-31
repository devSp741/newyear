import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, RotateCcw, Sparkles, Star, Wand2 } from 'lucide-react';
import type { ConstellationShape } from '../types/wish';
import { soundEngine } from '../audio/soundEngine';
import { HAPTICS, triggerHaptic } from '../utils/haptics';

interface ConstellationCanvasProps {
  recipientName: string;
  constellationTag: string;
  shape: ConstellationShape;
  nightMix: number;
  onCompleteCelebration?: () => void;
}

interface ConstellationCanvasProps {
  recipientName: string;
  constellationTag: string;
  shape: ConstellationShape;
  nightMix: number;
}

interface Point {
  x: number;
  y: number;
}

const CONSTELLATION_POINTS: Record<ConstellationShape, Point[]> = {
  heart: [
    { x: 200, y: 128 },
    { x: 230, y: 86 },
    { x: 294, y: 74 },
    { x: 334, y: 128 },
    { x: 312, y: 205 },
    { x: 244, y: 274 },
    { x: 200, y: 318 },
    { x: 156, y: 274 },
    { x: 88, y: 205 },
    { x: 66, y: 128 },
    { x: 106, y: 74 },
    { x: 170, y: 86 },
  ],
  starburst: [
    { x: 200, y: 58 },
    { x: 232, y: 136 },
    { x: 316, y: 138 },
    { x: 252, y: 192 },
    { x: 278, y: 274 },
    { x: 200, y: 230 },
    { x: 122, y: 274 },
    { x: 148, y: 192 },
    { x: 84, y: 138 },
    { x: 168, y: 136 },
  ],
  crescent: [
    { x: 244, y: 66 },
    { x: 176, y: 88 },
    { x: 126, y: 140 },
    { x: 118, y: 206 },
    { x: 154, y: 268 },
    { x: 224, y: 302 },
    { x: 288, y: 286 },
    { x: 222, y: 266 },
    { x: 184, y: 214 },
    { x: 188, y: 152 },
    { x: 232, y: 102 },
  ],
};

function buildClosedCurvePath(points: Point[], closed: boolean): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  if (closed && points.length > 2) {
    const first = points[0];
    const last = points[points.length - 1];
    const startX = (last.x + first.x) / 2;
    const startY = (last.y + first.y) / 2;
    let d = `M ${startX} ${startY}`;
    for (let i = 0; i < points.length; i += 1) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      const midX = (curr.x + next.x) / 2;
      const midY = (curr.y + next.y) / 2;
      d += ` Q ${curr.x} ${curr.y}, ${midX} ${midY}`;
    }
    return `${d} Z`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    if (i === 1) {
      d += ` L ${midX} ${midY}`;
    } else {
      d += ` Q ${prev.x} ${prev.y}, ${midX} ${midY}`;
    }
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export function ConstellationCanvas({
  recipientName,
  constellationTag,
  shape,
  nightMix,
  onCompleteCelebration,
}: ConstellationCanvasProps) {
  const points = CONSTELLATION_POINTS[shape];
  const [connectedCount, setConnectedCount] = useState<number>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoTracing, setIsAutoTracing] = useState(false);
  const [pulsingStar, setPulsingStar] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const isComplete = connectedCount >= points.length;

  useEffect(() => {
    setConnectedCount(1);
    setIsAutoTracing(false);
  }, [shape]);

  useEffect(() => {
    if (!isAutoTracing) return;
    if (connectedCount >= points.length) {
      setIsAutoTracing(false);
      soundEngine.playConstellationComplete();
      triggerHaptic(HAPTICS.complete);
      onCompleteCelebration?.();
      return;
    }
    const timer = window.setTimeout(() => {
      soundEngine.playStarNote(connectedCount);
      setConnectedCount((prev) => prev + 1);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [isAutoTracing, connectedCount, points.length, onCompleteCelebration]);

  const guidePath = useMemo(() => buildClosedCurvePath(points, true), [points]);
  const activePoints = useMemo(() => points.slice(0, connectedCount), [points, connectedCount]);
  const activePath = useMemo(
    () => buildClosedCurvePath(activePoints, isComplete),
    [activePoints, isComplete]
  );

  const isNearTargetStar = (clientX: number, clientY: number): boolean => {
    if (isComplete || !svgRef.current) return false;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 400;
    const sy = ((clientY - rect.top) / rect.height) * 360;
    const target = points[connectedCount];
    if (!target) return false;
    return Math.hypot(sx - target.x, sy - target.y) < 52;
  };

  const advanceIfClose = (clientX: number, clientY: number) => {
    if (isComplete || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * 400;
    const sy = ((clientY - rect.top) / rect.height) * 360;

    const nextIdx = connectedCount;
    if (nextIdx < points.length) {
      const target = points[nextIdx];
      const dist = Math.hypot(sx - target.x, sy - target.y);
      if (dist < 46) {
        soundEngine.duckForInteraction();
        soundEngine.playStarNote(nextIdx);
        triggerHaptic(HAPTICS.star);
        const updated = nextIdx + 1;
        setConnectedCount(updated);
        if (updated >= points.length) {
          soundEngine.playConstellationComplete();
          triggerHaptic(HAPTICS.complete);
          onCompleteCelebration?.();
        }
      }
    }
  };

  const handleStarTap = (idx: number) => {
    soundEngine.duckForInteraction();
    // Allow playing musical star notes even after constellation completes!
    if (isComplete) {
      soundEngine.playStarNote(idx);
      triggerHaptic(HAPTICS.star);
      setPulsingStar(idx);
      window.setTimeout(() => setPulsingStar(null), 350);
      return;
    }

    if (idx === connectedCount || (idx > connectedCount && idx <= connectedCount + 2)) {
      soundEngine.playStarNote(idx);
      triggerHaptic(HAPTICS.star);
      const next = idx + 1;
      setConnectedCount(next);
      if (next >= points.length) {
        soundEngine.playConstellationComplete();
        triggerHaptic(HAPTICS.complete);
        onCompleteCelebration?.();
      }
    }
  };

  const handleReset = () => {
    setIsAutoTracing(false);
    setConnectedCount(1);
  };

  const handleAutoTrace = () => {
    if (isComplete) {
      setConnectedCount(1);
      window.setTimeout(() => setIsAutoTracing(true), 60);
    } else {
      setIsAutoTracing(true);
    }
  };

  const isDark = nightMix > 0.55;
  const BadgeIcon = shape === 'heart' ? Heart : shape === 'starburst' ? Sparkles : Star;

  return (
    <section
      id="constellation-chapter"
      className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 py-16 sm:px-8 sm:py-24"
    >
      {/* Top Floating Pill Header */}
      <div className="inline-flex flex-col items-center rounded-2xl border border-[#C88A6B]/22 bg-[#FFFDFB]/95 px-7 py-3.5 text-center shadow-[0_14px_38px_-14px_rgba(94,23,46,0.14)] backdrop-blur-sm sm:rounded-full sm:px-9">
        <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.22em] text-[#7A1F3D] uppercase sm:text-[11px]">
          <BadgeIcon className="h-3 w-3 text-[#C43E6B]" fill="currentColor" />
          <span>Written in the Stars</span>
        </div>
        <h3 className="mt-0.5 font-serif text-2xl font-medium tracking-tight text-[#2D111C] sm:text-3xl">
          Connect the stars
        </h3>
      </div>

      <p
        className={`mt-4 text-center text-xs tracking-wide transition-colors ${
          isDark ? 'text-[#DFCFC9]/75' : 'text-[#7A5A58]'
        }`}
      >
        {isComplete
          ? 'Tap any star to play a chime.'
          : `Drag or tap star ${connectedCount} of ${points.length}`}
      </p>

      {/* Interactive SVG Constellation Stage (touch-pan-y keeps mobile scroll smooth!) */}
      <div className="relative mt-3 w-full max-w-[430px] select-none touch-pan-y">
        <svg
          ref={svgRef}
          viewBox="0 0 400 360"
          className="h-auto w-full overflow-visible"
          onPointerDown={(e) => {
            if (isNearTargetStar(e.clientX, e.clientY)) {
              setIsDragging(true);
              advanceIfClose(e.clientX, e.clientY);
            }
          }}
          onPointerMove={(e) => {
            if (isDragging) advanceIfClose(e.clientX, e.clientY);
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          role="img"
          aria-label="Interactive star constellation"
        >
          <defs>
            <radialGradient id="constellationFill" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#F5A7BF" stopOpacity={isComplete ? 0.56 : 0.14} />
              <stop offset="70%" stopColor="#F7BACB" stopOpacity={isComplete ? 0.42 : 0.08} />
              <stop offset="100%" stopColor="#F9CFD9" stopOpacity={0} />
            </radialGradient>
            <filter id="roseGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d={guidePath}
            fill="url(#constellationFill)"
            className="transition-all duration-700"
          />

          <path
            d={guidePath}
            fill="none"
            stroke="#C88A6B"
            strokeOpacity={isDark ? 0.25 : 0.3}
            strokeWidth={1.5}
            strokeDasharray="4 6"
          />

          {activePath && (
            <path
              d={activePath}
              fill="none"
              stroke={isComplete ? '#D09477' : '#D99F84'}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#roseGlow)"
              className="transition-all duration-300"
            />
          )}

          {points.map((pt, idx) => {
            const isActive = idx < connectedCount;
            const isNext = idx === connectedCount && !isComplete;
            const isRing = pulsingStar === idx;

            return (
              <g
                key={idx}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => handleStarTap(idx)}
                className="cursor-pointer"
              >
                <circle r={24} fill="transparent" />

                {(isNext || isRing) && (
                  <circle
                    r={14}
                    fill="none"
                    stroke="#D95384"
                    strokeWidth={1.4}
                    strokeOpacity={0.65}
                    className="animate-ping"
                  />
                )}

                {(isActive || isNext) && (
                  <circle
                    r={isActive ? 10 : 7}
                    fill="#FF6B9E"
                    fillOpacity={isActive ? 0.28 : 0.14}
                  />
                )}

                <path
                  d="M0 -9.5 C1.1 -2.5 2.5 -1.1 9.5 0 C2.5 1.1 1.1 2.5 0 9.5 C-1.1 2.5 -2.5 1.1 -9.5 0 C-2.5 -1.1 -1.1 -2.5 0 -9.5 Z"
                  fill={isActive ? '#F44D87' : isNext ? '#E9779E' : '#D8A38F'}
                  fillOpacity={isActive ? 1 : isNext ? 0.9 : 0.45}
                  className="transition-transform duration-300"
                  transform={
                    isRing
                      ? 'scale(1.35)'
                      : isActive
                        ? 'scale(1.06)'
                        : isNext
                          ? 'scale(0.95)'
                          : 'scale(0.75)'
                  }
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Floating Name Reveal Pill */}
      <div
        className={`mt-2 inline-flex items-center gap-2 rounded-full border border-[#C88A6B]/22 bg-[#FFFDFB]/95 px-7 py-2.5 shadow-[0_12px_32px_-12px_rgba(94,23,46,0.16)] transition-all duration-700 ${
          isComplete ? 'scale-100 opacity-100' : 'scale-95 opacity-80'
        }`}
      >
        <span className="font-serif text-lg italic text-[#6B1D3A] sm:text-xl">
          {constellationTag}:{' '}
          <span className="font-medium tracking-wider not-italic uppercase">
            {isComplete ? recipientName : '______'}
          </span>
        </span>
        <BadgeIcon
          className={`h-4 w-4 transition-colors duration-500 ${
            isComplete ? 'text-[#7A1F3D]' : 'text-[#C88A6B]/50'
          }`}
          fill="currentColor"
        />
      </div>

      {/* Utility Controls */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleAutoTrace}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
            isDark
              ? 'border-[#E6C28B]/30 bg-white/5 text-[#F6E4D2] hover:bg-white/10'
              : 'border-[#C88A6B]/30 bg-[#FFFDFB]/85 text-[#6B213A] hover:bg-[#FFFDFB]'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5 text-[#C88A6B]" />
          <span>{isComplete ? 'Replay' : 'Auto Connect'}</span>
        </button>

        {connectedCount > 1 && (
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              isDark
                ? 'text-[#DFCFC9]/70 hover:text-white'
                : 'text-[#7A5A58] hover:text-[#32121D]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  );
}
