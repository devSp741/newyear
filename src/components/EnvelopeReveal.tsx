import { useState } from 'react';
import { Heart, MailOpen, Music, VolumeX } from 'lucide-react';
import { HAPTICS, triggerHaptic } from '../utils/haptics';

interface EnvelopeRevealProps {
  recipientName: string;
  senderName: string;
  targetYear: number;
  onUnlockAudio: (withSound: boolean) => void;
  onEnter: () => void;
}

export function EnvelopeReveal({
  recipientName,
  senderName,
  targetYear,
  onUnlockAudio,
  onEnter,
}: EnvelopeRevealProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleTrigger = (withSound: boolean) => {
    if (isOpening) return;
    triggerHaptic(HAPTICS.seal);
    // Unlock Web Audio / HTMLAudio synchronously inside the click gesture for iOS & mobile browsers
    onUnlockAudio(withSound);
    setIsOpening(true);
    window.setTimeout(() => {
      onEnter();
    }, 520);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-5 py-8 transition-all duration-700 ${
        isOpening ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Warm Editorial Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, #FBEAE2 0%, #FAF2EC 55%, #F4E2D8 100%)',
        }}
      />
      <div className="paper-grain absolute inset-0 mix-blend-multiply" />

      {/* Envelope Stationery Card */}
      <div className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[#C88A6B]/30 bg-[#FFFDFB]/95 p-7 text-center shadow-[0_24px_70px_-22px_rgba(94,23,46,0.16)] sm:p-11">
        {/* Delicate Envelope V-Flap Line Art */}
        <svg
          viewBox="0 0 400 90"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 top-0 h-16 w-full opacity-35"
          aria-hidden="true"
        >
          <path
            d="M0 0 L200 76 L400 0"
            fill="none"
            stroke="#C88A6B"
            strokeWidth="1.2"
          />
        </svg>
        {/* Fine Inner Stationery Frame */}
        <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#C88A6B]/18" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C88A6B]/25 bg-[#FAF2EC] px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#6B213A] uppercase">
            <Heart className="h-3.5 w-3.5 text-[#C88A6B]" fill="currentColor" />
            <span>For My Forever · {targetYear}</span>
          </div>

          <p className="mt-7 font-serif text-lg italic text-[#7A5A58] sm:text-xl">
            For
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium tracking-tight text-[#32121D] sm:text-5xl">
            {recipientName}
          </h1>

          <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#7A5A58] sm:text-sm">
            With warmth from {senderName}
          </p>

          {/* Interactive Wax Seal Button */}
          <button
            type="button"
            onClick={() => handleTrigger(true)}
            className="group relative mt-9 inline-flex flex-col items-center focus:outline-none"
          >
            <span className="animate-seal-halo absolute -inset-3 rounded-full bg-[#C88A6B]/22 blur-md transition-transform group-hover:scale-110" />
            <span
              className="relative flex h-24 w-24 items-center justify-center rounded-full border border-[#E7C6B5]/60 text-[#FFFDFB] shadow-[0_14px_32px_-10px_rgba(94,23,46,0.45)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
              style={{
                background:
                  'radial-gradient(circle at 32% 30%, #9E3755 0%, #6B213A 62%, #481325 100%)',
              }}
            >
              <span className="absolute inset-2 rounded-full border border-dashed border-[#E6C28B]/45" />
              <MailOpen className="h-7 w-7 text-[#F9E3C6] transition-transform duration-300 group-hover:-translate-y-0.5" />
            </span>

            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#6B213A]/15 bg-[#6B213A] px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFFDFB] uppercase shadow-sm transition-colors group-hover:bg-[#53172B]">
              <Music className="h-3.5 w-3.5 text-[#E6C28B]" />
              <span>Open Keepsake & Play Song</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTrigger(false)}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5A58] underline decoration-[#C88A6B]/40 underline-offset-4 transition-colors hover:text-[#32121D]"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Enter quietly without music</span>
          </button>
        </div>
      </div>
    </div>
  );
}

