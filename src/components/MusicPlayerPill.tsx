import { useEffect, useState } from 'react';
import { Music, Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { soundEngine, type AudioEngineState } from '../audio/soundEngine';

interface MusicPlayerPillProps {
  nightMix: number;
}

export function MusicPlayerPill({ nightMix }: MusicPlayerPillProps) {
  const [audioState, setAudioState] = useState<AudioEngineState>(() =>
    soundEngine.getState()
  );

  useEffect(() => {
    const unsub = soundEngine.subscribe(setAudioState);
    return unsub;
  }, []);

  const isDark = nightMix > 0.45;

  return (
    <div
      className={`fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border px-3 py-2 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.3)] backdrop-blur-md transition-colors duration-500 sm:bottom-6 sm:left-6 sm:gap-3 sm:px-3.5 ${
        isDark
          ? 'border-[#E6C28B]/28 bg-[#180F1D]/85 text-[#FFF6EE]'
          : 'border-[#C88A6B]/30 bg-[#FFFDFB]/92 text-[#32121D]'
      }`}
    >
      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={() => soundEngine.togglePlay()}
        aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
          isDark
            ? 'bg-[#E6C28B] text-[#24111D] hover:bg-[#f0d1a0]'
            : 'bg-[#6B213A] text-[#FFFDFB] hover:bg-[#52162A]'
        }`}
      >
        {audioState.isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="ml-0.5 h-4 w-4" />
        )}
      </button>

      {/* Track Metadata & Equalizer */}
      <div className="min-w-0 pr-1">
        <div className="flex items-center gap-2">
          {audioState.isPlaying && !audioState.isMuted ? (
            <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              <span className="eq-bar-1 h-full w-[2px] origin-bottom rounded-full bg-[#C88A6B]" />
              <span className="eq-bar-2 h-full w-[2px] origin-bottom rounded-full bg-[#C88A6B]" />
              <span className="eq-bar-3 h-full w-[2px] origin-bottom rounded-full bg-[#C88A6B]" />
              <span className="eq-bar-4 h-full w-[2px] origin-bottom rounded-full bg-[#C88A6B]" />
            </div>
          ) : (
            <Music className="h-3 w-3 shrink-0 text-[#C88A6B]" />
          )}
          <p className="truncate text-xs font-semibold leading-tight">
            {audioState.trackTitle}
          </p>
        </div>
        <p
          className={`truncate text-[10px] leading-tight ${
            isDark ? 'text-[#DFCFC9]/65' : 'text-[#7A5A58]'
          }`}
        >
          {audioState.trackSubtitle}
        </p>
      </div>

      {/* Switch Built-in Track */}
      <button
        type="button"
        onClick={() => soundEngine.nextTrack()}
        title="Switch soundtrack"
        aria-label="Switch soundtrack"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          isDark ? 'hover:bg-white/10 text-[#DFCFC9]' : 'hover:bg-[#FAF2EC] text-[#6B213A]'
        }`}
      >
        <SkipForward className="h-3.5 w-3.5" />
      </button>

      {/* Mute / Unmute */}
      <button
        type="button"
        onClick={() => soundEngine.toggleMute()}
        aria-label={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          isDark ? 'hover:bg-white/10 text-[#DFCFC9]' : 'hover:bg-[#FAF2EC] text-[#6B213A]'
        }`}
      >
        {audioState.isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-[#D86A80]" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}

