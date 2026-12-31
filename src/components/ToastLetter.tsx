import { useState } from 'react';
import { Feather, Heart, PartyPopper, Sparkles, Wine } from 'lucide-react';
import type { WishConfig } from '../types/wish';
import { HAPTICS, triggerHaptic } from '../utils/haptics';
import { soundEngine } from '../audio/soundEngine';

interface ToastLetterProps {
  config: WishConfig;
  onRaiseToast: () => void;
  onSpawnFireworkAt: (x: number, y: number) => void;
}

export function ToastLetter({
  config,
  onRaiseToast,
  onSpawnFireworkAt,
}: ToastLetterProps) {
  const [toasted, setToasted] = useState(false);

  const handleToast = () => {
    setToasted(true);
    triggerHaptic(HAPTICS.toast);
    soundEngine.duckForInteraction();
    onRaiseToast();
  };

  const handleBackdropTap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (toasted) {
      e.stopPropagation();
      triggerHaptic(HAPTICS.tap);
      soundEngine.duckForInteraction();
      onSpawnFireworkAt(e.clientX, e.clientY);
    }
  };

  return (
    <section
      onClick={handleBackdropTap}
      className="relative z-10 mx-auto max-w-3xl px-5 pb-32 pt-8 sm:px-8 sm:pb-36 sm:pt-12"
    >
      {/* Editorial Cotton-Paper Letter Sheet */}
      <div className="relative overflow-hidden rounded-xl border border-[#C88A6B]/30 bg-[#FFFDFB] p-7 text-[#32121D] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.75)] sm:p-11">
        <div className="pointer-events-none absolute inset-3 rounded-lg border border-[#C88A6B]/18" />

        <div className="relative z-10 mx-auto max-w-xl">
          <div className="flex items-center justify-between border-b border-[#C88A6B]/20 pb-3.5">
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#7A203E] uppercase">
              <Feather className="h-3.5 w-3.5 text-[#C88A6B]" />
              <span>A Note For You</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-display text-lg italic text-[#8E625D]">
              <Heart className="h-3.5 w-3.5 text-[#C88A6B]" />
              <span>{config.targetYear}</span>
            </span>
          </div>

          <h3 className="mt-6 font-serif text-3xl font-medium italic text-[#6B213A] sm:text-4xl">
            {config.letterSalutation}
          </h3>

          <div className="mt-4 space-y-4 text-[15px] leading-[1.8] text-[#4C2C33] sm:text-base">
            {config.letterParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-7 border-t border-[#C88A6B]/20 pt-5">
            <p className="font-serif text-lg italic text-[#7A5A58]">
              {config.letterSignOff}
            </p>
            <p className="mt-0.5 font-serif text-2xl font-semibold text-[#32121D]">
              {config.senderName}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Fireworks Finale Button */}
      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={handleToast}
          className="group relative inline-flex items-center gap-3 rounded-full border border-[#E6C28B]/45 bg-gradient-to-r from-[#2D1524] via-[#4C1A31] to-[#2D1524] px-8 py-4 text-xs font-semibold tracking-[0.14em] text-[#FFF6EE] uppercase shadow-[0_18px_45px_-14px_rgba(230,194,139,0.35)] transition-all duration-300 hover:scale-[1.03] hover:border-[#E6C28B]/75 active:scale-[0.98]"
        >
          <Wine className="h-4 w-4 text-[#E6C28B] transition-transform duration-300 group-hover:-rotate-12" />
          <span>
            {toasted
              ? 'Tap Anywhere for More Fireworks'
              : `Raise a Toast to ${config.targetYear}`}
          </span>
          {toasted ? (
            <PartyPopper className="h-4 w-4 text-[#E6C28B]" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#E6C28B]" />
          )}
        </button>

        {toasted && (
          <p className="mt-3.5 font-serif text-lg italic text-[#E6C28B]">
            Cheers to {config.targetYear}, {config.recipientName}.
          </p>
        )}
      </div>
    </section>
  );
}
