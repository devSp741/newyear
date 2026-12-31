import { useEffect, useState } from 'react';
import { Check, Flame, Plus, Send, Sparkles } from 'lucide-react';
import type { LanternWish } from '../types/wish';
import { soundEngine } from '../audio/soundEngine';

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
  const [newDetail, setNewDetail] = useState('');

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
      detail:
        newDetail.trim() ||
        `A quiet promise sent upward into the ${targetYear} night sky.`,
    };
    onAddLantern(item);
    soundEngine.playLanternLaunch();
    setLitIds((prev) => new Set(prev).add(item.id));
    setSelectedId(item.id);
    setNewTitle('');
    setNewDetail('');
    setShowComposer(false);
  };

  const activeWish = lanterns.find((l) => l.id === selectedId) ?? lanterns[0];

  return (
    <section className="relative z-10 mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
      {/* Header */}
      <div className="mx-auto max-w-xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6C28B]/30 bg-white/5 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#E6C28B] uppercase">
          <Flame className="h-3.5 w-3.5" />
          <span>Lanterns for {targetYear}</span>
        </div>
        <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-[#FFF6EE] sm:text-5xl">
          Tap a lantern to light &amp; release a wish
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#DFCFC9]/75">
          {litIds.size} of {lanterns.length} lanterns glowing in the midnight sky
        </p>
      </div>

      {/* Floating Lantern Row */}
      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {lanterns.map((wish, idx) => {
          const isLit = litIds.has(wish.id);
          const isSelected = selectedId === wish.id;
          return (
            <button
              key={wish.id}
              type="button"
              onClick={() => handleLightLantern(wish)}
              style={{ animationDelay: `${idx * -1.1}s` }}
              className={`animate-float-lantern group relative flex flex-col items-center rounded-3xl border px-3 py-5 text-center transition-all duration-500 ${
                isSelected
                  ? 'border-[#E6C28B]/55 bg-[#2A1727]/85 shadow-[0_18px_50px_-14px_rgba(230,194,139,0.28)]'
                  : isLit
                    ? 'border-[#E6C28B]/30 bg-white/[0.06] hover:border-[#E6C28B]/45'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
              }`}
            >
              {/* Tactile SVG Paper Lantern Illustration */}
              <div className="relative flex h-24 w-20 items-center justify-center">
                {isLit && (
                  <div className="absolute inset-1 rounded-full bg-[#E69D5C]/30 blur-xl transition-opacity duration-500" />
                )}
                <svg viewBox="0 0 80 100" className="relative h-24 w-20 overflow-visible">
                  <defs>
                    <linearGradient id={`lantern-${wish.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isLit ? '#F4A261' : '#4C3649'}
                      />
                      <stop
                        offset="55%"
                        stopColor={isLit ? '#FFD28E' : '#322233'}
                      />
                      <stop
                        offset="100%"
                        stopColor={isLit ? '#FFF4D4' : '#241724'}
                      />
                    </linearGradient>
                  </defs>
                  {/* Lantern Body */}
                  <path
                    d="M18 18 C22 6, 58 6, 62 18 L68 58 C65 76, 54 84, 40 84 C26 84, 15 76, 12 58 Z"
                    fill={`url(#lantern-${wish.id})`}
                    stroke={isLit ? '#FBE3B5' : 'rgba(255,255,255,0.22)'}
                    strokeWidth={1.3}
                  />
                  {/* Paper ribs */}
                  <path
                    d="M28 11 C25 36, 25 62, 30 83 M52 11 C55 36, 55 62, 50 83"
                    fill="none"
                    stroke={isLit ? 'rgba(130,52,20,0.28)' : 'rgba(255,255,255,0.1)'}
                    strokeWidth={1}
                  />
                  {/* Inner flame ember */}
                  <ellipse
                    cx="40"
                    cy="76"
                    rx={isLit ? 5 : 2.5}
                    ry={isLit ? 7 : 3}
                    fill={isLit ? '#FFF8DF' : '#73576D'}
                    opacity={isLit ? 0.95 : 0.45}
                  />
                </svg>
              </div>

              <span className="mt-2 line-clamp-2 font-serif text-base font-medium text-[#FFF6EE]">
                {wish.title}
              </span>
              <span
                className={`mt-2 inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                  isLit ? 'text-[#E6C28B]' : 'text-[#DFCFC9]/55'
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
                    <span>Tap to Light</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expanded Wish Reading Plaque */}
      {activeWish && (
        <div className="mx-auto mt-8 max-w-2xl rounded-3xl border border-[#E6C28B]/28 bg-[#19101E]/88 px-6 py-6 text-center shadow-[0_20px_50px_-20px_rgba(0,0,0,0.75)] backdrop-blur-sm sm:px-9 sm:py-7">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#E6C28B] uppercase">
            <Flame className="h-3.5 w-3.5" />
            <span>Illuminated Wish</span>
          </div>
          <h4 className="mt-2 font-serif text-2xl font-medium text-[#FFF6EE] sm:text-3xl">
            {activeWish.title}
          </h4>
          <p className="mt-2.5 text-sm leading-relaxed text-[#E5D5CE]/85 sm:text-base">
            {activeWish.detail}
          </p>
        </div>
      )}

      {/* Release Your Own Lantern Inline Composer */}
      <div className="mt-8 text-center">
        {!showComposer ? (
          <button
            type="button"
            onClick={() => setShowComposer(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#E6C28B]/35 bg-white/[0.06] px-5 py-2.5 text-xs font-medium tracking-wide text-[#F9E3C6] transition-all hover:bg-[#E6C28B]/15"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Release Your Own {targetYear} Lantern</span>
          </button>
        ) : (
          <form
            onSubmit={handleCreateLantern}
            className="mx-auto max-w-md rounded-3xl border border-[#E6C28B]/30 bg-[#1B1120]/90 p-5 text-left backdrop-blur-sm"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-[#E6C28B] uppercase">
              Add a New Lantern Wish
            </p>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Wish title (e.g. Learn piano together)"
              maxLength={60}
              className="mt-3 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#FFF6EE] placeholder:text-white/35 focus:border-[#E6C28B]/60 focus:outline-none"
            />
            <textarea
              value={newDetail}
              onChange={(e) => setNewDetail(e.target.value)}
              placeholder="Add a short note or promise for 2027..."
              rows={2}
              maxLength={180}
              className="mt-2.5 w-full resize-none rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-[#FFF6EE] placeholder:text-white/35 focus:border-[#E6C28B]/60 focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-full px-4 py-1.5 text-xs text-[#DFCFC9]/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E6C28B] px-4 py-1.5 text-xs font-semibold text-[#24111D] transition-colors hover:bg-[#f0d1a0]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Light &amp; Release</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

