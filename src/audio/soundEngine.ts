import {
  ASSET_MANIFEST,
  getOptionalAudioPath,
  type AudioAssetKey,
} from '../assets/assetManifest';
import type { EscalationTier } from '../data/types';

export interface ISoundEngine {
  unlock(): void;
  preloadFoleySamples(): void;
  setVolume(volume: number, muted: boolean): void;
  playBoxOpen(): void;
  playPackSlap(index: number): void;
  playPackPickup(): void;
  updateTearCrinkle(velocity: number, progress: number): void;
  stopTearCrinkle(): void;
  playTearSnap(kind: 'puncture' | 'breakthrough'): void;
  playTearPop(): void;
  playCardSlide(): void;
  playCardFlipLaunch(tier: EscalationTier): void;
  playCardSnapBack(): void;
  playSweepOff(): void;
  setHoldEscalation(tier: EscalationTier, intensity: number): void;
  stopHoldEscalation(): void;
  playCardKerplunk(tier: EscalationTier): void;
  playTavernWelcome(): void;
  stopAllLoops(): void;
}

interface TearLoopNodes {
  source: AudioBufferSourceNode;
  bandpass: BiquadFilterNode;
  highpass: BiquadFilterNode;
  gain: GainNode;
}

interface EscalationLoopNodes {
  oscs: OscillatorNode[];
  filter: BiquadFilterNode;
  gain: GainNode;
  tier: EscalationTier;
}

export interface SwellVoice {
  freq: number;
  type: OscillatorType;
  gain: number;
  detune?: number;
}

export interface LaunchSwellProfile {
  duration: number;
  gainPeak: number;
  cutoffStart: number;
  cutoffEnd: number;
  q: number;
  pitchStartRatio: number;
  pitchEndRatio: number;
  reverbSend: number;
  voices: SwellVoice[];
}

export interface WompProfile {
  duration: number;
  swellTime: number;
  holdTime: number;
  gainPeak: number;
  cutoffStart: number;
  cutoffPeak: number;
  cutoffEnd: number;
  q: number;
  pitchStartRatio: number;
  reverbSend: number;
  voices: SwellVoice[];
  breathNoise?: {
    duration: number;
    freqStart: number;
    freqEnd: number;
    q: number;
    gainPeak: number;
  };
  subBoom?: {
    freqStart: number;
    freqEnd: number;
    duration: number;
    gainPeak: number;
  };
}

export const LAUNCH_SWELL_PROFILES: Record<EscalationTier, LaunchSwellProfile> = {
  common: {
    duration: 0.24,
    gainPeak: 0.11,
    cutoffStart: 140,
    cutoffEnd: 520,
    q: 1.5,
    pitchStartRatio: 0.96,
    pitchEndRatio: 1.0,
    reverbSend: 0.18,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.55 },
      { freq: 146.83, type: 'triangle', gain: 0.45 },
    ],
  },
  uncommon: {
    duration: 0.34,
    gainPeak: 0.15,
    cutoffStart: 145,
    cutoffEnd: 920,
    q: 1.9,
    pitchStartRatio: 0.95,
    pitchEndRatio: 1.01,
    reverbSend: 0.38,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.48 },
      { freq: 146.83, type: 'triangle', detune: -5, gain: 0.32 },
      { freq: 220.0, type: 'sawtooth', detune: 5, gain: 0.2 },
    ],
  },
  rare: {
    duration: 0.52,
    gainPeak: 0.21,
    cutoffStart: 135,
    cutoffEnd: 1600,
    q: 2.3,
    pitchStartRatio: 0.94,
    pitchEndRatio: 1.02,
    reverbSend: 0.65,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.44 },
      { freq: 110.0, type: 'triangle', gain: 0.28 },
      { freq: 146.83, type: 'sawtooth', detune: -7, gain: 0.24 },
      { freq: 146.83, type: 'triangle', detune: 7, gain: 0.22 },
      { freq: 220.0, type: 'sawtooth', gain: 0.18 },
    ],
  },
  mythic_bonus: {
    duration: 0.74,
    gainPeak: 0.28,
    cutoffStart: 120,
    cutoffEnd: 2300,
    q: 2.7,
    pitchStartRatio: 0.92,
    pitchEndRatio: 1.035,
    reverbSend: 0.95,
    voices: [
      { freq: 55.0, type: 'sine', gain: 0.36 },
      { freq: 73.42, type: 'sine', gain: 0.42 },
      { freq: 110.0, type: 'sawtooth', detune: -6, gain: 0.22 },
      { freq: 146.83, type: 'sawtooth', detune: -9, gain: 0.26 },
      { freq: 146.83, type: 'sawtooth', detune: 9, gain: 0.22 },
      { freq: 185.0, type: 'triangle', gain: 0.2 },
      { freq: 220.0, type: 'sawtooth', gain: 0.18 },
    ],
  },
};

