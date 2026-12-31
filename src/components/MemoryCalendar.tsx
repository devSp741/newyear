import { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { MemoryPalette, WishConfig } from '../types/wish';

interface MemoryCalendarProps {
  config: WishConfig;
  nightMix: number;
}

const PALETTE_STYLES: Record<
  MemoryPalette,
  { bg: string; ring: string; accent: string; badge: string }
> = {
  rose: {
    bg: 'radial-gradient(circle at 25% 25%, #F8DCE4 0%, #F4E7E2 58%, #EED4D8 100%)',
    ring: 'border-[#D48A9E]/35',
    accent: 'text-[#8C2B4D]',
    badge: 'bg-[#FFFDFB]/85 text-[#7A203E]',
  },
  champagne: {
    bg: 'radial-gradient(circle at 70% 25%, #F9EBD4 0%, #F7EFE4 56%, #EEDAC0 100%)',
    ring: 'border-[#C89B62]/35',
    accent: 'text-[#7C5324]',
    badge: 'bg-[#FFFDFB]/85 text-[#6D471D]',
  },
  lavender: {
    bg: 'radial-gradient(circle at 30% 70%, #E7DFF5 0%, #F4EEF9 56%, #DDD3EE 100%)',
    ring: 'border-[#9D88C4]/35',
    accent: 'text-[#523B78]',
    badge: 'bg-[#FFFDFB]/85 text-[#49326E]',
  },
  plum: {
    bg: 'radial-gradient(circle at 60% 30%, #EBD7DE 0%, #F4E6E8 56%, #DFC3CC 100%)',
    ring: 'border-[#96576B]/35',
    accent: 'text-[#622238]',
    badge: 'bg-[#FFFDFB]/85 text-[#581D31]',
  },
};

export function MemoryCalendar({ config, nightMix }: MemoryCalendarProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const memories = config.memories;
  const safeIndex = Math.min(activeIdx, Math.max(0, memories.length - 1));
  const current = memories[safeIndex];
  const isDark = nightMix > 0.55;

  useEffect(() => {
    setActiveIdx(0);
  }, [config.preset]);

  const goPrev = () => {
    setActiveIdx((prev) => (prev === 0 ? memories.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIdx((prev) => (prev === memories.length - 1 ? 0 : prev + 1));
  };

  if (!current) return null;
  const art = PALETTE_STYLES[current.palette] ?? PALETTE_STYLES.rose;

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      {/* Section Header */}
      <div className="mx-auto max-w-xl text-center">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors ${
            isDark
              ? 'border-[#E6C28B]/30 bg-white/5 text-[#E6C28B]'
              : 'border-[#C88A6B]/30 bg-[#FFFDFB]/90 text-[#6B213A]'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>{config.targetYear - 1}, Page by Page</span>
        </div>
        <h3
          className={`mt-4 font-serif text-3xl font-medium tracking-tight transition-colors sm:text-5xl ${
            isDark ? 'text-[#FFF6EE]' : 'text-[#32121D]'
          }`}
        >
          Chapters we lived together
        </h3>
      </div>

      {/* Physical Desk Calendar Booklet Frame */}
      <div className="mx-auto mt-10 max-w-3xl sm:mt-12">
        {/* Ring Binder Clasp Detail */}
        <div className="relative z-10 mx-auto -mb-3 flex max-w-[220px] justify-between px-4">
          {[0, 1, 2].map((ring) => (
            <div
              key={ring}
              className="h-6 w-3 rounded-full border border-[#C88A6B]/70 bg-gradient-to-b from-[#F5DEC9] via-[#C88A6B] to-[#8E5B45] shadow-sm"
            />
          ))}
        </div>

        <div
          className="relative overflow-hidden rounded-[28px] border border-[#C88A6B]/32 bg-[#FFFDFB] p-4 shadow-[0_26px_65px_-22px_rgba(94,23,46,0.2)] sm:p-7"
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX;
            if (delta > 45) goPrev();
            if (delta < -45) goNext();
            setTouchStartX(null);
          }}
        >
          {/* Top Calendar Bar */}
          <div className="flex items-center justify-between border-b border-[#C88A6B]/18 pb-4">
            <span className="text-xs font-semibold tracking-[0.2em] text-[#7A203E] uppercase">
              {current.month}
            </span>
            <span className="tabular-nums-clean text-xs font-medium text-[#8C6A67]">
              Page {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(memories.length).padStart(2, '0')}
            </span>
          </div>

          {/* Booklet Split Body */}
          <div className="mt-5 grid items-center gap-6 md:grid-cols-12 md:gap-8">
            {/* Left Art / Photo Plate */}
            <div className="md:col-span-6">
              {current.imageUrl ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C88A6B]/25 bg-[#FAF2EC]">
                  <img
                    src={current.imageUrl}
                    alt={current.title}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#FFFDFB]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#6B213A] uppercase">
                    {current.tag}
                  </span>
                </div>
              ) : (
                <div
                  className={`relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-2xl border ${art.ring} p-6`}
                  style={{ background: art.bg }}
                >
                  {/* Delicate architectural circle motif */}
                  <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/60" />
                  <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full border border-white/50" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase ${art.badge}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {current.tag}
                    </span>
                    <span className={`font-display text-2xl italic opacity-75 ${art.accent}`}>
                      &apos;{String(config.targetYear - 1).slice(-2)}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <p className={`font-serif text-3xl italic leading-tight ${art.accent}`}>
                      {current.month.split(' ')[0]}
                    </p>
                    <div className="mt-2 h-px w-12 bg-current opacity-30" />
                  </div>
                </div>
              )}
            </div>

            {/* Right Editorial Narrative */}
            <div className="flex flex-col justify-between md:col-span-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C88A6B] uppercase">
                  Memory {String(safeIndex + 1).padStart(2, '0')}
                </p>
                <h4 className="mt-2 font-serif text-2xl font-medium leading-snug text-[#32121D] sm:text-3xl">
                  {current.title}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-[#654644] sm:text-[15px]">
                  {current.caption}
                </p>
              </div>

              {/* Navigation Controls */}
              <div className="mt-7 flex items-center justify-between border-t border-[#C88A6B]/18 pt-4">
                <div className="flex items-center gap-1.5">
                  {memories.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`View memory ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === safeIndex
                          ? 'w-6 bg-[#6B213A]'
                          : 'w-2 bg-[#C88A6B]/35 hover:bg-[#C88A6B]/65'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous memory"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C88A6B]/35 text-[#6B213A] transition-colors hover:bg-[#FAF2EC]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next memory"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6B213A] text-[#FFFDFB] transition-colors hover:bg-[#52162A]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2026 Wrapped Summary Ribbon */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {config.wrappedStats.map((stat, idx) => {
            const StatIcon = idx === 0 ? Clock : idx === 1 ? Compass : Sparkles;
            return (
              <div
                key={stat.label}
                className={`rounded-2xl border px-5 py-4 transition-colors duration-500 ${
                  isDark
                    ? 'border-white/10 bg-white/[0.04] text-[#FFF6EE]'
                    : 'border-[#C88A6B]/22 bg-[#FFFDFB]/88 text-[#32121D]'
                }`}
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#C88A6B] uppercase">
                  <StatIcon className="h-3.5 w-3.5" />
                  <span>{stat.label}</span>
                </div>
                <p className="mt-1.5 font-display text-2xl sm:text-3xl">{stat.value}</p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isDark ? 'text-[#DFCFC9]/75' : 'text-[#7A5A58]'
                  }`}
                >
                  {stat.note}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

