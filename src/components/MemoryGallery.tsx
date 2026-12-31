import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { MemoryChapter, MemoryPalette, WishConfig } from '../types/wish';
import { compressImageFile } from '../utils/imageCompress';
import { soundEngine } from '../audio/soundEngine';
import { HAPTICS, triggerHaptic } from '../utils/haptics';

interface MemoryGalleryProps {
  config: WishConfig;
  nightMix: number;
  isPreview: boolean;
  onUpdateMemories: (memories: MemoryChapter[]) => void;
}

const PALETTE_ART: Record<
  MemoryPalette,
  { bg: string; accent: string; ring: string }
> = {
  rose: {
    bg: 'radial-gradient(circle at 28% 24%, #FADFE6 0%, #F4E6E1 56%, #EED0D6 100%)',
    accent: 'text-[#8C2B4D]',
    ring: 'border-[#D48A9E]/35',
  },
  champagne: {
    bg: 'radial-gradient(circle at 72% 28%, #FAECD6 0%, #F6ECE1 56%, #EDD7B9 100%)',
    accent: 'text-[#7C5324]',
    ring: 'border-[#C89B62]/35',
  },
  lavender: {
    bg: 'radial-gradient(circle at 30% 72%, #E8E0F6 0%, #F4EEF9 56%, #DCD1EE 100%)',
    accent: 'text-[#523B78]',
    ring: 'border-[#9D88C4]/35',
  },
  plum: {
    bg: 'radial-gradient(circle at 60% 30%, #ECD8DF 0%, #F3E5E8 56%, #DEC1CB 100%)',
    accent: 'text-[#622238]',
    ring: 'border-[#96576B]/35',
  },
};

