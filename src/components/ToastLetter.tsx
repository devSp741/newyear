import { useState } from 'react';
import { Feather, Sparkles, Wine } from 'lucide-react';
import type { WishConfig } from '../types/wish';

interface ToastLetterProps {
  config: WishConfig;
  onRaiseToast: () => void;
}

export function ToastLetter({ config, onRaiseToast }: ToastLetterProps) {
  const [toasted, setToasted] = useState(false);

  const handleToast = () => {
    setToasted(true);
    onRaiseToast();
  };

  return (
    <section className="relative z-10 mx-auto max-w-4xl px-5 pb-32 pt-10 sm:px-8 sm:pb-36 sm:pt-16">
      {/* Candlelit Ivory Editorial Letter Card */}
      <div className="relative overflow-hidden rounded-[30px] border border-[#C88A6B]/30 bg-[#FFFDFB] p-7 text-[#32121D] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.75)] sm:p-12">
        {/* Inner Editorial Border */}
        <div className="pointer-events-none absolute inset-3.5 rounded-[22px] border border-[#C88A6B]/18" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="flex items-center justify-between border-b border-[#C88A6B]/20 pb-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#7A203E] uppercase">
              <Feather className="h-3.5 w-3.5 text-[#C88A6B]" />
              <span>A Letter Before Midnight</span>
            </span>
            <span className="font-display text-xl italic text-[#8E625D]">
              Dec 31 · {config.targetYear - 1}
            </span>
          </div>

          <h3 className="mt-7 font-serif text-3xl font-medium italic text-[#6B213A] sm:text-4xl">
            {config.letterSalutation}
          </h3>

          <div className="mt-6 space-y-5 text-[15px] leading-[1.85] text-[#4C2C33] sm:text-base">
            {config.letterParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="mt-9 border-t border-[#C88A6B]/20 pt-6">
            <p className="font-serif text-xl italic text-[#7A5A58]">
              {config.letterSignOff}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-[#32121D] sm:text-3xl">
              {config.senderName}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Midnight Toast Climax */}
      <div className="mt-12 text-center">
        <button
          type="button"
          onClick={handleToast}
          className="group relative inline-flex items-center gap-3 rounded-full border border-[#E6C28B]/45 bg-gradient-to-r from-[#2D1524] via-[#4C1A31] to-[#2D1524] px-8 py-4 text-sm font-medium tracking-[0.12em] text-[#FFF6EE] uppercase shadow-[0_18px_45px_-14px_rgba(230,194,139,0.35)] transition-all duration-300 hover:scale-[1.03] hover:border-[#E6C28B]/75 active:scale-[0.98]"
        >
          <Wine className="h-4 w-4 text-[#E6C28B] transition-transform duration-300 group-hover:-rotate-12" />
          <span>
            {toasted
              ? `Celebrate ${config.targetYear} Again`
              : `Raise a Midnight Toast to ${config.targetYear}`}
          </span>
          <Sparkles className="h-4 w-4 text-[#E6C28B]" />
        </button>

        {toasted && (
          <p className="mt-4 font-serif text-lg italic text-[#E6C28B]">
            Cheers to {config.targetYear}, {config.recipientName} — may every good thing find you.
          </p>
        )}
      </div>
    </section>
  );
}

