import { useEffect, useState } from 'react';
import { ChevronDown, Clock, Sparkles } from 'lucide-react';
import type { WishConfig } from '../types/wish';

interface CountdownHeroProps {
  config: WishConfig;
  midnightMode: boolean;
  onToggleMidnight: () => void;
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

  return (
    <section className="relative z-10 flex min-h-[92vh] flex-col items-center justify-center px-5 pb-16 pt-24 sm:px-8 sm:pt-28">
      <div className="mx-auto w-full max-w-3xl text-center">
        {/* Eyebrow Pill */}
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors duration-500 ${
            showCelebration
              ? 'border-[#E6C28B]/35 bg-[#1B101D]/75 text-[#E6C28B]'
              : 'border-[#C88A6B]/30 bg-[#FFFDFB]/90 text-[#6B213A]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{config.eyebrow}</span>
        </div>

        {/* Main Display Headline */}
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

        <p
          className={`mx-auto mt-5 max-w-xl text-sm leading-relaxed transition-colors duration-500 sm:text-base ${
            showCelebration ? 'text-[#E5D5CE]/85' : 'text-[#6A4A48]'
          }`}
        >
          {showCelebration
            ? `Midnight has arrived — may ${config.targetYear} unfold with quiet joy, brave beginnings, and everything your heart hoped for.`
            : config.subheadline}
        </p>

        {/* Editorial Countdown / Midnight Plaque */}
        <div className="mt-10 sm:mt-12">
          {showCelebration ? (
            <div className="mx-auto max-w-md rounded-3xl border border-[#E6C28B]/30 bg-[#1B1120]/80 px-8 py-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] backdrop-blur-sm">
              <p className="text-[11px] font-semibold tracking-[0.26em] text-[#E6C28B] uppercase">
                Welcome to January 1
              </p>
              <p className="mt-2 font-display text-6xl italic tracking-tight text-[#FFFDFB] sm:text-7xl">
                {config.targetYear}
              </p>
              <p className="mt-3 text-xs tracking-wide text-[#DFCFC9]/80">
                Toast raised by {config.senderName} for {config.recipientName}
              </p>
            </div>
          ) : (
            <div className="mx-auto grid max-w-xl grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { label: 'Days', value: pad(time.days) },
                { label: 'Hours', value: pad(time.hours) },
                { label: 'Minutes', value: pad(time.minutes) },
                { label: 'Seconds', value: pad(time.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-[#C88A6B]/28 bg-[#FFFDFB]/92 px-2 py-4 shadow-[0_14px_34px_-18px_rgba(94,23,46,0.14)] sm:rounded-3xl sm:px-4 sm:py-6"
                >
                  <div className="tabular-nums-clean font-display text-3xl text-[#32121D] sm:text-5xl">
                    {unit.value}
                  </div>
                  <div className="mt-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#8E625D] uppercase sm:text-[11px]">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {!time.hasArrived && (
            <button
              type="button"
              onClick={onToggleMidnight}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium tracking-wide transition-all ${
                showCelebration
                  ? 'border-[#E6C28B]/40 bg-[#E6C28B]/15 text-[#F9E3C6] hover:bg-[#E6C28B]/25'
                  : 'border-[#C88A6B]/35 bg-[#FFFDFB] text-[#6B213A] shadow-sm hover:border-[#6B213A]/40 hover:bg-[#FAF2EC]'
              }`}
            >
              {showCelebration ? (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  <span>Back to Live Countdown</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#C88A6B]" />
                  <span>Preview Midnight Moment</span>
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
                : 'bg-[#6B213A] text-[#FFFDFB] shadow-sm hover:bg-[#52162A]'
            }`}
          >
            <span>Begin the Journey</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

