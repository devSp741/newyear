export interface TrackInfo {
  id: number;
  title: string;
  subtitle: string;
  bpm: number;
}

export const BUILTIN_TRACKS: TrackInfo[] = [
  {
    id: 0,
    title: 'Karam Khudaya Mood',
    subtitle: 'G♯ Maj · Romantic Acoustic & Flute',
    bpm: 78,
  },
  {
    id: 1,
    title: 'Midnight Felt Nocturne',
    subtitle: 'C Maj9 · Celesta Waltz & Strings',
    bpm: 66,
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

interface ScheduledStep {
  bass?: number;
  arp?: number[];
  lead?: number;
  leadDuration?: number;
  pad?: number[];
}

// Track 0: Romantic Acoustic & Flute in Ab/G# Major (78 BPM, 8th-note steps)
// Echoes the heartfelt G# - C# - A#m - Fm/Eb romantic ballad progression
const KARAM_STEPS: ScheduledStep[] = [
  // Bar 1-2: Ab Major (G# Major)
  { bass: 103.83, arp: [207.65, 311.13], pad: [207.65, 261.63, 311.13, 392.0], lead: 311.13, leadDuration: 0.7 },
  { arp: [261.63] },
  { arp: [311.13], lead: 349.23, leadDuration: 0.5 },
  { arp: [415.3] },
  { arp: [311.13], lead: 415.3, leadDuration: 1.05 },
  { arp: [261.63] },
  { arp: [311.13], lead: 392.0, leadDuration: 0.45 },
  { arp: [207.65], lead: 349.23, leadDuration: 0.65 },

  // Bar 3-4: Db Major (C# Major)
  { bass: 138.59, arp: [277.18, 349.23], pad: [277.18, 349.23, 415.3, 523.25], lead: 349.23, leadDuration: 0.8 },
  { arp: [349.23] },
  { arp: [415.3], lead: 466.16, leadDuration: 0.5 },
  { arp: [554.37] },
  { arp: [415.3], lead: 415.3, leadDuration: 1.1 },
  { arp: [349.23] },
  { arp: [415.3], lead: 349.23, leadDuration: 0.5 },
  { arp: [277.18], lead: 311.13, leadDuration: 0.6 },

  // Bar 5-6: Bb Minor (A#m)
  { bass: 116.54, arp: [233.08, 349.23], pad: [233.08, 277.18, 349.23, 415.3], lead: 466.16, leadDuration: 0.7 },
  { arp: [277.18] },
  { arp: [349.23], lead: 523.25, leadDuration: 0.55 },
  { arp: [466.16] },
  { arp: [349.23], lead: 415.3, leadDuration: 1.05 },
  { arp: [277.18] },
  { arp: [349.23], lead: 392.0, leadDuration: 0.45 },
  { arp: [233.08], lead: 349.23, leadDuration: 0.65 },

  // Bar 7-8: Fm7 -> Eb Major
  { bass: 87.31, arp: [174.61, 261.63], pad: [174.61, 207.65, 261.63, 311.13], lead: 349.23, leadDuration: 0.9 },
  { arp: [207.65] },
  { arp: [261.63], lead: 311.13, leadDuration: 0.6 },
  { arp: [349.23] },
  { bass: 155.56, arp: [233.08, 311.13], pad: [196.0, 233.08, 311.13], lead: 392.0, leadDuration: 0.8 },
  { arp: [311.13] },
  { arp: [392.0], lead: 349.23, leadDuration: 0.55 },
  { arp: [233.08], lead: 311.13, leadDuration: 0.7 },
];

// Track 1: Midnight Felt Nocturne in C Major (66 BPM, 3/4 waltz)
const NOCTURNE_STEPS: ScheduledStep[] = [
  // Cmaj9
  { bass: 130.81, arp: [261.63, 329.63], pad: [261.63, 329.63, 392.0, 493.88, 587.33], lead: 659.25, leadDuration: 1.0 },
  { arp: [392.0] },
  { arp: [493.88], lead: 587.33, leadDuration: 0.7 },
  { arp: [587.33] },
  { arp: [493.88], lead: 523.25, leadDuration: 1.1 },
  { arp: [392.0] },

  // Am9
  { bass: 110.0, arp: [220.0, 329.63], pad: [220.0, 261.63, 329.63, 493.88], lead: 523.25, leadDuration: 1.0 },
  { arp: [329.63] },
  { arp: [493.88], lead: 587.33, leadDuration: 0.7 },
  { arp: [523.25] },
  { arp: [440.0], lead: 659.25, leadDuration: 1.2 },
  { arp: [329.63] },

  // Fmaj9
  { bass: 87.31, arp: [174.61, 261.63], pad: [174.61, 261.63, 329.63, 392.0], lead: 523.25, leadDuration: 0.9 },
  { arp: [329.63] },
  { arp: [392.0], lead: 493.88, leadDuration: 0.7 },
  { arp: [440.0] },
  { arp: [392.0], lead: 440.0, leadDuration: 1.1 },
  { arp: [261.63] },

  // G6 -> Gsus4
  { bass: 98.0, arp: [196.0, 293.66], pad: [196.0, 246.94, 329.63, 392.0], lead: 493.88, leadDuration: 0.9 },
  { arp: [329.63] },
  { arp: [392.0], lead: 440.0, leadDuration: 0.7 },
  { arp: [493.88] },
  { arp: [392.0], lead: 392.0, leadDuration: 1.3 },
  { arp: [293.66] },
];

const PENTATONIC_STAR_NOTES = [
  415.3, // Ab4
  466.16, // Bb4
  523.25, // C5
  622.25, // Eb5
  698.46, // F5
  830.61, // Ab5
  932.33, // Bb5
  1046.5, // C6
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;

  private customAudioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private hasLocalSlot = false;
  private localSlotChecked = false;

  private isPlaying = false;
  private isMuted = false;
  private trackIndex = 0;
  private sourceMode: AudioEngineState['sourceMode'] = 'builtin';
  private customTitle = '';
  private customUrl = '';

  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  private listeners = new Set<Listener>();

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
        trackTitle: 'O Karam Khudaya (Local Song)',
        trackSubtitle: 'Custom audio from /audio/song.mp3',
        hasLocalSlot: this.hasLocalSlot,
      };
    }

    if (this.sourceMode === 'custom') {
      return {
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        trackIndex: this.trackIndex,
        sourceMode: 'custom',
        trackTitle: this.customTitle || 'Custom New Year Song',
        trackSubtitle: 'Personal uploaded soundtrack',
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

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.72;
      this.dryGain.connect(this.masterGain);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.36;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.createReverbImpulse(this.ctx, 2.5, 2.4);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.masterGain);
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
      for (let i = 0; i < length; i += 1) {
        const t = i / length;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return impulse;
  }

  public async detectLocalSlot(): Promise<boolean> {
    if (this.localSlotChecked) return this.hasLocalSlot;
    this.localSlotChecked = true;
    try {
      const res = await fetch('/audio/song.mp3', { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.startsWith('audio/')) {
        this.hasLocalSlot = true;
        if (!this.customUrl) {
          this.sourceMode = 'local-slot';
          this.customUrl = '/audio/song.mp3';
          this.customTitle = 'O Karam Khudaya (Local Song)';
          this.emit();
        }
        return true;
      }
    } catch {
      // No local audio file present — clean fallback to built-in synthesizer
    }
    return false;
  }

  public async startMusic(): Promise<void> {
    this.ensureContext();
    if (!this.localSlotChecked) {
      await this.detectLocalSlot();
    }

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
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.72, ctx.currentTime, 0.06);
    }
    if (this.customAudioEl) {
      this.customAudioEl.muted = this.isMuted;
    }
    this.emit();
  }

  public nextTrack(): void {
    this.stopCustomElement();
    this.sourceMode = 'builtin';
    this.trackIndex = (this.trackIndex + 1) % BUILTIN_TRACKS.length;
    this.currentStep = 0;
    if (this.isPlaying) {
      this.stopScheduler();
      this.startScheduler();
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
      this.sourceMode = 'builtin';
      this.customUrl = '';
      this.customTitle = '';
      this.stopCustomElement();
      if (this.isPlaying) this.startScheduler();
      this.emit();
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
        // Fallback smoothly to built-in soundtrack if custom audio fails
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
    this.customAudioEl.volume = 0.65;
    try {
      await this.customAudioEl.play();
      this.isPlaying = true;
    } catch {
      // Fallback to Web Audio if element blocked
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

    const scheduleAheadTime = 0.18;
    const lookaheadMs = 50;

    this.timerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlaying || this.sourceMode !== 'builtin') return;
      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadTime) {
        this.scheduleCurrentStep(this.nextStepTime);
        const active = BUILTIN_TRACKS[this.trackIndex] ?? BUILTIN_TRACKS[0];
        const stepDuration = 60 / active.bpm / 2; // 8th-note grid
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
    const sequence = this.trackIndex === 0 ? KARAM_STEPS : NOCTURNE_STEPS;
    const step = sequence[this.currentStep % sequence.length];
    this.currentStep = (this.currentStep + 1) % sequence.length;

    if (step.bass) {
      this.playFeltBass(step.bass, time, 2.1);
    }
    if (step.pad) {
      this.playWarmPad(step.pad, time, 3.25);
    }
    if (step.arp) {
      step.arp.forEach((freq, idx) => {
        this.playFeltPianoNote(freq, time + idx * 0.04, 1.35, 0.11);
      });
    }
    if (step.lead) {
      if (this.trackIndex === 0) {
        this.playBansuriFluteNote(step.lead, time, step.leadDuration ?? 0.75);
      } else {
        this.playCelestaNote(step.lead, time, step.leadDuration ?? 1.0, 0.11);
      }
    }
  }

  private routeVoice(node: AudioNode): void {
    if (this.dryGain) node.connect(this.dryGain);
    if (this.convolver) node.connect(this.convolver);
  }

  private playFeltPianoNote(freq: number, time: number, dur: number, peakGain = 0.14): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, time);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.22;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    this.routeVoice(env);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  private playFeltBass(freq: number, time: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.16, time + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(env);
    if (this.dryGain) env.connect(this.dryGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  private playWarmPad(freqs: number[], time: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.055, time + 0.65);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    filter.connect(env);
    this.routeVoice(env);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 10, time);

      const perVoice = ctx.createGain();
      perVoice.gain.value = 1 / freqs.length;
      osc.connect(perVoice);
      perVoice.connect(filter);

      osc.start(time);
      osc.stop(time + dur + 0.1);
    });
  }

  private playBansuriFluteNote(freq: number, time: number, dur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.07);

    // Subtle warm vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.1;
    lfoGain.gain.value = 3.2;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1600;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.11, time + 0.09);
    env.gain.exponentialRampToValueAtTime(0.065, time + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    filter.connect(env);
    this.routeVoice(env);

    lfo.start(time);
    osc.start(time);
    lfo.stop(time + dur + 0.06);
    osc.stop(time + dur + 0.06);
  }

  private playCelestaNote(freq: number, time: number, dur: number, peak = 0.12): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const chime = ctx.createOscillator();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq * 2.756, time);
    const chimeGain = ctx.createGain();
    chimeGain.gain.setValueAtTime(0.08, time);
    chimeGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.18);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(env);
    chime.connect(chimeGain);
    chimeGain.connect(env);
    this.routeVoice(env);

    osc.start(time);
    chime.start(time);
    osc.stop(time + dur + 0.05);
    chime.stop(time + 0.25);
  }

  // Interactive SFX
  public playSealBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    [207.65, 261.63, 311.13, 415.3, 523.25].forEach((freq, idx) => {
      this.playCelestaNote(freq, now + idx * 0.06, 1.4, 0.08);
    });
  }

  public playStarNote(stepIdx: number): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const note = PENTATONIC_STAR_NOTES[stepIdx % PENTATONIC_STAR_NOTES.length];
    this.playCelestaNote(note, ctx.currentTime, 0.9, 0.11);
  }

  public playConstellationComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    [415.3, 523.25, 622.25, 830.61].forEach((f, i) => {
      this.playCelestaNote(f, now + i * 0.075, 1.6, 0.1);
    });
  }

  public playLanternLaunch(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    this.playCelestaNote(523.25, now, 1.0, 0.08);
    this.playCelestaNote(783.99, now + 0.1, 1.3, 0.07);
  }

  public playFireworkBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;

    // Soft sub thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(115, now);
    thump.frequency.exponentialRampToValueAtTime(34, now + 0.25);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.14, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    thump.connect(thumpGain);
    if (this.dryGain) thumpGain.connect(this.dryGain);
    thump.start(now);
    thump.stop(now + 0.3);

    // Filtered sparkle burst
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2600;
    band.Q.value = 0.8;

    const nGain = ctx.createGain();
    nGain.gain.value = 0.12;

    noise.connect(band);
    band.connect(nGain);
    this.routeVoice(nGain);
    noise.start(now + 0.02);
  }
}

export const soundEngine = new SoundEngine();