export function MemoryGallery({
  config,
  nightMix,
  isPreview,
  onUpdateMemories,
}: MemoryGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const memories = config.memories;
  const safeIndex = Math.min(activeIdx, Math.max(0, memories.length - 1));
  const isDark = nightMix > 0.55;

  useEffect(() => {
    setActiveIdx(0);
  }, [config.preset]);

  const goPrev = () => {
    triggerHaptic(HAPTICS.cardFlip);
    soundEngine.duckForInteraction();
    setActiveIdx((prev) => (prev === 0 ? memories.length - 1 : prev - 1));
  };

  const goNext = () => {
    triggerHaptic(HAPTICS.cardFlip);
    soundEngine.duckForInteraction();
    setActiveIdx((prev) => (prev === memories.length - 1 ? 0 : prev + 1));
  };

  const handlePhotoSelect = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const next = memories.map((m, i) =>
        i === idx ? { ...m, imageUrl: compressed } : m
      );
      onUpdateMemories(next);
    } catch {
      const fallback = URL.createObjectURL(file);
      const next = memories.map((m, i) =>
        i === idx ? { ...m, imageUrl: fallback } : m
      );
      onUpdateMemories(next);
    }
  };

  const handleAddFrame = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let imageUrl: string;
    try {
      imageUrl = await compressImageFile(file);
    } catch {
      imageUrl = URL.createObjectURL(file);
    }
    const newCard: MemoryChapter = {
      id: `photo-${Date.now()}`,
      caption: 'A favourite frame worth keeping.',
      imageUrl,
      palette: 'rose',
    };
    const next = [...memories, newCard];
    onUpdateMemories(next);
    setActiveIdx(next.length - 1);
  };

  if (memories.length === 0) return null;

  return (
    <section className="relative z-10 mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
      {/* Minimal Header */}
      <div className="mx-auto max-w-md text-center">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors ${
            isDark
              ? 'border-[#E6C28B]/30 bg-white/5 text-[#E6C28B]'
              : 'border-[#C88A6B]/30 bg-[#FFFDFB]/90 text-[#6B213A]'
          }`}
        >
          <Images className="h-3.5 w-3.5" />
          <span>Captured Moments</span>
        </div>
        <h3
          className={`mt-4 font-serif text-3xl font-medium tracking-tight transition-colors sm:text-5xl ${
            isDark ? 'text-[#FFF6EE]' : 'text-[#32121D]'
          }`}
        >
          Tap or swipe through the frames
        </h3>
      </div>

      {/* Interactive 3D Polaroid Photo Stack */}
      <div className="mx-auto mt-10 max-w-md sm:mt-12">
        <div
          className="relative h-[430px] select-none touch-pan-y sm:h-[470px]"
          onTouchStart={(e) =>
            setTouchStart({
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            })
          }
          onTouchEnd={(e) => {
            if (!touchStart) return;
            const dx = e.changedTouches[0].clientX - touchStart.x;
            const dy = e.changedTouches[0].clientY - touchStart.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.35) {
              if (dx > 0) goPrev();
              else goNext();
            }
            setTouchStart(null);
          }}
        >
          {memories.map((item, idx) => {
            const offset = (idx - safeIndex + memories.length) % memories.length;
            const isFront = offset === 0;
            const isVisibleInStack = offset <= 2;

            if (!isVisibleInStack) return null;

            const rotation =
              offset === 0 ? 0 : offset === 1 ? 3.5 : -3.5;
            const translateY = offset * 10;
            const scale = 1 - offset * 0.045;
            const art = PALETTE_ART[item.palette] ?? PALETTE_ART.rose;

            return (
              <div
                key={item.id}
                onClick={isFront ? undefined : goNext}
                style={{
                  zIndex: 30 - offset,
                  transform: `translateY(${translateY}px) scale(${scale}) rotate(${rotation}deg)`,
                  opacity: isFront ? 1 : 0.85 - offset * 0.15,
                }}
                className={`absolute inset-0 flex flex-col rounded-xl border border-[#C88A6B]/30 bg-[#FFFDFB] p-3 pb-5 shadow-[0_24px_60px_-20px_rgba(94,23,46,0.28)] transition-all duration-500 ease-out sm:p-3.5 sm:pb-6 ${
                  !isFront ? 'cursor-pointer' : ''
                }`}
              >
                {/* Photo Canvas Area — displays any aspect ratio completely uncropped */}
                <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-[#F5EAE3]">
                  {item.imageUrl ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                      />
                      <img
                        src={item.imageUrl}
                        alt={item.caption}
                        className="relative z-10 max-h-full max-w-full object-contain"
                      />
                    </>
                  ) : (
                    <div
                      className={`relative flex h-full w-full flex-col items-center justify-center border ${art.ring} p-6 text-center`}
                      style={{ background: art.bg }}
                    >
                      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/55" />
                      <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full border border-white/45" />
                      <Sparkles className={`h-7 w-7 opacity-70 ${art.accent}`} />
                      <p className={`mt-3 font-serif text-xl italic ${art.accent}`}>
                        {isPreview ? 'A quiet memory' : 'Add your photo here'}
                      </p>
                    </div>
                  )}

                  {/* Quick Inline Photo Upload Pill (Creator Mode) */}
                  {isFront && !isPreview && (
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/50 bg-[#1B0D16]/75 px-3.5 py-1.5 text-xs font-medium text-[#FFFDFB] backdrop-blur-md transition-transform hover:scale-105"
                    >
                      {item.imageUrl ? (
                        <>
                          <Camera className="h-3.5 w-3.5 text-[#E6C28B]" />
                          <span>Change</span>
                        </>
                      ) : (
                        <>
                          <ImagePlus className="h-3.5 w-3.5 text-[#E6C28B]" />
                          <span>Add Photo</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhotoSelect(idx, e)}
                        className="hidden"
                      />
                    </label>
                  )}

                  {/* Frame Counter Badge */}
                  <span className="tabular-nums-clean absolute left-3 top-3 z-20 rounded-full bg-[#FFFDFB]/90 px-2.5 py-1 text-[10px] font-semibold tracking-widest text-[#6B213A]">
                    {String(idx + 1).padStart(2, '0')} /{' '}
                    {String(memories.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Single Short Handwritten-Feel Caption */}
                <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3.5">
                  <p className="font-serif text-lg italic leading-snug text-[#32121D] sm:text-xl">
                    {item.caption}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Controls Under Stack */}
        <div className="mt-7 flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              isDark
                ? 'border-white/15 bg-white/5 text-[#FFF6EE] hover:bg-white/10'
                : 'border-[#C88A6B]/35 bg-[#FFFDFB] text-[#6B213A] hover:bg-[#FAF2EC]'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {memories.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Photo ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === safeIndex
                    ? isDark
                      ? 'w-6 bg-[#E6C28B]'
                      : 'w-6 bg-[#6B213A]'
                    : isDark
                      ? 'w-2 bg-white/25'
                      : 'w-2 bg-[#C88A6B]/35'
                }`}
              />
            ))}

            {!isPreview && (
              <label
                title="Add another photo frame"
                className={`ml-2 inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-[#E6C28B]/35 bg-white/5 text-[#E6C28B] hover:bg-white/10'
                    : 'border-[#C88A6B]/35 bg-[#FFFDFB] text-[#6B213A] hover:bg-[#FAF2EC]'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleAddFrame(e)}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              isDark
                ? 'bg-[#E6C28B] text-[#24111D] hover:bg-[#f0d1a0]'
                : 'bg-[#6B213A] text-[#FFFDFB] hover:bg-[#52162A]'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