export const WOMP_PROFILES: Record<EscalationTier, WompProfile> = {
  common: {
    duration: 0.36,
    swellTime: 0.055,
    holdTime: 0.075,
    gainPeak: 0.24,
    cutoffStart: 165,
    cutoffPeak: 660,
    cutoffEnd: 185,
    q: 2.2,
    pitchStartRatio: 0.97,
    reverbSend: 0.28,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.5 },
      { freq: 146.83, type: 'triangle', detune: -5, gain: 0.32 },
      { freq: 146.83, type: 'sawtooth', detune: 5, gain: 0.26 },
      { freq: 220.0, type: 'triangle', gain: 0.24 },
    ],
  },
  uncommon: {
    duration: 0.58,
    swellTime: 0.075,
    holdTime: 0.12,
    gainPeak: 0.32,
    cutoffStart: 155,
    cutoffPeak: 1300,
    cutoffEnd: 230,
    q: 2.6,
    pitchStartRatio: 0.965,
    reverbSend: 0.55,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.48 },
      { freq: 146.83, type: 'sawtooth', detune: -7, gain: 0.28 },
      { freq: 146.83, type: 'triangle', detune: 7, gain: 0.26 },
      { freq: 220.0, type: 'sawtooth', detune: -4, gain: 0.24 },
      { freq: 220.0, type: 'triangle', detune: 4, gain: 0.2 },
      { freq: 293.66, type: 'triangle', gain: 0.18 },
    ],
  },
  rare: {
    duration: 0.98,
    swellTime: 0.1,
    holdTime: 0.24,
    gainPeak: 0.4,
    cutoffStart: 145,
    cutoffPeak: 2350,
    cutoffEnd: 270,
    q: 3.0,
    pitchStartRatio: 0.96,
    reverbSend: 0.85,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.46 },
      { freq: 110.0, type: 'triangle', gain: 0.26 },
      { freq: 146.83, type: 'sawtooth', detune: -9, gain: 0.28 },
      { freq: 146.83, type: 'sawtooth', detune: 9, gain: 0.25 },
      { freq: 185.0, type: 'triangle', gain: 0.22 },
      { freq: 220.0, type: 'sawtooth', detune: -5, gain: 0.22 },
      { freq: 220.0, type: 'triangle', detune: 5, gain: 0.18 },
      { freq: 293.66, type: 'sawtooth', gain: 0.17 },
    ],
    breathNoise: {
      duration: 0.38,
      freqStart: 260,
      freqEnd: 980,
      q: 1.5,
      gainPeak: 0.12,
    },
  },
  mythic_bonus: {
    duration: 1.58,
    swellTime: 0.13,
    holdTime: 0.38,
    gainPeak: 0.48,
    cutoffStart: 125,
    cutoffPeak: 3500,
    cutoffEnd: 310,
    q: 3.3,
    pitchStartRatio: 0.95,
    reverbSend: 1.0,
    voices: [
      { freq: 55.0, type: 'sine', gain: 0.36 },
      { freq: 73.42, type: 'sine', gain: 0.44 },
      { freq: 110.0, type: 'sawtooth', detune: -6, gain: 0.24 },
      { freq: 110.0, type: 'triangle', detune: 6, gain: 0.2 },
      { freq: 146.83, type: 'sawtooth', detune: -11, gain: 0.28 },
      { freq: 146.83, type: 'sawtooth', detune: 11, gain: 0.25 },
      { freq: 185.0, type: 'sawtooth', detune: -6, gain: 0.2 },
      { freq: 185.0, type: 'triangle', detune: 6, gain: 0.18 },
      { freq: 220.0, type: 'sawtooth', detune: -8, gain: 0.22 },
      { freq: 220.0, type: 'sawtooth', detune: 8, gain: 0.2 },
      { freq: 293.66, type: 'sawtooth', detune: -5, gain: 0.17 },
      { freq: 369.99, type: 'triangle', gain: 0.16 },
    ],
    breathNoise: {
      duration: 0.55,
      freqStart: 220,
      freqEnd: 1450,
      q: 1.3,
      gainPeak: 0.16,
    },
    subBoom: {
      freqStart: 73.42,
      freqEnd: 36.71,
      duration: 0.62,
      gainPeak: 0.32,
    },
  },
};

