import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  EyeOff,
  Share2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ConstellationCanvas } from './components/ConstellationCanvas';
import { CountdownHero } from './components/CountdownHero';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EnvelopeReveal } from './components/EnvelopeReveal';
import { FireworksCanvas, type CustomBurstPoint } from './components/FireworksCanvas';
import { MemoryGallery } from './components/MemoryGallery';
import { MusicPlayerPill } from './components/MusicPlayerPill';
import { SkyLanterns } from './components/SkyLanterns';
import { ToastLetter } from './components/ToastLetter';
import { buildShareUrlWithReport, hydrateWishFromUrl } from './data/presets';
import type { LanternWish, MemoryChapter, WishConfig } from './types/wish';
import { HAPTICS, triggerHaptic } from './utils/haptics';

const STORAGE_DRAFT_KEY = 'newyear_2027_keepsake_draft_v4';

export function App() {
  const initialHydration = useMemo(() => hydrateWishFromUrl(), []);

  const [config, setConfig] = useState<WishConfig>(() => {
    const hasUrlState =
      window.location.search.includes('w=') || window.location.search.includes('to=');
    if (hasUrlState) return initialHydration.config;
    try {
      const saved = window.localStorage.getItem(STORAGE_DRAFT_KEY);
      if (saved) {
        return { ...initialHydration.config, ...(JSON.parse(saved) as Partial<WishConfig>) };
      }
    } catch {
      // Ignore storage read issues
    }
    return initialHydration.config;
  });

  const [entered, setEntered] = useState(false);
  const [isRecipientPreview, setIsRecipientPreview] = useState(initialHydration.isPreview);
  const [studioOpenedPreview, setStudioOpenedPreview] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [midnightMode, setMidnightMode] = useState(false);
  const [toastCelebration, setToastCelebration] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const [fireworksBurstKey, setFireworksBurstKey] = useState(0);
  const [customBurst, setCustomBurst] = useState<CustomBurstPoint | null>(null);
  const [scrollNightMix, setScrollNightMix] = useState(0);
  const [copiedQuick, setCopiedQuick] = useState(false);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (initialHydration.isPreview) return;
    try {
      const serializable = {
        ...config,
        customAudioUrl: config.customAudioUrl?.startsWith('blob:')
          ? undefined
          : config.customAudioUrl,
        memories: config.memories.map((m) => ({
          ...m,
          imageUrl: m.imageUrl?.startsWith('blob:') ? undefined : m.imageUrl,
        })),
      };
      window.localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors
    }
  }, [config, initialHydration.isPreview]);

  useEffect(() => {
    void soundEngine.detectLocalSlot();
    if (config.customAudioUrl && /^https?:\/\//i.test(config.customAudioUrl)) {
      void soundEngine.setCustomUrl(config.customAudioUrl, config.customAudioLabel);
    }
  }, [config.customAudioUrl, config.customAudioLabel]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollNightMix(0);
        return;
      }
      const progress = window.scrollY / docHeight;
      const mix = Math.max(0, Math.min(1, (progress - 0.38) / 0.24));
      setScrollNightMix(mix);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [entered]);

  useEffect(() => {
    document.body.style.overflow = entered ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [entered]);

  const effectiveNightMix = midnightMode ? Math.max(scrollNightMix, 0.92) : scrollNightMix;

  const handleUnlockAudio = (withSound: boolean) => {
    if (withSound) {
      soundEngine.playSealBreak();
      void soundEngine.startMusic();
    }
  };

  const handleEnvelopeOpen = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setEntered(true);
  };

  const handleToggleMidnight = () => {
    const next = !midnightMode;
    setMidnightMode(next);
    if (next) {
      setFireworksBurstKey((k) => k + 1);
    }
  };

  const handleSpawnFireworkAt = (x: number, y: number) => {
    setCustomBurst({ x, y, key: Date.now() + Math.random(), kind: 'firework' });
  };

  const handleGlobalTapEffect = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, label, a, svg')) return;
    soundEngine.duckForInteraction();
    triggerHaptic(HAPTICS.tap);
    setCustomBurst({ x: e.clientX, y: e.clientY, key: Date.now() + Math.random(), kind: 'tap' });
  };

  const handleAddLantern = (wish: LanternWish) => {
    setConfig((prev) => ({
      ...prev,
      lanterns: [...prev.lanterns, wish],
    }));
  };

  const handleUpdateMemories = (memories: MemoryChapter[]) => {
    setConfig((prev) => ({
      ...prev,
      memories,
    }));
  };

  const handleQuickShare = async () => {
    const report = buildShareUrlWithReport(config, true);
    if (report.skippedPhotosCount > 0 || report.skippedLocalAudio) {
      setDrawerOpen(true);
    }
    try {
      await navigator.clipboard.writeText(report.url);
      setCopiedQuick(true);
      window.setTimeout(() => setCopiedQuick(false), 2200);
    } catch {
      setDrawerOpen(true);
    }
  };

  return (
    <div className="relative min-h-screen">
      <AmbientBackdrop nightMix={effectiveNightMix} />

      <FireworksCanvas
        burstKey={fireworksBurstKey}
        continuous={midnightMode || toastCelebration}
        customBurst={customBurst}
      />

      {!entered && (
        <EnvelopeReveal
          recipientName={config.recipientName}
          senderName={config.senderName}
          targetYear={config.targetYear}
          onUnlockAudio={handleUnlockAudio}
          onEnter={handleEnvelopeOpen}
        />
      )}

      {entered && (
        <header className="fixed right-4 top-4 z-40 flex items-center gap-2 sm:right-6 sm:top-6">
          {!isRecipientPreview ? (
            <>
              <button
                type="button"
                onClick={handleQuickShare}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-all ${
                  effectiveNightMix > 0.5
                    ? 'border-[#E6C28B]/30 bg-[#180F1D]/80 text-[#F9E3C6] hover:bg-[#180F1D]'
                    : 'border-[#C88A6B]/30 bg-[#FFFDFB]/90 text-[#6B213A] shadow-sm hover:bg-[#FFFDFB]'
                }`}
              >
                {copiedQuick ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-md transition-all ${
                  effectiveNightMix > 0.5
                    ? 'border-[#E6C28B]/40 bg-[#E6C28B] text-[#24111D] shadow-lg hover:bg-[#f0d1a0]'
                    : 'border-[#6B213A]/20 bg-[#6B213A] text-[#FFFDFB] shadow-sm hover:bg-[#52162A]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Personalize &amp; Send</span>
              </button>
            </>
          ) : (
            studioOpenedPreview && (
              <button
                type="button"
                onClick={() => {
                  setIsRecipientPreview(false);
                  setStudioOpenedPreview(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C88A6B]/40 bg-[#FFFDFB]/90 px-4 py-2 text-xs font-medium text-[#6B213A] shadow-sm backdrop-blur-md hover:bg-[#FFFDFB]"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Exit Preview</span>
              </button>
            )
          )}
        </header>
      )}

      <main
        onClick={handleGlobalTapEffect}
        className={`relative z-10 transition-opacity duration-700 ${
          entered ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <CountdownHero
          config={config}
          midnightMode={midnightMode}
          onToggleMidnight={handleToggleMidnight}
          onSpawnFireworkAt={handleSpawnFireworkAt}
        />

        <ConstellationCanvas
          recipientName={config.recipientName}
          constellationTag={config.constellationTag}
          shape={config.constellationShape}
          nightMix={effectiveNightMix}
          onCompleteCelebration={() => setFireworksBurstKey((k) => k + 1)}
        />

        <MemoryGallery
          config={config}
          nightMix={effectiveNightMix}
          isPreview={isRecipientPreview}
          onUpdateMemories={handleUpdateMemories}
        />

        <SkyLanterns
          lanterns={config.lanterns}
          targetYear={config.targetYear}
          onAddLantern={handleAddLantern}
        />

        <ToastLetter
          config={config}
          onRaiseToast={() => {
            setFireworksBurstKey((k) => k + 1);
            setToastCelebration(true);
            if (toastTimerRef.current !== null) {
              window.clearTimeout(toastTimerRef.current);
            }
            toastTimerRef.current = window.setTimeout(() => {
              setToastCelebration(false);
              toastTimerRef.current = null;
            }, 6500);
          }}
          onSpawnFireworkAt={handleSpawnFireworkAt}
        />

        <footer className="relative z-10 border-t border-white/10 px-5 pb-24 pt-8 text-center text-xs text-[#DFCFC9]/65 sm:pb-12">
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-3 sm:flex-row">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#E6C28B]" />
              <span>
                From {config.senderName} to {config.recipientName} — {config.targetYear}
              </span>
            </span>

            {isRecipientPreview && (
              <button
                type="button"
                onClick={() => {
                  setIsRecipientPreview(false);
                  setDrawerOpen(true);
                }}
                className="text-[#E6C28B] underline decoration-[#E6C28B]/40 underline-offset-4 hover:text-[#f4d8ab]"
              >
                Create your own New Year wish
              </button>
            )}
          </div>
        </footer>
      </main>

      {entered && <MusicPlayerPill nightMix={effectiveNightMix} />}

      <CustomizeDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        config={config}
        onChange={setConfig}
        onEnterPreview={() => {
          setIsRecipientPreview(true);
          setStudioOpenedPreview(true);
        }}
      />
    </div>
  );
}

export default App;
