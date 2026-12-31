export interface TrackInfo {
  id: number;
  title: string;
  subtitle: string;
  bpm: number;
}

export const BUILTIN_TRACKS: TrackInfo[] = [
  {
    id: 0,
    title: 'Warm Felt Piano',
    subtitle: 'Soft Acoustic Ballad',
    bpm: 62,
  },
  {
    id: 1,
    title: 'Starlight Ambient Pad',
    subtitle: 'Velvet Evening Chords',
    bpm: 54,
  },
];

export interface AudioEngineState {
  isPlaying: boolean;
  isMuted: boolean;
  trackIndex: number;
  sourceMode: 'builtin' | 'local-slot' | 'custom';
  trackTitle: string;
  trackSubtitle: string;
  hasLocalSlot: boolean;
}

type Listener = (state: AudioEngineState) => void;

interface FeltStep {
  bass?: number;
  chord?: number[];
  piano?: number;
  vel?: number;
  dur?: number;
}

const FELT_PIANO_STEPS: FeltStep[] = [
  { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63], piano: 392.0, vel: 0.65, dur: 1.6 },
  { piano: 261.63, vel: 0.42, dur: 1.1 },
  { piano: 329.63, vel: 0.48, dur: 1.2 },
  { piano: 392.0, vel: 0.52, dur: 1.4 },
  { piano: 440.0, vel: 0.58, dur: 1.8 },
  { piano: 329.63, vel: 0.4, dur: 1.1 },
  { piano: 392.0, vel: 0.45, dur: 1.2 },
  { piano: 261.63, vel: 0.36, dur: 1.1 },
  { bass: 82.41, chord: [164.81, 196.0, 261.63, 293.66], piano: 392.0, vel: 0.6, dur: 1.6 },
  { piano: 261.63, vel: 0.4, dur: 1.0 },
  { piano: 293.66, vel: 0.46, dur: 1.2 },
  { piano: 392.0, vel: 0.52, dur: 1.4 },
  { piano: 349.23, vel: 0.55, dur: 1.7 },
  { piano: 293.66, vel: 0.42, dur: 1.1 },
  { piano: 329.63, vel: 0.45, dur: 1.2 },
  { piano: 261.63, vel: 0.38, dur: 1.1 },
];

const AMBIENT_STEPS: FeltStep[] = [
  { bass: 87.31, chord: [174.61, 261.63, 329.63, 392.0], piano: 523.25, vel: 0.38, dur: 2.2 },
  {},
  { piano: 392.0, vel: 0.3, dur: 1.8 },
  {},
  { piano: 440.0, vel: 0.34, dur: 2.1 },
  {},
  {},
  {},
];