const SKIP_PRELOAD_AUDIO_KEYS = new Set<AudioAssetKey>([
  'sting_uncommon',
  'sting_rare',
  'sting_mythic',
]);

const TIER_CHORD_HZ: Record<EscalationTier, number[]> = {
  common: [],
  uncommon: [146.83, 220.0], // D3, A3 (warm silver horn fifth)
  rare: [146.83, 185.0, 220.0, 293.66], // D3, F#3, A3, D4 (bold gold horn chord)
  mythic_bonus: [73.42, 146.83, 185.0, 220.0, 293.66], // D2..D4 (deep mythic brass resonance)
};

class ProceduralSoundEngine implements ISoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private satCurve: Float32Array<ArrayBuffer> | null = null;
  private sampleCache = new Map<AudioAssetKey, AudioBuffer>();
  private loadingSamples = new Set<AudioAssetKey>();

  private tearLoop: TearLoopNodes | null = null;
  private escalationLoop: EscalationLoopNodes | null = null;

  private volume = 0.88;
  private muted = false;
  private lastCrackleTime = 0;

  private canUseAudio(): boolean {
    return typeof window !== 'undefined' && (
      typeof window.AudioContext !== 'undefined' ||
      typeof (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext !== 'undefined'
    );
  }

  private ensureContext(): AudioContext | null {
    if (!this.canUseAudio()) return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      try {
        this.ctx = new AudioCtor();
      } catch {
        return null;
      }

      const master = this.ctx.createGain();
      master.gain.value = this.muted ? 0 : this.volume;

      // Mastering glue compressor keeps heavy slams and brass swells loud & punchy without clipping
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.14;
      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;

      // Warm wooden room slap/reverb tail using short filtered feedback delay
      const delay = this.ctx.createDelay(0.4);
      delay.delayTime.value = 0.095;
      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1950;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.28;
      const reverbSend = this.ctx.createGain();
      reverbSend.gain.value = 0.22;

      reverbSend.connect(delay);
      delay.connect(damp);
      damp.connect(feedback);
      feedback.connect(delay);
      damp.connect(master);
      this.reverbSend = reverbSend;

      this.noiseBuffer = this.buildNoiseBuffer(this.ctx, 2.0);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private buildNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Slightly tinted noise for parchment & wood warmth
      last = (last + 0.08 * white) / 1.08;
      data[i] = white * 0.72 + last * 0.55;
    }
    return buffer;
  }

  private tryPlayOverride(
    key: AudioAssetKey,
    playbackRate = 1.0,
    gainLevel = 1.0,
    sendReverb = false,
  ): boolean {
    const path = getOptionalAudioPath(key);
    if (!path) return false;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    const cached = this.sampleCache.get(key);
    if (cached) {
      const src = ctx.createBufferSource();
      src.buffer = cached;
      src.playbackRate.value = playbackRate;
      const g = ctx.createGain();
      g.gain.value = gainLevel;
      src.connect(g);
      g.connect(this.masterGain);
      if (sendReverb && this.reverbSend) {
        g.connect(this.reverbSend);
      }
      src.start();
      return true;
    }

    if (!this.loadingSamples.has(key)) {
      this.loadingSamples.add(key);
      void fetch(path)
        .then((res) => res.arrayBuffer())
        .then((arr) => ctx.decodeAudioData(arr))
        .then((decoded) => this.sampleCache.set(key, decoded))
        .catch(() => {})
        .finally(() => this.loadingSamples.delete(key));
    }
    return false;
  }

  private playNoiseBurst(opts: {
    duration: number;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
    gainPeak: number;
    delay?: number;
    reverb?: boolean;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const offset = Math.random() * Math.max(0.1, this.noiseBuffer.duration - opts.duration);

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.Q.value = opts.q ?? 1.4;
    filter.frequency.setValueAtTime(opts.freqStart, now);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + opts.duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + Math.min(0.012, opts.duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (opts.reverb && this.reverbSend) {
      gain.connect(this.reverbSend);
    }

    src.start(now, offset, opts.duration + 0.02);
  }

  private playTone(opts: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    duration: number;
    attack?: number;
    gainPeak: number;
    delay?: number;
    reverb?: boolean;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + opts.duration);
    }

    const gain = ctx.createGain();
    const attack = opts.attack ?? 0.008;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    if (opts.reverb && this.reverbSend) {
      gain.connect(this.reverbSend);
    }

    osc.start(now);
    osc.stop(now + opts.duration + 0.04);
  }

  private getSaturationCurve(): Float32Array<ArrayBuffer> {
    if (!this.satCurve) {
      const samples = 256;
      const curve = new Float32Array(new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT));
      const norm = Math.tanh(1.65);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / (samples - 1) - 1;
        curve[i] = Math.tanh(x * 1.65) / norm;
      }
      this.satCurve = curve;
    }
    return this.satCurve;
  }

  private playFilteredSwell(opts: {
    voices: SwellVoice[];
    duration: number;
    swellTime: number;
    holdTime?: number;
    gainPeak: number;
    cutoffStart: number;
    cutoffPeak: number;
    cutoffEnd: number;
    q: number;
    pitchStartRatio?: number;
    pitchEndRatio?: number;
    reverbSend: number;
    delay?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || opts.voices.length === 0) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const tPeak = now + Math.max(0.015, opts.swellTime);
    const holdTime = Math.max(0, opts.holdTime ?? 0);
    const tEnd = now + Math.max(0.08, opts.duration);
    const tHold = Math.min(tEnd - 0.03, tPeak + holdTime);

    const mixGain = ctx.createGain();
    mixGain.gain.value = 1 / Math.sqrt(opts.voices.length);

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.getSaturationCurve();
    shaper.oversample = '2x';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = opts.q;
    filter.frequency.setValueAtTime(Math.max(40, opts.cutoffStart), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.cutoffPeak), tPeak);
    if (opts.cutoffEnd !== opts.cutoffPeak) {
      if (tHold > tPeak) {
        filter.frequency.setValueAtTime(Math.max(40, opts.cutoffPeak), tHold);
      }
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.cutoffEnd), tEnd);
    }

    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0.0001, now);
    envGain.gain.linearRampToValueAtTime(Math.max(0.0002, opts.gainPeak), tPeak);
    if (tHold > tPeak) {
      envGain.gain.setValueAtTime(Math.max(0.0002, opts.gainPeak * 0.9), tHold);
    }
    envGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

    mixGain.connect(shaper);
    shaper.connect(filter);
    filter.connect(envGain);
    envGain.connect(this.masterGain);

    if (this.reverbSend && opts.reverbSend > 0) {
      const wetGain = ctx.createGain();
      wetGain.gain.value = opts.reverbSend;
      envGain.connect(wetGain);
      wetGain.connect(this.reverbSend);
    }

    const pitchStartRatio = opts.pitchStartRatio ?? 1.0;
    const pitchEndRatio = opts.pitchEndRatio ?? 1.0;
    opts.voices.forEach((voice) => {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      const startFreq = Math.max(20, voice.freq * pitchStartRatio);
      const targetFreq = Math.max(20, voice.freq * pitchEndRatio);
      osc.frequency.setValueAtTime(startFreq, now);
      if (Math.abs(targetFreq - startFreq) > 0.05) {
        osc.frequency.exponentialRampToValueAtTime(targetFreq, tPeak);
      }
      if (voice.detune) {
        osc.detune.setValueAtTime(voice.detune, now);
      }
      const oscGain = ctx.createGain();
      oscGain.gain.value = voice.gain;
      osc.connect(oscGain);
      oscGain.connect(mixGain);
      osc.start(now);
      osc.stop(tEnd + 0.05);
    });
  }

  private fetchAndCacheSample(key: AudioAssetKey): void {
    const path = getOptionalAudioPath(key);
    if (!path || this.sampleCache.has(key) || this.loadingSamples.has(key)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.loadingSamples.add(key);
    void fetch(path)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP error'))))
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => this.sampleCache.set(key, decoded))
      .catch(() => {})
      .finally(() => this.loadingSamples.delete(key));
  }

  preloadFoleySamples(): void {
    if (!this.canUseAudio()) return;
    const keys = Object.keys(ASSET_MANIFEST.audioOverrides) as AudioAssetKey[];
    keys.forEach((key) => {
      if (!SKIP_PRELOAD_AUDIO_KEYS.has(key) && getOptionalAudioPath(key)) {
        this.fetchAndCacheSample(key);
      }
    });
  }

  unlock(): void {
    this.ensureContext();
    this.preloadFoleySamples();
  }

  setVolume(volume: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const target = muted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  playBoxOpen(): void {
    if (this.tryPlayOverride('box_latch_open', 1.0, 0.9)) return;
    // Brass clasp metallic click
    this.playTone({
      type: 'triangle',
      freqStart: 1680,
      freqEnd: 740,
      duration: 0.065,
      attack: 0.002,
      gainPeak: 0.16,
      reverb: true,
    });
    this.playTone({
      type: 'sine',
      freqStart: 2820,
      freqEnd: 1850,
      duration: 0.045,
      attack: 0.001,
      gainPeak: 0.07,
    });
    // Walnut hinge creak sweep
    this.playTone({
      type: 'sawtooth',
      freqStart: 92,
      freqEnd: 165,
      duration: 0.28,
      attack: 0.05,
      gainPeak: 0.04,
      delay: 0.05,
    });
    this.playNoiseBurst({
      duration: 0.24,
      filterType: 'bandpass',
      freqStart: 420,
      freqEnd: 760,
      q: 3.8,
      gainPeak: 0.08,
      delay: 0.04,
      reverb: true,
    });
  }

  playPackSlap(index: number): void {
    const keys: AudioAssetKey[] = ['pack_slap_01', 'pack_slap_02', 'pack_slap_03'];
    const key = keys[index % keys.length];
    const pitchJitter = 0.94 + ((index * 17) % 11) * 0.014;
    if (this.tryPlayOverride(key, pitchJitter, 0.72)) return;

    this.playTone({
      type: 'sine',
      freqStart: 138 * pitchJitter,
      freqEnd: 54 * pitchJitter,
      duration: 0.11,
      attack: 0.004,
      gainPeak: 0.18,
    });
    this.playNoiseBurst({
      duration: 0.075,
      filterType: 'bandpass',
      freqStart: 920 * pitchJitter,
      freqEnd: 460 * pitchJitter,
      q: 1.5,
      gainPeak: 0.11,
      reverb: true,
    });
  }

  playPackPickup(): void {
    if (this.tryPlayOverride('card_slide', 0.92, 0.55)) return;
    this.playNoiseBurst({
      duration: 0.11,
      filterType: 'bandpass',
      freqStart: 1100,
      freqEnd: 2100,
      q: 2.0,
      gainPeak: 0.08,
    });
  }

  updateTearCrinkle(velocity: number, progress: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const speed = Math.max(0, Math.min(3.5, Math.abs(velocity)));
    const normSpeed = Math.min(1, speed / 1.45);
    const foleyEnabled = getOptionalAudioPath('pack_tear_loop') !== null;
    const foleyTearBuffer = foleyEnabled ? this.sampleCache.get('pack_tear_loop') ?? null : null;

    if (!this.tearLoop) {
      const source = ctx.createBufferSource();
      source.buffer = foleyTearBuffer ?? this.noiseBuffer;
      source.loop = true;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = foleyTearBuffer ? 420 : 1400;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = foleyTearBuffer ? 'lowpass' : 'bandpass';
      bandpass.frequency.value = foleyTearBuffer ? 5200 : 2600;
      bandpass.Q.value = foleyTearBuffer ? 0.8 : 1.8;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      source.connect(highpass);
      highpass.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.masterGain);
      source.start();

      this.tearLoop = { source, bandpass, highpass, gain };
    }

    const now = ctx.currentTime;
    if (foleyTearBuffer && this.tearLoop.source.buffer === foleyTearBuffer) {
      const rate = 0.85 + normSpeed * 0.6;
      const targetGain = normSpeed > 0.015 ? 0.14 + normSpeed * 0.42 : 0.0001;
      const cutoff = 2800 + progress * 2200 + normSpeed * 2400;
      this.tearLoop.source.playbackRate.setTargetAtTime(rate, now, 0.04);
      this.tearLoop.bandpass.frequency.setTargetAtTime(cutoff, now, 0.03);
      this.tearLoop.gain.gain.setTargetAtTime(targetGain, now, 0.025);
    } else {
      const targetGain = normSpeed > 0.015 ? 0.025 + normSpeed * 0.14 : 0.0001;
      const centerFreq = 2100 + progress * 1700 + normSpeed * 1200;

      this.tearLoop.bandpass.frequency.setTargetAtTime(centerFreq, now, 0.025);
      this.tearLoop.highpass.frequency.setTargetAtTime(1100 + progress * 900, now, 0.03);
      this.tearLoop.gain.gain.setTargetAtTime(targetGain, now, 0.02);

      // Rapid tactile foil micro-crackles proportional to drag speed
      if (normSpeed > 0.12 && now - this.lastCrackleTime > 0.045 - normSpeed * 0.024) {
        this.lastCrackleTime = now;
        this.playNoiseBurst({
          duration: 0.018 + Math.random() * 0.016,
          filterType: 'highpass',
          freqStart: 3200 + Math.random() * 1900,
          q: 1.2,
          gainPeak: 0.055 * normSpeed,
        });
      }
    }
  }

  stopTearCrinkle(): void {
    if (!this.tearLoop || !this.ctx) {
      this.tearLoop = null;
      return;
    }
    const nodes = this.tearLoop;
    this.tearLoop = null;
    const now = this.ctx.currentTime;
    nodes.gain.gain.cancelScheduledValues(now);
    nodes.gain.gain.setTargetAtTime(0.0001, now, 0.025);
    try {
      nodes.source.stop(now + 0.12);
    } catch {
      // Already stopped
    }
  }

  playTearSnap(kind: 'puncture' | 'breakthrough'): void {
    const isPuncture = kind === 'puncture';
    this.playNoiseBurst({
      duration: isPuncture ? 0.05 : 0.075,
      filterType: 'bandpass',
      freqStart: isPuncture ? 2400 : 3200,
      freqEnd: isPuncture ? 950 : 1200,
      q: 2.2,
      gainPeak: isPuncture ? 0.2 : 0.24,
      reverb: true,
    });
    this.playTone({
      type: 'triangle',
      freqStart: isPuncture ? 340 : 480,
      freqEnd: isPuncture ? 90 : 120,
      duration: 0.06,
      attack: 0.002,
      gainPeak: 0.14,
    });
  }

  playTearPop(): void {
    this.tryPlayOverride('pack_tear_pop', 1.0, 1.3, true);
    // Punchy bass pressure-pop + crisp foil release + warm pack-burst mini-womp
    this.playTone({
      type: 'sine',
      freqStart: 220,
      freqEnd: 62,
      duration: 0.18,
      attack: 0.002,
      gainPeak: 0.34,
      reverb: true,
    });
    this.playNoiseBurst({
      duration: 0.18,
      filterType: 'bandpass',
      freqStart: 3800,
      freqEnd: 1100,
      q: 1.0,
      gainPeak: 0.25,
      reverb: true,
    });
    this.playNoiseBurst({
      duration: 0.24,
      filterType: 'bandpass',
      freqStart: 950,
      freqEnd: 1750,
      q: 1.8,
      gainPeak: 0.11,
      delay: 0.05,
    });
    this.playFilteredSwell({
      voices: [
        { freq: 73.42, type: 'sine', gain: 0.5 },
        { freq: 146.83, type: 'sawtooth', detune: -5, gain: 0.28 },
        { freq: 220.0, type: 'triangle', detune: 5, gain: 0.24 },
      ],
      duration: 0.38,
      swellTime: 0.06,
      holdTime: 0.06,
      gainPeak: 0.2,
      cutoffStart: 180,
      cutoffPeak: 950,
      cutoffEnd: 240,
      q: 2.2,
      pitchStartRatio: 0.96,
      pitchEndRatio: 1.0,
      reverbSend: 0.4,
      delay: 0.02,
    });
  }

  playCardSlide(): void {
    if (this.tryPlayOverride('card_slide', 0.96 + Math.random() * 0.08, 0.72)) return;
    this.playNoiseBurst({
      duration: 0.14,
      filterType: 'bandpass',
      freqStart: 1200,
      freqEnd: 2050,
      q: 2.1,
      gainPeak: 0.095,
    });
  }

  playCardFlipLaunch(tier: EscalationTier): void {
    this.tryPlayOverride('card_slide', 0.98 + Math.random() * 0.08, 1.2);
    // Snappy upward air-whip whoosh building into the flip arc
    this.playNoiseBurst({
      duration: 0.13,
      filterType: 'bandpass',
      freqStart: 900,
      freqEnd: 2600,
      q: 1.4,
      gainPeak: 0.13,
      reverb: tier !== 'common',
    });

    if (tier === 'rare' || tier === 'mythic_bonus') {
      this.playNoiseBurst({
        duration: tier === 'mythic_bonus' ? 0.36 : 0.26,
        filterType: 'bandpass',
        freqStart: 220,
        freqEnd: tier === 'mythic_bonus' ? 1150 : 880,
        q: 1.2,
        gainPeak: tier === 'mythic_bonus' ? 0.14 : 0.1,
        reverb: true,
      });
    }

    // Rising inhale-swell for ALL tiers scaling in warmth, width, and brightness with rarity
    const profile = LAUNCH_SWELL_PROFILES[tier];
    this.playFilteredSwell({
      voices: profile.voices,
      duration: profile.duration,
      swellTime: Math.max(0.05, profile.duration * 0.78),
      holdTime: 0,
      gainPeak: profile.gainPeak,
      cutoffStart: profile.cutoffStart,
      cutoffPeak: profile.cutoffEnd,
      cutoffEnd: profile.cutoffEnd,
      q: profile.q,
      pitchStartRatio: profile.pitchStartRatio,
      pitchEndRatio: profile.pitchEndRatio,
      reverbSend: profile.reverbSend,
    });
  }

  playCardSnapBack(): void {
    this.playNoiseBurst({
      duration: 0.055,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 620,
      q: 1.6,
      gainPeak: 0.09,
    });
    this.playTone({
      type: 'sine',
      freqStart: 148,
      freqEnd: 68,
      duration: 0.06,
      attack: 0.003,
      gainPeak: 0.11,
    });
  }

  playSweepOff(): void {
    this.playNoiseBurst({
      duration: 0.28,
      filterType: 'bandpass',
      freqStart: 1600,
      freqEnd: 580,
      q: 1.5,
      gainPeak: 0.11,
      reverb: true,
    });
  }

  setHoldEscalation(tier: EscalationTier, intensity: number): void {
    const clamped = Math.max(0, Math.min(1, intensity));
    if (tier === 'common' || clamped <= 0.02) {
      this.stopHoldEscalation();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.escalationLoop && this.escalationLoop.tier !== tier) {
      this.stopHoldEscalation();
    }

    if (!this.escalationLoop) {
      const freqs = TIER_CHORD_HZ[tier];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      filter.Q.value = tier === 'mythic_bonus' ? 2.6 : 1.4;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      const oscs = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = tier === 'mythic_bonus' && idx === 0 ? 'sawtooth' : idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        const oscGain = ctx.createGain();
        oscGain.gain.value = idx === 0 ? 0.45 : 0.28;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      filter.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbSend) {
        gain.connect(this.reverbSend);
      }

      this.escalationLoop = { oscs, filter, gain, tier };
    }

    const now = ctx.currentTime;
    const baseGain =
      tier === 'uncommon' ? 0.045 : tier === 'rare' ? 0.085 : 0.12;
    const targetGain = baseGain * (0.28 + 0.72 * clamped * clamped);
    const cutoff =
      tier === 'uncommon'
        ? 480 + clamped * 1100
        : tier === 'rare'
          ? 360 + clamped * 1850
          : 260 + clamped * 2600;

    this.escalationLoop.filter.frequency.setTargetAtTime(cutoff, now, 0.05);
    this.escalationLoop.gain.gain.setTargetAtTime(targetGain, now, 0.05);

    const freqs = TIER_CHORD_HZ[tier];
    this.escalationLoop.oscs.forEach((osc, idx) => {
      // Subtle upward pitch swell as the player peeks deeper
      const pitchBend = 1 + clamped * (tier === 'mythic_bonus' ? 0.032 : 0.015);
      osc.frequency.setTargetAtTime(freqs[idx] * pitchBend, now, 0.08);
    });
  }

  stopHoldEscalation(): void {
    if (!this.escalationLoop || !this.ctx) {
      this.escalationLoop = null;
      return;
    }
    const nodes = this.escalationLoop;
    this.escalationLoop = null;
    const now = this.ctx.currentTime;
    nodes.gain.gain.cancelScheduledValues(now);
    nodes.gain.gain.setTargetAtTime(0.0001, now, 0.06);
    nodes.oscs.forEach((osc) => {
      try {
        osc.stop(now + 0.22);
      } catch {
        // Already stopped
      }
    });
  }

  playCardKerplunk(tier: EscalationTier): void {
    const isHeavy = tier === 'rare' || tier === 'mythic_bonus';
    const foleyKey = isHeavy ? 'card_kerplunk_heavy' : 'card_kerplunk_light';
    const foleyGain =
      tier === 'common' ? 1.15 : tier === 'uncommon' ? 1.22 : tier === 'rare' ? 1.35 : 1.45;
    this.tryPlayOverride(foleyKey, 1.0, foleyGain, isHeavy);

    // Weighted tabletop thump layered underneath Foley for phone-speaker punch
    const startHz =
      tier === 'common' ? 148 : tier === 'uncommon' ? 134 : tier === 'rare' ? 118 : 106;
    const endHz =
      tier === 'common' ? 48 : tier === 'uncommon' ? 42 : tier === 'rare' ? 34 : 26;
    const thudGain =
      tier === 'common' ? 0.34 : tier === 'uncommon' ? 0.4 : tier === 'rare' ? 0.54 : 0.64;
    const thudDur =
      tier === 'common' ? 0.14 : tier === 'uncommon' ? 0.18 : tier === 'rare' ? 0.26 : 0.36;

    this.playTone({
      type: 'sine',
      freqStart: startHz,
      freqEnd: endHz,
      duration: thudDur,
      attack: 0.002,
      gainPeak: thudGain,
      reverb: isHeavy,
    });

    // Woody transient snap (extra upper-mid crack on rare/mythic pulls)
    this.playNoiseBurst({
      duration:
        tier === 'common' ? 0.065 : tier === 'uncommon' ? 0.08 : tier === 'rare' ? 0.11 : 0.13,
      filterType: 'bandpass',
      freqStart:
        tier === 'common' ? 980 : tier === 'uncommon' ? 920 : tier === 'rare' ? 760 : 1400,
      freqEnd:
        tier === 'common' ? 340 : tier === 'uncommon' ? 310 : tier === 'rare' ? 260 : 420,
      q: tier === 'common' ? 1.8 : tier === 'uncommon' ? 1.6 : tier === 'rare' ? 1.4 : 1.3,
      gainPeak:
        tier === 'common' ? 0.16 : tier === 'uncommon' ? 0.2 : tier === 'rare' ? 0.26 : 0.3,
      reverb: true,
    });

    // Hearthstone-style bold filter-swept horn/sub "WOMP" applied to ALL 4 rarity tiers
    const womp = WOMP_PROFILES[tier];
    this.playFilteredSwell({
      voices: womp.voices,
      duration: womp.duration,
      swellTime: womp.swellTime,
      holdTime: womp.holdTime,
      gainPeak: womp.gainPeak,
      cutoffStart: womp.cutoffStart,
      cutoffPeak: womp.cutoffPeak,
      cutoffEnd: womp.cutoffEnd,
      q: womp.q,
      pitchStartRatio: womp.pitchStartRatio,
      pitchEndRatio: 1.0,
      reverbSend: womp.reverbSend,
    });

    if (womp.breathNoise) {
      this.playNoiseBurst({
        duration: womp.breathNoise.duration,
        filterType: 'bandpass',
        freqStart: womp.breathNoise.freqStart,
        freqEnd: womp.breathNoise.freqEnd,
        q: womp.breathNoise.q,
        gainPeak: womp.breathNoise.gainPeak,
        reverb: true,
      });
    }

    if (womp.subBoom) {
      this.playTone({
        type: 'sine',
        freqStart: womp.subBoom.freqStart,
        freqEnd: womp.subBoom.freqEnd,
        duration: womp.subBoom.duration,
        attack: 0.012,
        gainPeak: womp.subBoom.gainPeak,
        reverb: true,
      });
    }
  }

  playTavernWelcome(): void {
    // Cozy warm unified hearth chord swell + soft wooden threshold settle when entering the tavern
    this.playNoiseBurst({
      duration: 0.14,
      filterType: 'bandpass',
      freqStart: 480,
      freqEnd: 260,
      q: 1.6,
      gainPeak: 0.08,
      reverb: true,
    });
    this.playFilteredSwell({
      voices: [
        { freq: 146.83, type: 'triangle', gain: 0.44 },
        { freq: 185.0, type: 'sine', gain: 0.34 },
        { freq: 220.0, type: 'triangle', detune: -3, gain: 0.32 },
        { freq: 293.66, type: 'sine', detune: 3, gain: 0.28 },
      ],
      duration: 0.95,
      swellTime: 0.16,
      holdTime: 0.18,
      gainPeak: 0.15,
      cutoffStart: 220,
      cutoffPeak: 880,
      cutoffEnd: 280,
      q: 1.6,
      pitchStartRatio: 0.985,
      pitchEndRatio: 1.0,
      reverbSend: 0.55,
      delay: 0.02,
    });
  }

  stopAllLoops(): void {
    this.stopTearCrinkle();
    this.stopHoldEscalation();
  }
}

export const soundEngine: ISoundEngine = new ProceduralSoundEngine();
