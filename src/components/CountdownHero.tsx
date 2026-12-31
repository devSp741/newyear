import { useEffect, useState } from 'react';
import { ArrowDown, Clock, Heart, PartyPopper, Sparkles } from 'lucide-react';
import type { WishConfig } from '../types/wish';
import { HAPTICS, triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../audio/soundEngine';

interface CountdownHeroProps {
  config: WishConfig;
  midnightMode: boolean;
  onToggleMidnight: () => void;
  onSpawnFireworkAt: (x: number, y: number) => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  hasArrived: boolean;
}

function getTimeRemaining(targetYear: number): TimeRemaining {
  const target = new Date(targetYear, 0, 1, 0, 0, 0).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, hasArrived: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, hasArrived: false };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function CountdownHero({
  config,
  midnightMode,
  onToggleMidnight,
  onSpawnFireworkAt,
}: CountdownHeroProps) {
  const [time, setTime] = useState<TimeRemaining>(() => getTimeRemaining(config.targetYear));

  useEffect(() => {
    const update = () => setTime(getTimeRemaining(config.targetYear));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [config.targetYear]);

  const showCelebration = midnightMode || time.hasArrived;

  const scrollToStars = () => {
    const el = document.getElementById('constellation-chapter');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSkyTap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    triggerHaptic(HAPTICS.tap);
    soundEngine.duckForInteraction();
    onSpawnFireworkAt(e.clientX, e.clientY);
  };

  return (
    <section
      onClick={handleSkyTap}
      className="relative z-10 flex min-h-[88vh] cursor-pointer flex-col items-center justify-center px-5 pb-14 pt-24 sm:px-8 sm:pt-28"
    >
      <div className="mx-auto w-full max-w-3xl text-center">
        {/* Eyebrow */}
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors duration-500 ${
            showCelebration
              ? 'border-[#E6C28B]/30 bg-white/[0.04] text-[#E6C28B]'
              : 'border-[#C88A6B]/30 bg-[#FFFDFB]/90 text-[#6B213A]'
          }`}
        >
          {showCelebration ? (
            <PartyPopper className="h-3.5 w-3.5 text-[#E6C28B]" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-[#C88A6B]" />
          )}
          <span>{config.eyebrow}</span>
        </div>

        {/* Display Headline */}
        <h2
          className={`mt-7 font-serif text-4xl leading-[1.12] font-medium tracking-tight transition-colors duration-500 sm:text-6xl ${
            showCelebration ? 'text-[#FFF6EE]' : 'text-[#32121D]'
          }`}
        >
          {showCelebration ? (
            <>
              Happy New Year,{' '}
              <span className="italic text-[#E6C28B]">{config.recipientName}</span>
            </>
          ) : (
            config.headline
          )}
        </h2>

        {/* Bespoke Floating Celebration Numerals / Letterpress Countdown Strip */}
        <div className="mt-10 sm:mt-12">
          {showCelebration ? (
            <div className="mx-auto flex max-w-lg flex-col items-center">
              {/* Hairline Crest */}
              <div className="flex w-full max-w-xs items-center justify-center gap-4">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#E6C28B]/55" />
                <Sparkles className="h-4 w-4 text-[#E6C28B]" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#E6C28B]/55" />
              </div>

              <p
                className="mt-3 font-display text-7xl italic leading-none tracking-tight text-[#FFF8F0] sm:text-9xl"
                style={{ textShadow: '0 8px 40px rgba(230, 194, 139, 0.22)' }}
              >
                {config.targetYear}
              </p>

              {/* Editorial Sender-to-Recipient Signature */}
              <div className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-[#E6C28B]/25 bg-white/[0.04] px-5 py-1.5 text-xs tracking-wide text-[#F3E2D4]">
                <span className="font-medium text-[#E6C28B]">{config.senderName}</span>
                <Heart className="h-3.5 w-3.5 text-[#E87A9E]" fill="currentColor" />
                <span className="font-medium text-[#FFF6EE]">{config.recipientName}</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-xl">
              {/* Single Letterpress Stationery Plaque (not 4 generic SaaS cards) */}
              <div className="grid grid-cols-4 divide-x divide-[#C88A6B]/20 rounded-2xl border border-[#C88A6B]/28 bg-[#FFFDFB]/92 py-5 shadow-[0_18px_45px_-22px_rgba(94,23,46,0.16)] sm:py-7">
                {[
                  { label: 'Days', value: pad(time.days) },
                  { label: 'Hours', value: pad(time.hours) },
                  { label: 'Mins', value: pad(time.minutes) },
                  { label: 'Secs', value: pad(time.seconds) },
                ].map((unit) => (
                  <div key={unit.label} className="px-2 sm:px-5">
                    <div className="tabular-nums-clean font-display text-3xl text-[#32121D] sm:text-5xl">
                      {unit.value}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-[#8E625D] uppercase sm:text-[11px]">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#6A4A48]">
                {config.subheadline}
              </p>
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {!time.hasArrived && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(HAPTICS.toast);
                soundEngine.duckForInteraction();
                onToggleMidnight();
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium tracking-wide transition-all ${
                showCelebration
                  ? 'border-[#E6C28B]/35 bg-white/[0.05] text-[#F9E3C6] hover:bg-white/[0.1]'
                  : 'border-[#C88A6B]/35 bg-[#FFFDFB] text-[#6B213A] shadow-xs hover:border-[#6B213A]/40 hover:bg-[#FAF2EC]'
              }`}
            >
              {showCelebration ? (
                <>
                  <Clock className="h-3.5 w-3.5 text-[#E6C28B]" />
                  <span>Live Countdown</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#C88A6B]" />
                  <span>Midnight Preview</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={scrollToStars}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-wide transition-all ${
              showCelebration
                ? 'bg-[#FFFDFB] text-[#32121D] hover:bg-[#F5E5DC]'
                : 'bg-[#6B213A] text-[#FFFDFB] shadow-xs hover:bg-[#52162A]'
            }`}
          >
            <span>Scroll Down</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <p
          className={`mt-5 inline-flex items-center gap-1.5 text-[11px] tracking-wide ${
            showCelebration ? 'text-[#E6C28B]/75' : 'text-[#8E625D]/80'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>Tap the open sky for fireworks</span>
        </p>
      </div>
    </section>
  );
}
