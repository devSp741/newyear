import { useEffect, useState } from 'react';
import { Check, Flame, Plus, Send, Sparkles } from 'lucide-react';
import type { LanternWish } from '../types/wish';
import { soundEngine } from '../audio/soundEngine';
import { HAPTICS, triggerHaptic } from '../utils/haptics';

interface SkyLanternsProps {
  lanterns: LanternWish[];
  targetYear: number;
  onAddLantern: (wish: LanternWish) => void;
}

export function SkyLanterns({
  lanterns,
  targetYear,
  onAddLantern,
}: SkyLanternsProps) {
  const [litIds, setLitIds] = useState<Set<string>>(() =>
    new Set(lanterns[0] ? [lanterns[0].id] : [])
  );
  const [selectedId, setSelectedId] = useState<string | null>(lanterns[0]?.id ?? null);
  const [showComposer, setShowComposer] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (lanterns.length === 0) return;
    setLitIds((prev) => {
      const stillValid = lanterns.some((l) => prev.has(l.id));
      if (stillValid) return prev;
      return new Set([lanterns[0].id]);
    });
    setSelectedId((prev) =>
      prev && lanterns.some((l) => l.id === prev) ? prev : lanterns[0].id
    );
  }, [lanterns]);

  const handleLightLantern = (wish: LanternWish) => {
    setSelectedId(wish.id);
    triggerHaptic(HAPTICS.lantern);
    soundEngine.duckForInteraction();
    if (!litIds.has(wish.id)) {
      soundEngine.playLanternLaunch();
      setLitIds((prev) => new Set(prev).add(wish.id));
    }
  };

  const handleCreateLantern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: LanternWish = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      detail: `Released for ${targetYear}.`,
    };
    onAddLantern(item);
    soundEngine.playLanternLaunch();
    setLitIds((prev) => new Set(prev).add(item.id));
    setSelectedId(item.id);
    setNewTitle('');
    setShowComposer(false);
  };

  const activeWish = lanterns.find((l) => l.id === selectedId) ?? lanterns[0];

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-lg text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6C28B]/30 bg-white/[0.04] px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#E6C28B] uppercase">
          <Flame className="h-3.5 w-3.5" />
          <span>Lanterns for {targetYear}</span>
        </div>
        <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-[#FFF6EE] sm:text-5xl">
          Tap a lantern to light it
        </h3>
        <p className="mt-2 text-xs text-[#DFCFC9]/70">
          {litIds.size} of {lanterns.length} glowing
        </p>
      </div>

      {/* Open-Sky Floating Lanterns (No Generic Grid Boxes!) */}
      <div className="mt-12 flex flex-wrap items-start justify-center gap-x-6 gap-y-10 sm:gap-x-10">
        {lanterns.map((wish, idx) => {
          const isLit = litIds.has(wish.id);
          const isSelected = selectedId === wish.id;
          return (
            <button
              key={wish.id}
              type="button"
              onClick={() => handleLightLantern(wish)}
              style={{ animationDelay: `${idx * -1.1}s` }}
              className={`animate-float-lantern group relative flex w-32 flex-col items-center px-2 py-2 text-center transition-transform duration-500 hover:-translate-y-1.5 focus:outline-none sm:w-36 ${
                idx % 2 === 1 ? 'sm:mt-6' : ''
              }`}
            >
              <div className="relative flex h-24 w-20 items-center justify-center">
                {isLit && (
                  <div
                    className={`absolute -inset-2 rounded-full blur-2xl transition-opacity duration-700 ${
                      isSelected ? 'bg-[#F4A261]/45' : 'bg-[#E69D5C]/28'
                    }`}
                  />
                )}
                <svg viewBox="0 0 80 100" className="relative h-24 w-20 overflow-visible">
                  <defs>
                    <linearGradient id={`lantern-${wish.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isLit ? '#E98A4D' : '#3E2B3D'} />
                      <stop offset="55%" stopColor={isLit ? '#FFD28E' : '#2A1D2B'} />
                      <stop offset="100%" stopColor={isLit ? '#FFF5D9' : '#1E1420'} />
                    </linearGradient>
                  </defs>
                  <path
                    d="M18 18 C22 6, 58 6, 62 18 L68 58 C65 76, 54 84, 40 84 C26 84, 15 76, 12 58 Z"
                    fill={`url(#lantern-${wish.id})`}
                    stroke={
                      isSelected
                        ? '#FFE7BC'
                        : isLit
                          ? '#FBE3B5'
                          : 'rgba(255,255,255,0.2)'
                    }
                    strokeWidth={isSelected ? 1.8 : 1.2}
                  />
                  <path
                    d="M28 11 C25 36, 25 62, 30 83 M52 11 C55 36, 55 62, 50 83"
                    fill="none"
                    stroke={isLit ? 'rgba(130,52,20,0.28)' : 'rgba(255,255,255,0.09)'}
                    strokeWidth={1}
                  />
                  <ellipse
                    cx="40"
                    cy="76"
                    rx={isLit ? 5.5 : 2.5}
                    ry={isLit ? 7.5 : 3}
                    fill={isLit ? '#FFF9E2' : '#73576D'}
                    opacity={isLit ? 0.96 : 0.4}
                  />
                </svg>
              </div>

              <span
                className={`mt-2.5 line-clamp-2 font-serif text-base font-medium transition-colors ${
                  isSelected ? 'text-[#FFE7BC]' : 'text-[#FFF6EE]'
                }`}
              >
                {wish.title}
              </span>
              <span
                className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                  isLit ? 'text-[#E6C28B]' : 'text-[#DFCFC9]/50'
                }`}
              >
                {isLit ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Lit</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    <span>Tap</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Delicate Floating Wish Line (No heavy box) */}
      {activeWish && (
        <div className="mx-auto mt-10 max-w-xl text-center">
          <div className="mx-auto mb-3 h-px w-24 bg-gradient-to-r from-transparent via-[#E6C28B]/45 to-transparent" />
          <p className="font-serif text-2xl italic text-[#FFE7BC]">
            {activeWish.title}
          </p>
          <p className="mt-1 text-sm text-[#E5D5CE]/80">{activeWish.detail}</p>
        </div>
      )}

      {/* Release Live Wish Bar */}
      <div className="mt-8 text-center">
        {!showComposer ? (
          <button
            type="button"
            onClick={() => setShowComposer(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#E6C28B]/35 bg-white/[0.04] px-5 py-2.5 text-xs font-medium tracking-wide text-[#F9E3C6] transition-all hover:bg-[#E6C28B]/15"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add a {targetYear} Lantern</span>
          </button>
        ) : (
          <form
            onSubmit={handleCreateLantern}
            className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-[#E6C28B]/35 bg-[#1B1120]/90 p-1.5 pl-4 backdrop-blur-sm"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Write your 2027 wish..."
              maxLength={50}
              autoFocus
              className="min-w-0 flex-1 bg-transparent text-sm text-[#FFF6EE] placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E6C28B] px-4 py-2 text-xs font-semibold text-[#24111D] hover:bg-[#f0d1a0]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Release</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
