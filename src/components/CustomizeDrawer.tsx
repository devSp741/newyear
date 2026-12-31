import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  Feather,
  Flame,
  Heart,
  Home,
  Images,
  Link,
  Music,
  Plus,
  Send,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  PRESET_CONFIGS,
  PRESET_LABELS,
  buildShareUrlWithReport,
} from '../data/presets';
import type {
  ConstellationShape,
  MemoryChapter,
  PresetMode,
  WishConfig,
} from '../types/wish';
import { BUILTIN_TRACKS, soundEngine, type AudioEngineState } from '../audio/soundEngine';
import { compressImageFile } from '../utils/imageCompress';

interface CustomizeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: WishConfig;
  onChange: (next: WishConfig) => void;
  onEnterPreview: () => void;
}

type TabKey = 'basics' | 'letter' | 'memories';

export function CustomizeDrawer({
  isOpen,
  onClose,
  config,
  onChange,
  onEnterPreview,
}: CustomizeDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('basics');
  const [copied, setCopied] = useState(false);
  const [audioState, setAudioState] = useState<AudioEngineState>(() =>
    soundEngine.getState()
  );
  const [customUrlInput, setCustomUrlInput] = useState(config.customAudioUrl ?? '');

  useEffect(() => {
    const unsub = soundEngine.subscribe(setAudioState);
    return unsub;
  }, []);

  const shareReport = useMemo(
    () => buildShareUrlWithReport(config, true),
    [config]
  );

  if (!isOpen) return null;

  const handlePresetSwitch = (preset: PresetMode) => {
    const template = PRESET_CONFIGS[preset];
    onChange({
      ...template,
      customAudioUrl: config.customAudioUrl,
      customAudioLabel: config.customAudioLabel,
    });
  };

  const handleCopyShareLink = async () => {
    const shareUrl = shareReport.url;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt('Copy your personalized New Year link:', shareUrl);
    }
  };

  const handleWhatsAppShare = () => {
    const shareUrl = shareReport.url;
    const msg = `Happy New Year ${config.targetYear}, ${config.recipientName}! ${config.senderName} ne aapke liye ek khaas New Year keepsake bheja hai:\n${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange({
      ...config,
      customAudioUrl: 'blob:local',
      customAudioLabel: file.name.replace(/\.[^/.]+$/, ''),
    });
    void soundEngine.setCustomFile(file);
  };

  const handleApplyAudioUrl = () => {
    onChange({
      ...config,
      customAudioUrl: customUrlInput.trim() || undefined,
      customAudioLabel: customUrlInput.trim() ? 'Custom Soundtrack' : undefined,
    });
    void soundEngine.setCustomUrl(customUrlInput, 'Custom Soundtrack');
  };

  const updateMemory = (idx: number, patch: Partial<MemoryChapter>) => {
    const nextMemories = config.memories.map((m, i) =>
      i === idx ? { ...m, ...patch } : m
    );
    onChange({ ...config, memories: nextMemories });
  };

  const handleMemoryPhotoUpload = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      updateMemory(idx, { imageUrl: compressed });
    } catch {
      const objUrl = URL.createObjectURL(file);
      updateMemory(idx, { imageUrl: objUrl });
    }
  };

  const addMemory = () => {
    const next: MemoryChapter = {
      id: `mem-${Date.now()}`,
      caption: 'A quiet favourite moment.',
      palette: 'rose',
    };
    onChange({ ...config, memories: [...config.memories, next] });
  };

  const removeMemory = (idx: number) => {
    if (config.memories.length <= 1) return;
    onChange({
      ...config,
      memories: config.memories.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#180C15]/55 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-[#FFFDFB] text-[#32121D] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C88A6B]/22 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-[#7A203E] uppercase">
              Keepsake Studio
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#32121D]">
              Personalize &amp; Send
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize studio"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C88A6B]/30 text-[#6B213A] transition-colors hover:bg-[#FAF2EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1 border-b border-[#C88A6B]/18 bg-[#FAF2EC]/65 px-4 py-2 sm:px-6">
          {[
            { id: 'basics' as TabKey, label: 'Basics & Song', icon: Music },
            { id: 'letter' as TabKey, label: 'Note & Wishes', icon: Feather },
            { id: 'memories' as TabKey, label: 'Photos', icon: Images },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#6B213A] text-[#FFFDFB] shadow-xs'
                    : 'text-[#6A4A48] hover:bg-[#FFFDFB] hover:text-[#32121D]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {activeTab === 'basics' && (
            <>
              {/* Relationship Preset Cards */}
              <div>
                <label className="text-[11px] font-semibold tracking-[0.18em] text-[#7A203E] uppercase">
                  Relationship Preset
                </label>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {(['partner', 'friend', 'family'] as PresetMode[]).map((mode) => {
                    const active = config.preset === mode;
                    const Icon = mode === 'partner' ? Heart : mode === 'friend' ? Users : Home;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handlePresetSwitch(mode)}
                        className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#6B213A] bg-[#FAF2EC] shadow-xs'
                            : 'border-[#C88A6B]/25 bg-white hover:border-[#C88A6B]/55'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#6B213A]' : 'text-[#C88A6B]'}`}
                        />
                        <span className="mt-2 text-xs font-semibold text-[#32121D]">
                          {PRESET_LABELS[mode].title}
                        </span>
                        <span className="mt-0.5 text-[11px] leading-snug text-[#7A5A58]">
                          {PRESET_LABELS[mode].subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Names & Year */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#5C3A38]">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={config.recipientName}
                    onChange={(e) =>
                      onChange({ ...config, recipientName: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm text-[#32121D] focus:border-[#6B213A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5C3A38]">
                    Your Name (Sender)
                  </label>
                  <input
                    type="text"
                    value={config.senderName}
                    onChange={(e) => onChange({ ...config, senderName: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm text-[#32121D] focus:border-[#6B213A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Constellation Shape */}
              <div>
                <label className="text-xs font-semibold text-[#5C3A38]">
                  Constellation Shape
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'heart', label: 'Heart', icon: Heart },
                      { id: 'starburst', label: 'Starburst', icon: Sparkles },
                      { id: 'crescent', label: 'Crescent', icon: Star },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = config.constellationShape === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            constellationShape: item.id as ConstellationShape,
                          })
                        }
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#6B213A] bg-[#6B213A] text-white'
                            : 'border-[#C88A6B]/30 bg-white text-[#5C3A38] hover:bg-[#FAF2EC]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Soundtrack / Song Studio */}
              <div className="rounded-2xl border border-[#C88A6B]/25 bg-[#FAF2EC]/55 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B213A]">
                    <Music className="h-3.5 w-3.5 text-[#C88A6B]" />
                    <span>Background Song</span>
                  </span>
                  <span className="text-[11px] text-[#7A5A58]">
                    {audioState.isPlaying ? 'Playing' : 'Paused'}
                  </span>
                </div>

                {/* Default & Built-in Soundtracks */}
                <div className="mt-3 space-y-2">
                  {audioState.hasLocalSlot && (
                    <button
                      type="button"
                      onClick={() => {
                        onChange({
                          ...config,
                          customAudioUrl: undefined,
                          customAudioLabel: undefined,
                        });
                        soundEngine.selectDefaultSong();
                        if (!audioState.isPlaying) {
                          void soundEngine.startMusic();
                        }
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        audioState.sourceMode === 'local-slot'
                          ? 'border-[#6B213A] bg-white shadow-xs'
                          : 'border-[#C88A6B]/20 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#32121D]">
                          O Karam Khudaya Hai
                        </p>
                        <p className="text-[11px] text-[#7A5A58]">
                          Included MP3 · Plays automatically for recipient
                        </p>
                      </div>
                      {audioState.sourceMode === 'local-slot' && (
                        <Check className="h-4 w-4 text-[#6B213A]" />
                      )}
                    </button>
                  )}

                  {BUILTIN_TRACKS.map((tr) => {
                    const selected =
                      audioState.sourceMode === 'builtin' &&
                      audioState.trackIndex === tr.id;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => {
                          onChange({
                            ...config,
                            customAudioUrl: undefined,
                            customAudioLabel: undefined,
                          });
                          soundEngine.selectBuiltinTrack(tr.id);
                          if (!audioState.isPlaying) {
                            void soundEngine.startMusic();
                          }
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                          selected
                            ? 'border-[#6B213A] bg-white shadow-xs'
                            : 'border-[#C88A6B]/20 bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#32121D]">
                            {tr.title}
                          </p>
                          <p className="text-[11px] text-[#7A5A58]">{tr.subtitle}</p>
                        </div>
                        {selected && <Check className="h-4 w-4 text-[#6B213A]" />}
                      </button>
                    );
                  })}
                </div>

                {/* Upload Local Song File */}
                <div className="mt-3 flex flex-col gap-2.5 border-t border-[#C88A6B]/20 pt-3">
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C88A6B]/55 bg-white px-3.5 py-2.5 text-xs font-medium text-[#6B213A] transition-colors hover:bg-[#FFFDFB]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Your Own Song (.mp3 / .wav)</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* Or Public MP3 URL */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E625D]" />
                      <input
                        type="url"
                        value={customUrlInput}
                        onChange={(e) => setCustomUrlInput(e.target.value)}
                        placeholder="Optional: Paste direct .mp3 URL"
                        className="w-full rounded-xl border border-[#C88A6B]/30 bg-white py-2 pl-8 pr-3 text-xs text-[#32121D] placeholder:text-[#9A7A76] focus:border-[#6B213A] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyAudioUrl}
                      className="rounded-xl bg-[#6B213A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#52162A]"
                    >
                      Apply
                    </button>
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#7A5A58]">
                    Tip: Agar aap apna original MP3 song{' '}
                    <code className="rounded bg-[#6B213A]/10 px-1 py-0.5 text-[10px]">
                      public/audio/song.mp3
                    </code>{' '}
                    me rakhein, to wo hamesha automatic play hoga.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'letter' && (
            <>
              <div>
                <label className="text-xs font-semibold text-[#5C3A38]">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={config.headline}
                  onChange={(e) => onChange({ ...config, headline: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm focus:border-[#6B213A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5C3A38]">
                  Letter Salutation
                </label>
                <input
                  type="text"
                  value={config.letterSalutation}
                  onChange={(e) =>
                    onChange({ ...config, letterSalutation: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm focus:border-[#6B213A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5C3A38]">
                  Personal Letter (Separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={6}
                  value={config.letterParagraphs.join('\n\n')}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      letterParagraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#6B213A] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5C3A38]">
                  Sign-Off Line
                </label>
                <input
                  type="text"
                  value={config.letterSignOff}
                  onChange={(e) =>
                    onChange({ ...config, letterSignOff: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#C88A6B]/30 bg-[#FAF2EC]/45 px-3.5 py-2.5 text-sm focus:border-[#6B213A] focus:outline-none"
                />
              </div>

              {/* Lantern Wishes */}
              <div className="border-t border-[#C88A6B]/20 pt-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B213A]">
                    <Flame className="h-3.5 w-3.5 text-[#C88A6B]" />
                    <span>2027 Lantern Wishes</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        lanterns: [
                          ...config.lanterns,
                          {
                            id: `lan-${Date.now()}`,
                            title: 'New 2027 Promise',
                            detail: 'Write a gentle wish for the coming year.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#FAF2EC] px-3 py-1 text-xs font-medium text-[#6B213A] hover:bg-[#F3DFD6]"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Wish</span>
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {config.lanterns.map((lantern, idx) => (
                    <div
                      key={lantern.id}
                      className="rounded-2xl border border-[#C88A6B]/25 bg-[#FAF2EC]/40 p-3.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={lantern.title}
                          onChange={(e) => {
                            const updated = config.lanterns.map((l, i) =>
                              i === idx ? { ...l, title: e.target.value } : l
                            );
                            onChange({ ...config, lanterns: updated });
                          }}
                          className="flex-1 rounded-lg border border-[#C88A6B]/25 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#32121D] focus:border-[#6B213A] focus:outline-none"
                        />
                        {config.lanterns.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...config,
                                lanterns: config.lanterns.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="Delete wish"
                            className="p-1.5 text-[#8E625D] hover:text-[#6B213A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={lantern.detail}
                        onChange={(e) => {
                          const updated = config.lanterns.map((l, i) =>
                            i === idx ? { ...l, detail: e.target.value } : l
                          );
                          onChange({ ...config, lanterns: updated });
                        }}
                        className="mt-2 w-full resize-none rounded-lg border border-[#C88A6B]/25 bg-white px-2.5 py-1.5 text-xs text-[#5C3A38] focus:border-[#6B213A] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'memories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#7A5A58]">
                  Add photos &amp; short 1-line captions.
                </p>
                <button
                  type="button"
                  onClick={addMemory}
                  className="inline-flex items-center gap-1 rounded-full bg-[#6B213A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#52162A]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Frame</span>
                </button>
              </div>

              {config.memories.map((memory, idx) => (
                <div
                  key={memory.id}
                  className="space-y-2.5 rounded-2xl border border-[#C88A6B]/28 bg-[#FAF2EC]/45 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-[#6B213A] uppercase">
                      Frame {idx + 1}
                    </span>
                    {config.memories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMemory(idx)}
                        aria-label="Remove photo frame"
                        className="text-[#8E625D] hover:text-[#6B213A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    value={memory.caption}
                    placeholder="Short caption..."
                    maxLength={80}
                    onChange={(e) => updateMemory(idx, { caption: e.target.value })}
                    className="w-full rounded-lg border border-[#C88A6B]/25 bg-white px-2.5 py-2 text-xs focus:border-[#6B213A] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <input
                      type="url"
                      value={memory.imageUrl?.startsWith('http') ? memory.imageUrl : ''}
                      placeholder="Optional image URL (https://...)"
                      onChange={(e) =>
                        updateMemory(idx, { imageUrl: e.target.value || undefined })
                      }
                      className="min-w-0 flex-1 rounded-lg border border-[#C88A6B]/25 bg-white px-2.5 py-1.5 text-[11px] focus:border-[#6B213A] focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#C88A6B]/35 bg-white px-3 py-1.5 text-[11px] font-medium text-[#6B213A] hover:bg-[#FAF2EC]">
                      <Upload className="h-3 w-3" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleMemoryPhotoUpload(idx, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer Share Bar */}
        <div className="border-t border-[#C88A6B]/22 bg-[#FFFDFB] px-5 py-4 sm:px-6">
          {(shareReport.skippedPhotosCount > 0 || shareReport.skippedLocalAudio) && (
            <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-900">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                {shareReport.skippedPhotosCount > 0
                  ? `${shareReport.embeddedPhotosCount} uploaded photo(s) link me include ho gayi hain; URL size limit ki wajah se ${shareReport.skippedPhotosCount} extra local photo ke liye https:// image link paste karein.`
                  : 'Local uploaded audio file URL me nahi ja sakti; default O Karam Khudaya Hai song ya https:// audio URL use karein.'}
              </span>
            </div>
          )}

          {shareReport.embeddedPhotosCount > 0 &&
            shareReport.skippedPhotosCount === 0 &&
            !shareReport.skippedLocalAudio && (
              <div className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {shareReport.embeddedPhotosCount} photo(s) + O Karam Khudaya Hai song share link me ready hai.
                </span>
              </div>
            )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnterPreview();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C88A6B]/40 px-4 py-2.5 text-xs font-medium text-[#6B213A] transition-colors hover:bg-[#FAF2EC]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#6B213A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B213A] transition-colors hover:bg-[#FAF2EC]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Wish Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#6B213A] px-4 py-2.5 text-xs font-semibold text-[#FFFDFB] shadow-sm transition-colors hover:bg-[#52162A]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Send on WhatsApp</span>
              <Send className="h-3 w-3 opacity-75" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