const SOFT_STAR_CHIMES = [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0];
const DEFAULT_SONG_PATH = '/audio/song.mp3';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;

  private customAudioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private hasLocalSlot = true;
  private localSlotChecked = false;

  private isPlaying = false;
  private isMuted = false;
  private trackIndex = 0;
  private sourceMode: AudioEngineState['sourceMode'] = 'local-slot';
  private customTitle = 'O Karam Khudaya Hai';
  private customUrl = DEFAULT_SONG_PATH;

  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  private isDucked = false;
  private duckRestoreTimer: number | null = null;
  private volumeRampTimer: number | null = null;
  private currentElementVol = 0.78;
  private readonly normalElementVol = 0.78;
  private readonly duckedElementVol = 0.32;

  private listeners = new Set<Listener>();

  constructor() {
    if (typeof window !== 'undefined') {
      this.customAudioEl = new Audio(DEFAULT_SONG_PATH);
      this.customAudioEl.loop = true;
      this.customAudioEl.preload = 'auto';
      this.customAudioEl.volume = 0.78;
      this.customAudioEl.addEventListener('error', () => {
        this.hasLocalSlot = false;
        this.sourceMode = 'builtin';
        this.customUrl = '';
        if (this.isPlaying) {
          this.startScheduler();
        }
        this.emit();
      });
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AudioEngineState {
    if (this.sourceMode === 'local-slot') {
      return {
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        trackIndex: this.trackIndex,
        sourceMode: 'local-slot',
        trackTitle: 'O Karam Khudaya Hai',
        trackSubtitle: 'Dedicated Song',
        hasLocalSlot: this.hasLocalSlot,
      };
    }

    if (this.sourceMode === 'custom') {
      return {
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        trackIndex: this.trackIndex,
        sourceMode: 'custom',
        trackTitle: this.customTitle || 'Custom Song',
        trackSubtitle: 'Custom Soundtrack',
        hasLocalSlot: this.hasLocalSlot,
      };
    }

    const active = BUILTIN_TRACKS[this.trackIndex] ?? BUILTIN_TRACKS[0];
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      trackIndex: this.trackIndex,
      sourceMode: 'builtin',
      trackTitle: active.title,
      trackSubtitle: active.subtitle,
      hasLocalSlot: this.hasLocalSlot,
    };
  }

  private emit() {
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Gentle master limiter prevents any clipping/distortion ("voice fatna")
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.25;
      this.compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.42;
      this.masterGain.connect(this.compressor);

      this.warmthFilter = this.ctx.createBiquadFilter();
      this.warmthFilter.type = 'lowpass';
      this.warmthFilter.frequency.value = 1050;
      this.warmthFilter.Q.value = 0.4;
      this.warmthFilter.connect(this.masterGain);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.65;
      this.dryGain.connect(this.warmthFilter);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.28;

      this.convolver = this.ctx.createConvolver();
      this.convolver.normalize = true;
      this.convolver.buffer = this.createReverbImpulse(this.ctx, 2.2, 3.0);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.warmthFilter);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createReverbImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const channelData = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        // Normalized low-amplitude impulse avoids reverb overload clipping
        const white = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * 0.045;
        prev = prev * 0.72 + white * 0.28;
        channelData[i] = prev;
      }
    }
    return impulse;
  }

  public async detectLocalSlot(): Promise<boolean> {
    if (this.localSlotChecked) return this.hasLocalSlot;
    this.localSlotChecked = true;
    try {
      const res = await fetch(DEFAULT_SONG_PATH, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.startsWith('audio/')) {
        this.hasLocalSlot = true;
        if (!this.customUrl || this.sourceMode === 'local-slot') {
          this.sourceMode = 'local-slot';
          this.customUrl = DEFAULT_SONG_PATH;
          this.customTitle = 'O Karam Khudaya Hai';
          this.emit();
        }
        return true;
      }
      this.hasLocalSlot = false;
      if (this.sourceMode === 'local-slot') {
        this.sourceMode = 'builtin';
        this.customUrl = '';
        this.emit();
      }
    } catch {
      this.hasLocalSlot = false;
    }
    return this.hasLocalSlot;
  }

  public async startMusic(): Promise<void> {
    this.ensureContext();
    if (this.sourceMode !== 'builtin' && this.customUrl) {
      await this.playCustomElement(this.customUrl);
      return;
    }

    this.stopCustomElement();
    this.isPlaying = true;
    this.startScheduler();
    this.emit();
  }

  public togglePlay(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      void this.startMusic();
    }
  }

  public pause(): void {
    this.isPlaying = false;
    this.stopScheduler();
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    this.emit();
  }

  public toggleMute(): void {
    this.isMuted = !this.isMuted;
    const ctx = this.ctx;
    if (ctx && this.masterGain) {
      const target = this.isMuted ? 0 : this.isDucked ? 0.18 : 0.42;
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.06);
    }
    if (this.customAudioEl) {
      this.customAudioEl.muted = this.isMuted;
    }
    this.emit();
  }

  /**
   * Smoothly lowers music volume during screen interaction, then restores gently.
   */
  public duckForInteraction(): void {
    if (!this.isPlaying || this.isMuted) return;

    this.isDucked = true;
    this.rampVolume(this.duckedElementVol, 0.18);

    if (this.duckRestoreTimer !== null) {
      window.clearTimeout(this.duckRestoreTimer);
    }
    this.duckRestoreTimer = window.setTimeout(() => {
      this.isDucked = false;
      this.rampVolume(this.normalElementVol, 0.42);
      this.duckRestoreTimer = null;
    }, 2200);
  }

  private rampVolume(targetElVol: number, targetSynthGain: number): void {
    if (this.ctx && this.masterGain && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(targetSynthGain, this.ctx.currentTime, 0.18);
    }
    if (!this.customAudioEl) return;

    if (this.volumeRampTimer !== null) {
      window.clearInterval(this.volumeRampTimer);
    }
    const el = this.customAudioEl;
    this.volumeRampTimer = window.setInterval(() => {
      const diff = targetElVol - this.currentElementVol;
      if (Math.abs(diff) < 0.02) {
        this.currentElementVol = targetElVol;
        try {
          el.volume = targetElVol;
        } catch {
          // Ignore on read-only mobile volume devices
        }
        if (this.volumeRampTimer !== null) {
          window.clearInterval(this.volumeRampTimer);
          this.volumeRampTimer = null;
        }
        return;
      }
      this.currentElementVol += diff * 0.25;
      try {
        el.volume = Math.max(0, Math.min(1, this.currentElementVol));
      } catch {
        // Ignore on read-only mobile volume devices
      }
    }, 45);
  }

  public nextTrack(): void {
    if (this.sourceMode === 'local-slot') {
      this.stopCustomElement();
      this.sourceMode = 'builtin';
      this.trackIndex = 0;
    } else if (this.sourceMode === 'builtin' && this.trackIndex < BUILTIN_TRACKS.length - 1) {
      this.trackIndex += 1;
    } else if (this.hasLocalSlot) {
      this.stopScheduler();
      this.sourceMode = 'local-slot';
      this.customUrl = DEFAULT_SONG_PATH;
      this.customTitle = 'O Karam Khudaya Hai';
      if (this.isPlaying) {
        void this.playCustomElement(DEFAULT_SONG_PATH);
      }
      this.emit();
      return;
    } else {
      this.trackIndex = (this.trackIndex + 1) % BUILTIN_TRACKS.length;
    }

    this.currentStep = 0;
    if (this.isPlaying) {
      this.stopScheduler();
      this.startScheduler();
    }
    this.emit();
  }

  public selectDefaultSong(): void {
    if (!this.hasLocalSlot) return;
    this.stopScheduler();
    this.sourceMode = 'local-slot';
    this.customUrl = DEFAULT_SONG_PATH;
    this.customTitle = 'O Karam Khudaya Hai';
    if (this.isPlaying) {
      void this.playCustomElement(DEFAULT_SONG_PATH);
    }
    this.emit();
  }

  public selectBuiltinTrack(index: number): void {
    this.stopCustomElement();
    this.sourceMode = 'builtin';
    this.trackIndex = index % BUILTIN_TRACKS.length;
    this.currentStep = 0;
    if (this.isPlaying) {
      this.stopScheduler();
      this.startScheduler();
    }
    this.emit();
  }

  public async setCustomFile(file: File): Promise<void> {
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    const objUrl = URL.createObjectURL(file);
    this.customObjectUrl = objUrl;
    this.customUrl = objUrl;
    this.customTitle = file.name.replace(/\.[^/.]+$/, '');
    this.sourceMode = 'custom';
    this.stopScheduler();
    await this.playCustomElement(objUrl);
  }

  public async setCustomUrl(url: string, label?: string): Promise<void> {
    if (!url.trim()) {
      if (this.hasLocalSlot) {
        this.selectDefaultSong();
      } else {
        this.sourceMode = 'builtin';
        this.customUrl = '';
        this.customTitle = '';
        this.stopCustomElement();
        if (this.isPlaying) this.startScheduler();
        this.emit();
      }
      return;
    }
    this.customUrl = url.trim();
    this.customTitle = label || 'Custom Soundtrack';
    this.sourceMode = 'custom';
    this.stopScheduler();
    if (this.isPlaying) {
      await this.playCustomElement(this.customUrl);
    } else {
      this.emit();
    }
  }

  private async playCustomElement(url: string): Promise<void> {
    this.stopScheduler();
    if (!this.customAudioEl) {
      this.customAudioEl = new Audio();
      this.customAudioEl.loop = true;
      this.customAudioEl.addEventListener('error', () => {
        this.sourceMode = 'builtin';
        this.isPlaying = true;
        this.startScheduler();
        this.emit();
      });
    }
    let resolvedUrl = url;
    try {
      resolvedUrl = new URL(url, window.location.origin).href;
    } catch {
      resolvedUrl = url;
    }
    if (this.customAudioEl.src !== resolvedUrl) {
      this.customAudioEl.src = url;
    }
    this.customAudioEl.muted = this.isMuted;
    this.customAudioEl.volume = 0.78;
    try {
      await this.customAudioEl.play();
      this.isPlaying = true;
    } catch {
      this.sourceMode = 'builtin';
      this.isPlaying = true;
      this.startScheduler();
    }
    this.emit();
  }

  private stopCustomElement(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
  }

  private startScheduler(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopScheduler();
    this.nextStepTime = ctx.currentTime + 0.08;

    const scheduleAheadTime = 0.2;
    const lookaheadMs = 55;

    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlaying || this.sourceMode !== 'builtin') return;
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadTime) {
        this.scheduleCurrentStep(this.nextStepTime);
        const active = BUILTIN_TRACKS[this.trackIndex] ?? BUILTIN_TRACKS[0];
        const stepDuration = 60 / active.bpm / 2;
        this.nextStepTime += stepDuration;
      }
    }, lookaheadMs);
  }

  private stopScheduler(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleCurrentStep(time: number): void {
    const sequence = this.trackIndex === 0 ? FELT_PIANO_STEPS : AMBIENT_STEPS;
    const step = sequence[this.currentStep % sequence.length];
    this.currentStep = (this.currentStep + 1) % sequence.length;

    const humanize = (Math.random() - 0.5) * 0.014;
    const t = Math.max(this.ctx?.currentTime ?? time, time + humanize);

    if (step.bass) {
      this.playWarmSubBass(step.bass, t, 3.6);
    }
    if (step.chord) {
      this.playVelvetRhodesPad(step.chord, t, 3.8);
    }
    if (step.piano) {
      const peak = (step.vel ?? 0.5) * 0.14;
      this.playSoftFeltPiano(step.piano, t, step.dur ?? 1.4, peak);
    }
  }

  private routeVoice(node: AudioNode): void {
    if (this.dryGain) node.connect(this.dryGain);
    if (this.convolver) node.connect(this.convolver);
  }

  private playSoftFeltPiano(freq: number, time: number, dur: number, peakGain: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, time);
    filter.frequency.exponentialRampToValueAtTime(240, time + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.028);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, time);

    const warmOver = ctx.createOscillator();
    warmOver.type = 'triangle';
    warmOver.frequency.setValueAtTime(freq * 2, time);
    const overGain = ctx.createGain();
    overGain.gain.value = 0.09;

    fundamental.connect(filter);
    warmOver.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    this.routeVoice(env);

    fundamental.start(time);
    warmOver.start(time);
    fundamental.stop(time + dur + 0.08);
    warmOver.stop(time + dur + 0.08);
  }

  private playWarmSubBass(freq: number, time: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.11, time + 0.12);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(env);
    if (this.dryGain) env.connect(this.dryGain);
    osc.start(time);
    osc.stop(time + dur + 0.08);
  }

  private playVelvetRhodesPad(freqs: number[], time: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.055, time + 1.1);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    filter.connect(env);
    this.routeVoice(env);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 5, time);

      const perVoice = ctx.createGain();
      perVoice.gain.value = 1 / freqs.length;
      osc.connect(perVoice);
      perVoice.connect(filter);

      osc.start(time);
      osc.stop(time + dur + 0.12);
    });
  }

  // Clean non-clipping tactile SFX
  public playSealBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
      this.playSoftFeltPiano(freq, now + idx * 0.07, 1.5, 0.055);
    });
  }

  public playStarNote(stepIdx: number): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const note = SOFT_STAR_CHIMES[stepIdx % SOFT_STAR_CHIMES.length];
    this.playSoftFeltPiano(note, ctx.currentTime, 1.1, 0.07);
  }

  public playConstellationComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    [349.23, 440.0, 523.25, 698.46].forEach((f, i) => {
      this.playSoftFeltPiano(f, now + i * 0.09, 1.8, 0.065);
    });
  }

  public playLanternLaunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    this.playSoftFeltPiano(392.0, now, 1.2, 0.055);
    this.playSoftFeltPiano(587.33, now + 0.12, 1.5, 0.05);
  }

  public playFireworkBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(92, now);
    thump.frequency.exponentialRampToValueAtTime(34, now + 0.22);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.08, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    thump.connect(thumpGain);
    if (this.dryGain) thumpGain.connect(this.dryGain);
    thump.start(now);
    thump.stop(now + 0.26);
  }
}

export const soundEngine = new SoundEngine();
