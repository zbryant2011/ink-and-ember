import {
  ASSET_MANIFEST,
  getOptionalAudioPath,
  type AudioAssetKey,
} from '../assets/assetManifest';
import type { EscalationTier } from '../data/types';
import { ESCALATION_PROFILES } from '../state/tuningConfig';

export interface FlipLaunchOptions {
  comboIndex?: number;
  flipDurationSec?: number;
  pan?: number;
}

export interface CardKerplunkOptions {
  pan?: number;
  isFoil?: boolean;
  isDoubleHit?: boolean;
  comboIndex?: number;
}

export interface RevealAuditionOptions {
  isFoil?: boolean;
  isDoubleHit?: boolean;
}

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
  playPackRipAudition(): void;
  playCardSlide(): void;
  playCardPress(tier: EscalationTier): void;
  playCardFlipLaunch(tier: EscalationTier, opts?: FlipLaunchOptions): void;
  playCardPlace(tier: EscalationTier, opts?: { pan?: number }): void;
  playCardSnapBack(): void;
  playSweepOff(): void;
  setHoldEscalation(tier: EscalationTier, intensity: number): void;
  stopHoldEscalation(): void;
  playCardKerplunk(tier: EscalationTier, opts?: CardKerplunkOptions): void;
  playRevealAudition(tier: EscalationTier, opts?: RevealAuditionOptions): void;
  playTavernWelcome(): void;
  playPageTurn(direction?: 1 | -1): void;
  playBinderOpen(): void;
  playBinderClose(): void;
  playSleevePull(): void;
  stopAllLoops(): void;
}

interface TearLoopNodes {
  source: AudioBufferSourceNode;
  bandpass: BiquadFilterNode;
  highpass: BiquadFilterNode;
  gain: GainNode;
  tensionOsc: OscillatorNode | null;
  tensionGain: GainNode | null;
}

interface EscalationLoopNodes {
  oscs: OscillatorNode[];
  filter: BiquadFilterNode;
  gain: GainNode;
  lfo: OscillatorNode | null;
  lfoGain: GainNode | null;
  tier: EscalationTier;
}

export interface StrikeVoice {
  freq: number;
  type: OscillatorType;
  gain: number;
  detune?: number;
  attackPitchRatio?: number;
  decayScale?: number;
  onsetDelay?: number;
}

export interface LaunchPunchProfile {
  duration: number;
  attack: number;
  gainPeak: number;
  cutoffStart: number;
  cutoffEnd: number;
  q: number;
  pitchStartRatio: number;
  pitchEndRatio: number;
  reverbSend: number;
  snapDuration: number;
  snapGain: number;
  whipDuration: number;
  whipGain: number;
  voices: StrikeVoice[];
}

export interface RevealPunchProfile {
  duration: number;
  attack: number;
  gainPeak: number;
  cutoffStart: number;
  cutoffEnd: number;
  q: number;
  reverbSend: number;
  foleyGain: number;
  foleyRate: number;
  crackDuration: number;
  crackFreqStart: number;
  crackFreqEnd: number;
  crackGain: number;
  woodBodyHz: number;
  woodCavityHz: number;
  knockDuration: number;
  knockGain: number;
  kickFreqStart: number;
  kickFreqEnd: number;
  kickDuration: number;
  kickGain: number;
  voices: StrikeVoice[];
  hearthPops?: Array<{ delay: number; duration: number; freq: number; gain: number }>;
}

// Deep A1 register (55Hz..220Hz), strictly monotonic across rarity tiers
export const LAUNCH_PUNCH_PROFILES: Record<EscalationTier, LaunchPunchProfile> = {
  common: {
    duration: 0.075,
    attack: 0.002,
    gainPeak: 0.036,
    cutoffStart: 560,
    cutoffEnd: 220,
    q: 0.68,
    pitchStartRatio: 1.0,
    pitchEndRatio: 1.0,
    reverbSend: 0.08,
    snapDuration: 0.015,
    snapGain: 0.17,
    whipDuration: 0.092,
    whipGain: 0.09,
    voices: [
      { freq: 110.0, type: 'sine', gain: 0.56, decayScale: 0.6 },
    ],
  },
  uncommon: {
    duration: 0.21,
    attack: 0.006,
    gainPeak: 0.07,
    cutoffStart: 780,
    cutoffEnd: 290,
    q: 0.72,
    pitchStartRatio: 0.992,
    pitchEndRatio: 1.006,
    reverbSend: 0.22,
    snapDuration: 0.018,
    snapGain: 0.2,
    whipDuration: 0.14,
    whipGain: 0.125,
    voices: [
      { freq: 110.0, type: 'triangle', gain: 0.5 },
      { freq: 164.81, type: 'sine', gain: 0.36, onsetDelay: 0.006, decayScale: 0.8 },
    ],
  },
  rare: {
    duration: 0.38,
    attack: 0.014,
    gainPeak: 0.115,
    cutoffStart: 1080,
    cutoffEnd: 380,
    q: 0.78,
    pitchStartRatio: 0.988,
    pitchEndRatio: 1.01,
    reverbSend: 0.42,
    snapDuration: 0.022,
    snapGain: 0.23,
    whipDuration: 0.23,
    whipGain: 0.16,
    voices: [
      { freq: 82.41, type: 'triangle', gain: 0.44 },
      { freq: 110.0, type: 'sine', gain: 0.38, onsetDelay: 0.005 },
      { freq: 146.83, type: 'sine', gain: 0.3, onsetDelay: 0.011 },
      { freq: 164.81, type: 'sine', gain: 0.28, onsetDelay: 0.016 },
    ],
  },
  mythic_bonus: {
    duration: 0.54,
    attack: 0.02,
    gainPeak: 0.155,
    cutoffStart: 1420,
    cutoffEnd: 460,
    q: 0.82,
    pitchStartRatio: 0.984,
    pitchEndRatio: 1.014,
    reverbSend: 0.58,
    snapDuration: 0.026,
    snapGain: 0.26,
    whipDuration: 0.34,
    whipGain: 0.195,
    voices: [
      { freq: 55.0, type: 'triangle', gain: 0.46 },
      { freq: 82.41, type: 'sine', gain: 0.38, detune: -4 },
      { freq: 110.0, type: 'sine', gain: 0.36, onsetDelay: 0.005, detune: 4 },
      { freq: 138.59, type: 'sine', gain: 0.26, onsetDelay: 0.011 },
      { freq: 164.81, type: 'sine', gain: 0.28, onsetDelay: 0.016 },
      { freq: 220.0, type: 'sine', gain: 0.22, onsetDelay: 0.021, decayScale: 0.8 },
    ],
  },
};

export const REVEAL_PUNCH_PROFILES: Record<EscalationTier, RevealPunchProfile> = {
  common: {
    duration: 0.11,
    attack: 0.002,
    gainPeak: 0.08,
    cutoffStart: 680,
    cutoffEnd: 240,
    q: 0.68,
    reverbSend: 0.12,
    foleyGain: 0.26,
    foleyRate: 1.02,
    crackDuration: 0.018,
    crackFreqStart: 1180,
    crackFreqEnd: 480,
    crackGain: 0.31,
    woodBodyHz: 138,
    woodCavityHz: 310,
    knockDuration: 0.056,
    knockGain: 0.35,
    kickFreqStart: 106,
    kickFreqEnd: 44,
    kickDuration: 0.075,
    kickGain: 0.22,
    voices: [
      { freq: 82.41, type: 'sine', gain: 0.5, decayScale: 0.58 },
      { freq: 110.0, type: 'sine', gain: 0.3, decayScale: 0.48 },
    ],
  },
  uncommon: {
    duration: 0.42,
    attack: 0.0025,
    gainPeak: 0.14,
    cutoffStart: 940,
    cutoffEnd: 320,
    q: 0.74,
    reverbSend: 0.28,
    foleyGain: 0.3,
    foleyRate: 0.96,
    crackDuration: 0.024,
    crackFreqStart: 1380,
    crackFreqEnd: 540,
    crackGain: 0.35,
    woodBodyHz: 126,
    woodCavityHz: 285,
    knockDuration: 0.072,
    knockGain: 0.4,
    kickFreqStart: 102,
    kickFreqEnd: 38,
    kickDuration: 0.11,
    kickGain: 0.28,
    voices: [
      { freq: 82.41, type: 'triangle', gain: 0.48 },
      { freq: 110.0, type: 'sine', gain: 0.4, onsetDelay: 0.006 },
      { freq: 164.81, type: 'sine', gain: 0.3, onsetDelay: 0.012, decayScale: 0.72 },
      { freq: 220.0, type: 'sine', gain: 0.16, decayScale: 0.34 },
    ],
  },
  rare: {
    duration: 0.92,
    attack: 0.003,
    gainPeak: 0.215,
    cutoffStart: 1240,
    cutoffEnd: 400,
    q: 0.78,
    reverbSend: 0.52,
    foleyGain: 0.34,
    foleyRate: 0.92,
    crackDuration: 0.032,
    crackFreqStart: 1580,
    crackFreqEnd: 600,
    crackGain: 0.4,
    woodBodyHz: 116,
    woodCavityHz: 262,
    knockDuration: 0.09,
    knockGain: 0.46,
    kickFreqStart: 98,
    kickFreqEnd: 34,
    kickDuration: 0.165,
    kickGain: 0.35,
    voices: [
      { freq: 55.0, type: 'triangle', gain: 0.46, decayScale: 0.9 },
      { freq: 82.41, type: 'sine', gain: 0.4 },
      { freq: 110.0, type: 'sine', gain: 0.38, onsetDelay: 0.005, detune: -4 },
      { freq: 138.59, type: 'sine', gain: 0.32, onsetDelay: 0.011, detune: 4 },
      { freq: 164.81, type: 'sine', gain: 0.3, onsetDelay: 0.016, decayScale: 0.86 },
      { freq: 220.0, type: 'sine', gain: 0.18, decayScale: 0.42 },
    ],
  },
  mythic_bonus: {
    duration: 1.56,
    attack: 0.0035,
    gainPeak: 0.28,
    cutoffStart: 1620,
    cutoffEnd: 480,
    q: 0.84,
    reverbSend: 0.72,
    foleyGain: 0.38,
    foleyRate: 0.88,
    crackDuration: 0.04,
    crackFreqStart: 1780,
    crackFreqEnd: 660,
    crackGain: 0.45,
    woodBodyHz: 106,
    woodCavityHz: 242,
    knockDuration: 0.105,
    knockGain: 0.52,
    kickFreqStart: 112,
    kickFreqEnd: 28,
    kickDuration: 0.28,
    kickGain: 0.44,
    voices: [
      { freq: 55.0, type: 'sine', gain: 0.48, decayScale: 0.7 },
      { freq: 82.41, type: 'triangle', gain: 0.42, decayScale: 0.92 },
      { freq: 110.0, type: 'sine', gain: 0.38, detune: -4 },
      { freq: 138.59, type: 'sine', gain: 0.34, onsetDelay: 0.005, detune: 4 },
      { freq: 146.83, type: 'sine', gain: 0.24, onsetDelay: 0.01, decayScale: 0.55 },
      { freq: 164.81, type: 'sine', gain: 0.32, onsetDelay: 0.015, decayScale: 0.86 },
      { freq: 220.0, type: 'sine', gain: 0.26, onsetDelay: 0.02, decayScale: 0.82 },
      { freq: 246.94, type: 'sine', gain: 0.14, decayScale: 0.32 },
    ],
    hearthPops: [
      { delay: 0.035, duration: 0.016, freq: 1220, gain: 0.04 },
      { delay: 0.11, duration: 0.018, freq: 1520, gain: 0.038 },
      { delay: 0.2, duration: 0.015, freq: 1780, gain: 0.034 },
    ],
  },
};

const SKIP_PRELOAD_AUDIO_KEYS = new Set<AudioAssetKey>([
  'sting_uncommon',
  'sting_rare',
  'sting_mythic',
]);

// Deep Asus4 cello/horn voicings for brooding hold/peek tension
const TIER_SUS_CHORD_HZ: Record<EscalationTier, number[]> = {
  common: [],
  uncommon: [82.41, 110.0], // E2, A2
  rare: [55.0, 82.41, 110.0, 146.83], // A1, E2, A2, D3 (deep Asus4)
  mythic_bonus: [55.0, 82.41, 110.0, 146.83, 164.81], // A1..E3
};

// Warm damped low cast-bronze gong partials (3 low partials, zero chime twinkle)
const GONG_PARTIALS: Array<{ ratio: number; gain: number; decayMul: number }> = [
  { ratio: 1.0, gain: 1.0, decayMul: 1.0 },
  { ratio: 1.5, gain: 0.44, decayMul: 0.72 },
  { ratio: 2.0, gain: 0.22, decayMul: 0.48 },
];

class ProceduralSoundEngine implements ISoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private satCurve: Float32Array<ArrayBuffer> | null = null;
  private sampleCache = new Map<AudioAssetKey, AudioBuffer>();
  private loadingSamples = new Set<AudioAssetKey>();
  private auditionTimers: number[] = [];

  private tearLoop: TearLoopNodes | null = null;
  private escalationLoop: EscalationLoopNodes | null = null;

  private volume = 0.88;
  private muted = false;
  private lastCrackleTime = 0;
  private slapIndex = 0;

  private canUseAudio(): boolean {
    return typeof window !== 'undefined' && (
      typeof window.AudioContext !== 'undefined' ||
      typeof (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext !== 'undefined'
    );
  }

  private schedule(ms: number, fn: () => void): void {
    if (typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      this.auditionTimers = this.auditionTimers.filter((t) => t !== id);
      fn();
    }, ms);
    this.auditionTimers.push(id);
  }

  private createPanNode(ctx: AudioContext, pan: number): AudioNode {
    const clamped = Math.max(-0.85, Math.min(0.85, pan));
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamped;
      return panner;
    }
    const pass = ctx.createGain();
    pass.gain.value = 1;
    return pass;
  }

  private buildTavernImpulseResponse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(2, length, sampleRate);

    // Heavy oak chamber early reflections
    const leftTaps = [
      { ms: 19, amp: 0.44 },
      { ms: 31, amp: 0.32 },
      { ms: 46, amp: 0.24 },
      { ms: 64, amp: 0.16 },
    ];
    const rightTaps = [
      { ms: 23, amp: 0.41 },
      { ms: 36, amp: 0.3 },
      { ms: 53, amp: 0.22 },
      { ms: 71, amp: 0.15 },
    ];

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      const taps = ch === 0 ? leftTaps : rightTaps;
      let seed = ch === 0 ? 0x2f6e2b1 : 0x5c4b1a3;
      const rand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed / 4294967296) * 2 - 1;
      };

      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        // Slow low-mid bloom decaying warmly over 1.85s
        const decay = Math.exp((-t * 3.6) / durationSec);
        const dampAlpha = 0.2 - Math.min(0.15, (t / durationSec) * 0.15);
        const white = rand();
        lp += dampAlpha * (white - lp);
        const onset = Math.min(1, t / 0.018);
        data[i] = lp * decay * onset * 0.34;
      }

      for (const tap of taps) {
        const idx = Math.floor((tap.ms / 1000) * sampleRate);
        if (idx >= 0 && idx < length - 2) {
          data[idx] += tap.amp;
          data[idx + 1] += tap.amp * 0.52;
          data[idx + 2] -= tap.amp * 0.14;
        }
      }
    }

    return buffer;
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

      // Deep warm mastering pair: richer chest/sub weight, tamed brittle airiness
      const warmthLowShelf = this.ctx.createBiquadFilter();
      warmthLowShelf.type = 'lowshelf';
      warmthLowShelf.frequency.value = 135;
      if (warmthLowShelf.gain) {
        warmthLowShelf.gain.value = 3.4;
      }

      const airTameHighShelf = this.ctx.createBiquadFilter();
      airTameHighShelf.type = 'highshelf';
      airTameHighShelf.frequency.value = 3400;
      if (airTameHighShelf.gain) {
        airTameHighShelf.gain.value = -4.2;
      }

      // Glue compressor preserves thick cardstock & felt-drum punch
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -8;
      compressor.knee.value = 12;
      compressor.ratio.value = 2.5;
      compressor.attack.value = 0.018;
      compressor.release.value = 0.14;

      master.connect(warmthLowShelf);
      warmthLowShelf.connect(airTameHighShelf);
      airTameHighShelf.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;

      // Deep resonant oak-chamber stereo convolution reverb (1.85s, dark LP 1350Hz)
      const reverbSend = this.ctx.createGain();
      reverbSend.gain.value = 0.36;

      if (typeof this.ctx.createConvolver === 'function') {
        const convolver = this.ctx.createConvolver();
        convolver.buffer = this.buildTavernImpulseResponse(this.ctx, 1.85);
        const wetLp = this.ctx.createBiquadFilter();
        wetLp.type = 'lowpass';
        wetLp.frequency.value = 1350;
        reverbSend.connect(convolver);
        convolver.connect(wetLp);
        wetLp.connect(master);
      } else {
        const taps = [
          { time: 0.031, dampHz: 1150, fb: 0.24 },
          { time: 0.053, dampHz: 920, fb: 0.2 },
        ];
        taps.forEach((tap) => {
          const delay = this.ctx!.createDelay(0.4);
          delay.delayTime.value = tap.time;
          const damp = this.ctx!.createBiquadFilter();
          damp.type = 'lowpass';
          damp.frequency.value = tap.dampHz;
          const feedback = this.ctx!.createGain();
          feedback.gain.value = tap.fb;

          reverbSend.connect(delay);
          delay.connect(damp);
          damp.connect(feedback);
          feedback.connect(delay);
          damp.connect(master);
        });
      }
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
      last = (last + 0.05 * white) / 1.05;
      data[i] = white * 0.44 + last * 0.82;
    }
    return buffer;
  }

  private routeOutput(
    ctx: AudioContext,
    source: AudioNode,
    pan: number,
    reverbLevel = 0,
  ): void {
    if (!this.masterGain) return;
    const panNode = this.createPanNode(ctx, pan);
    source.connect(panNode);
    panNode.connect(this.masterGain);
    if (reverbLevel > 0 && this.reverbSend) {
      const wet = ctx.createGain();
      wet.gain.value = reverbLevel;
      panNode.connect(wet);
      wet.connect(this.reverbSend);
    }
  }

  private tryPlayOverride(
    key: AudioAssetKey,
    playbackRate = 1.0,
    gainLevel = 1.0,
    sendReverb = false,
    highpassHz = 0,
    pan = 0,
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
      if (highpassHz > 0) {
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = highpassHz;
        hp.Q.value = 0.707;
        src.connect(hp);
        hp.connect(g);
      } else {
        src.connect(g);
      }
      this.routeOutput(ctx, g, pan, sendReverb ? 0.34 : 0);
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
    attack?: number;
    reverb?: boolean;
    reverbSend?: number;
    pan?: number;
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
    filter.frequency.setValueAtTime(Math.max(40, opts.freqStart), now);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + opts.duration);
    }

    const gain = ctx.createGain();
    const atk = opts.attack ?? Math.min(0.01, opts.duration * 0.22);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    const wet = opts.reverbSend ?? (opts.reverb ? 0.3 : 0);
    this.routeOutput(ctx, gain, opts.pan ?? 0, wet);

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
    reverbSend?: number;
    pan?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, opts.freqStart), now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + opts.duration);
    }

    const gain = ctx.createGain();
    const attack = opts.attack ?? 0.006;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(gain);
    const wet = opts.reverbSend ?? (opts.reverb ? 0.3 : 0);
    this.routeOutput(ctx, gain, opts.pan ?? 0, wet);

    osc.start(now);
    osc.stop(now + opts.duration + 0.04);
  }

  private getSaturationCurve(): Float32Array<ArrayBuffer> {
    if (!this.satCurve) {
      const samples = 256;
      const curve = new Float32Array(new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT));
      const norm = Math.tanh(1.22);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / (samples - 1) - 1;
        curve[i] = Math.tanh(x * 1.22) / norm;
      }
      this.satCurve = curve;
    }
    return this.satCurve;
  }

  /**
   * Thick 350gsm matte cardstock snap onto leather/walnut.
   */
  private playCardSnapFoley(opts: {
    gainPeak: number;
    brightScale?: number;
    pan?: number;
    delay?: number;
  }): void {
    const bright = opts.brightScale ?? 1.0;
    const pan = opts.pan ?? 0;
    const delay = opts.delay ?? 0;

    this.playNoiseBurst({
      duration: 0.012,
      attack: 0.0012,
      filterType: 'bandpass',
      freqStart: 980 * bright,
      freqEnd: 1850 * bright,
      q: 1.0,
      gainPeak: opts.gainPeak,
      delay,
      pan,
    });
    this.playTone({
      type: 'sine',
      freqStart: 215 * bright,
      freqEnd: 98 * bright,
      duration: 0.026,
      attack: 0.0015,
      gainPeak: opts.gainPeak * 0.52,
      delay,
      pan,
    });
  }

  /**
   * Slow-decaying stereo detuned sub-bass foundation ringing warmly under Rare/Mythic hits.
   */
  private playSubResonanceBloom(opts: {
    duration: number;
    gainPeak: number;
    delay?: number;
    rootHz?: number;
    fifthHz?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const dur = Math.max(0.4, opts.duration);
    const rootHz = opts.rootHz ?? 55.0; // A1
    const fifthHz = opts.fifthHz ?? 82.41; // E2

    const voices = [
      { freq: rootHz, pan: -0.35, detune: -3, gain: opts.gainPeak },
      { freq: fifthHz, pan: 0.35, detune: 3, gain: opts.gainPeak * 0.72 },
    ];

    voices.forEach((v) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(v.freq, now);
      osc.detune.setValueAtTime(v.detune, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      lp.Q.value = 0.72;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(v.gain, now + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(lp);
      lp.connect(env);
      this.routeOutput(ctx, env, v.pan, 0.55);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  /**
   * Lush ensemble French horn / cello voice: 2 detuned sine carriers (-4c/+4c) driven
   * by a 1:1 FM modulator through soft saturation and a dark LP (<= 1150Hz peak).
   */
  private playDeepHornVoice(opts: {
    freq: number;
    freqEnd?: number;
    duration: number;
    attack?: number;
    gainPeak: number;
    modPeak?: number;
    cutoffPeak?: number;
    cutoffSustain?: number;
    detune?: number;
    vibrato?: boolean;
    pan?: number;
    reverbSend?: number;
    delay?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const dur = Math.max(0.08, opts.duration);
    const atk = Math.min(dur * 0.65, opts.attack ?? 0.052);
    const baseDetune = opts.detune ?? 0;

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(Math.max(28, opts.freq), now);
    if (opts.freqEnd !== undefined && Math.abs(opts.freqEnd - opts.freq) > 0.2) {
      mod.frequency.exponentialRampToValueAtTime(Math.max(28, opts.freqEnd), now + dur * 0.85);
    }

    const modGain = ctx.createGain();
    const indexPeak = opts.freq * (opts.modPeak ?? 0.68);
    modGain.gain.setValueAtTime(Math.max(0.001, indexPeak * 0.16), now);
    modGain.gain.linearRampToValueAtTime(indexPeak, now + atk * 1.15);
    modGain.gain.exponentialRampToValueAtTime(Math.max(0.001, indexPeak * 0.24), now + dur);

    // Pair of gently detuned carriers (-4c / +4c) for warm ensemble resonance
    const carrierMix = ctx.createGain();
    carrierMix.gain.value = 0.58;

    const carriers = [-4, 4].map((spread) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.max(28, opts.freq), now);
      if (opts.freqEnd !== undefined && Math.abs(opts.freqEnd - opts.freq) > 0.2) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(28, opts.freqEnd), now + dur * 0.85);
      }
      osc.detune.setValueAtTime(baseDetune + spread, now);
      modGain.connect(osc.frequency);
      osc.connect(carrierMix);
      return osc;
    });

    let vibOsc: OscillatorNode | null = null;
    if (opts.vibrato && dur >= 0.48) {
      vibOsc = ctx.createOscillator();
      vibOsc.type = 'sine';
      vibOsc.frequency.value = 4.3;
      const vibGain = ctx.createGain();
      vibGain.gain.setValueAtTime(0.0001, now);
      vibGain.gain.linearRampToValueAtTime(opts.freq * 0.005, now + Math.min(0.35, dur * 0.48));
      vibOsc.connect(vibGain);
      carriers.forEach((c) => vibGain.connect(c.frequency));
    }

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.getSaturationCurve();
    shaper.oversample = '2x';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.72;
    const peakHz = Math.min(1150, opts.cutoffPeak ?? Math.max(360, opts.freq * 3.8));
    const susHz = Math.min(460, opts.cutoffSustain ?? Math.max(190, opts.freq * 1.65));
    filter.frequency.setValueAtTime(Math.max(110, susHz * 0.78), now);
    filter.frequency.linearRampToValueAtTime(Math.max(160, peakHz), now + atk * 1.2);
    filter.frequency.exponentialRampToValueAtTime(Math.max(110, susHz), now + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(opts.gainPeak, now + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    mod.connect(modGain);
    carrierMix.connect(shaper);
    shaper.connect(filter);
    filter.connect(env);
    this.routeOutput(ctx, env, opts.pan ?? 0, opts.reverbSend ?? 0.58);

    mod.start(now);
    carriers.forEach((c) => c.start(now));
    if (vibOsc) vibOsc.start(now);
    mod.stop(now + dur + 0.06);
    carriers.forEach((c) => c.stop(now + dur + 0.06));
    if (vibOsc) vibOsc.stop(now + dur + 0.06);
  }

  /**
   * Dark damped cast-bronze gong / wax-seal weight (low register only, 3 partials, LP 820Hz).
   */
  private playDeepResonantGong(opts: {
    freq: number;
    duration: number;
    gainPeak: number;
    pan?: number;
    reverbSend?: number;
    delay?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const pan = opts.pan ?? 0;

    this.playNoiseBurst({
      duration: 0.015,
      attack: 0.002,
      filterType: 'bandpass',
      freqStart: 380,
      freqEnd: 185,
      q: 1.4,
      gainPeak: opts.gainPeak * 0.44,
      delay: opts.delay ?? 0,
      pan,
    });

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 820;
    filter.Q.value = 0.72;
    this.routeOutput(ctx, filter, pan, opts.reverbSend ?? 0.64);

    GONG_PARTIALS.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.max(28, opts.freq * p.ratio), now);

      const g = ctx.createGain();
      const pDur = Math.max(0.12, opts.duration * p.decayMul);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(opts.gainPeak * p.gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + pDur);

      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + pDur + 0.06);
    });
  }

  /**
   * Felt-mallet hearth drum / seismic chest thump.
   */
  private playHearthDrum(opts: {
    startHz: number;
    endHz: number;
    duration: number;
    gainPeak: number;
    pan?: number;
    delay?: number;
    reverbSend?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + (opts.delay ?? 0);
    const pan = opts.pan ?? 0;

    this.playTone({
      type: 'sine',
      freqStart: opts.startHz,
      freqEnd: opts.endHz,
      duration: opts.duration,
      attack: 0.002,
      gainPeak: opts.gainPeak,
      delay: opts.delay,
      pan,
      reverbSend: opts.reverbSend ?? 0.36,
    });

    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(128, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(64, now + Math.max(0.09, opts.duration * 0.7));
    const bodyLp = ctx.createBiquadFilter();
    bodyLp.type = 'lowpass';
    bodyLp.frequency.value = 340;
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(opts.gainPeak * 0.5, now + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.11, opts.duration * 0.78));
    bodyOsc.connect(bodyLp);
    bodyLp.connect(bodyGain);
    this.routeOutput(ctx, bodyGain, pan, 0.28);
    bodyOsc.start(now);
    bodyOsc.stop(now + opts.duration + 0.05);

    this.playNoiseBurst({
      duration: 0.018,
      attack: 0.0015,
      filterType: 'bandpass',
      freqStart: 480,
      freqEnd: 190,
      q: 1.2,
      gainPeak: opts.gainPeak * 0.5,
      delay: opts.delay,
      pan,
    });
  }

  /**
   * Heavy burnished gold-leaf sheath glide for Gilded Foil pulls.
   */
  private playBurnishedFoilGlint(opts: { pan?: number; delay?: number }): void {
    const pan = opts.pan ?? 0;
    const delay = opts.delay ?? 0.03;

    this.playNoiseBurst({
      duration: 0.12,
      attack: 0.022,
      filterType: 'bandpass',
      freqStart: 540,
      freqEnd: 1280,
      q: 2.5,
      gainPeak: 0.1,
      delay,
      pan: pan * 0.5,
      reverbSend: 0.44,
    });
    this.playNoiseBurst({
      duration: 0.14,
      attack: 0.015,
      filterType: 'bandpass',
      freqStart: 1280,
      freqEnd: 620,
      q: 2.5,
      gainPeak: 0.088,
      delay: delay + 0.11,
      pan: pan * 0.5,
      reverbSend: 0.5,
    });

    this.playDeepHornVoice({
      freq: 110.0,
      duration: 0.85,
      attack: 0.038,
      gainPeak: 0.09,
      modPeak: 0.62,
      cutoffPeak: 760,
      cutoffSustain: 380,
      delay,
      pan: Math.max(-0.6, pan - 0.24),
      reverbSend: 0.58,
    });
    this.playDeepHornVoice({
      freq: 164.81,
      duration: 0.88,
      attack: 0.044,
      gainPeak: 0.082,
      modPeak: 0.6,
      cutoffPeak: 780,
      cutoffSustain: 400,
      delay: delay + 0.032,
      pan: Math.min(0.6, pan + 0.24),
      reverbSend: 0.6,
    });
  }

  /**
   * Paired fibrous parchment rip + staggered foil-crease crinkle snap.
   */
  private emitRipCrinkleCluster(normSpeed: number, progress: number, panBase = 0.08): void {
    const panJitter = panBase + (Math.random() - 0.5) * 0.34;
    // Primary thick parchment fiber rip
    this.playNoiseBurst({
      duration: 0.014 + Math.random() * 0.008,
      attack: 0.0012,
      filterType: 'bandpass',
      freqStart: 750 + progress * 380 + Math.random() * 420,
      q: 1.6,
      gainPeak: (0.13 + progress * 0.07) * normSpeed,
      pan: panJitter,
    });
    // Secondary staggered (+8..16ms) foil-crease crinkle snap
    this.playNoiseBurst({
      duration: 0.006 + Math.random() * 0.006,
      attack: 0.001,
      filterType: 'bandpass',
      freqStart: 1800 + progress * 550 + Math.random() * 650,
      q: 2.2,
      gainPeak: (0.09 + progress * 0.05) * normSpeed,
      delay: 0.008 + Math.random() * 0.008,
      pan: panJitter + (Math.random() - 0.5) * 0.2,
    });
  }

  private playWoodKnock(opts: {
    bodyHz: number;
    cavityHz: number;
    duration: number;
    gainPeak: number;
    delay?: number;
    reverb?: boolean;
    pan?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const pan = opts.pan ?? 0;
    const exciter = ctx.createBufferSource();
    exciter.buffer = this.noiseBuffer;
    const offset = Math.random() * Math.max(0.1, this.noiseBuffer.duration - 0.03);

    const excEnv = ctx.createGain();
    excEnv.gain.setValueAtTime(0.0001, now);
    excEnv.gain.linearRampToValueAtTime(1.0, now + 0.0015);
    excEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.value = Math.max(40, opts.bodyHz);
    bodyFilter.Q.value = 5.5;

    const cavityFilter = ctx.createBiquadFilter();
    cavityFilter.type = 'bandpass';
    cavityFilter.frequency.value = Math.max(60, opts.cavityHz);
    cavityFilter.Q.value = 6.5;

    const cavityMix = ctx.createGain();
    cavityMix.gain.value = 0.58;

    const outGain = ctx.createGain();
    outGain.gain.value = opts.gainPeak;

    exciter.connect(excEnv);
    excEnv.connect(bodyFilter);
    excEnv.connect(cavityFilter);
    bodyFilter.connect(outGain);
    cavityFilter.connect(cavityMix);
    cavityMix.connect(outGain);
    this.routeOutput(ctx, outGain, pan, opts.reverb ? 0.28 : 0);

    exciter.start(now, offset, 0.03);

    this.playTone({
      type: 'sine',
      freqStart: opts.bodyHz * 1.12,
      freqEnd: opts.bodyHz * 0.88,
      duration: Math.max(0.035, opts.duration * 0.65),
      attack: 0.002,
      gainPeak: opts.gainPeak * 0.48,
      delay: opts.delay,
      pan,
    });
  }

  private playPercussiveStrike(opts: {
    voices: StrikeVoice[];
    duration: number;
    attack: number;
    gainPeak: number;
    cutoffStart: number;
    cutoffEnd: number;
    q: number;
    pitchStartRatio?: number;
    pitchEndRatio?: number;
    reverbSend: number;
    delay?: number;
    pan?: number;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || opts.voices.length === 0) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const totalDur = Math.max(0.05, opts.duration);
    const tPeak = now + Math.max(0.001, Math.min(totalDur * 0.5, opts.attack));
    const tEnd = now + totalDur;

    const mixGain = ctx.createGain();
    mixGain.gain.value = 1 / Math.sqrt(opts.voices.length);

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.getSaturationCurve();
    shaper.oversample = '2x';

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = opts.q;
    filter.frequency.setValueAtTime(Math.max(40, opts.cutoffStart), now);
    if (opts.cutoffEnd !== opts.cutoffStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.cutoffEnd), tEnd);
    }

    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0.0001, now);
    envGain.gain.linearRampToValueAtTime(Math.max(0.0002, opts.gainPeak), tPeak);
    envGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);

    mixGain.connect(shaper);
    shaper.connect(filter);
    filter.connect(envGain);
    this.routeOutput(ctx, envGain, opts.pan ?? 0, opts.reverbSend);

    const pitchStartRatio = opts.pitchStartRatio ?? 1.0;
    const pitchEndRatio = opts.pitchEndRatio ?? 1.0;
    opts.voices.forEach((voice) => {
      const vNow = Math.min(tEnd - 0.025, now + Math.max(0, voice.onsetDelay ?? 0));
      const vPeak = Math.min(tEnd - 0.015, Math.max(vNow + 0.002, tPeak + (voice.onsetDelay ?? 0)));

      const osc = ctx.createOscillator();
      osc.type = voice.type;
      const baseTarget = Math.max(20, voice.freq * pitchEndRatio);
      const startRatio = voice.attackPitchRatio ?? pitchStartRatio;
      const startFreq = Math.max(20, voice.freq * startRatio);
      osc.frequency.setValueAtTime(startFreq, vNow);
      if (voice.attackPitchRatio !== undefined) {
        const settleTime = Math.min(tEnd, vNow + Math.min(0.022, totalDur * 0.45));
        osc.frequency.exponentialRampToValueAtTime(baseTarget, settleTime);
      } else if (Math.abs(baseTarget - startFreq) > 0.05) {
        osc.frequency.exponentialRampToValueAtTime(baseTarget, tEnd);
      }
      if (voice.detune) {
        osc.detune.setValueAtTime(voice.detune, vNow);
      }

      const oscGain = ctx.createGain();
      if (voice.decayScale !== undefined && voice.decayScale < 1) {
        const vEnd = Math.min(tEnd, Math.max(vPeak + 0.01, vNow + totalDur * Math.max(0.08, voice.decayScale)));
        oscGain.gain.setValueAtTime(Math.max(0.0002, voice.gain), vNow);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, vEnd);
      } else {
        oscGain.gain.value = voice.gain;
      }

      osc.connect(oscGain);
      oscGain.connect(mixGain);
      osc.start(vNow);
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

  /**
   * Realistic 4-stage mechanical walnut & brass collector's box opening (pure synthesis,
   * synced to BoosterBox.tsx 0 -> 480ms lid swing; bypasses box_latch_open.wav).
   */
  playBoxOpen(): void {
    // Stage 1 (0ms): Crisp solid brass clasp unlatch
    this.playNoiseBurst({
      duration: 0.007,
      attack: 0.001,
      filterType: 'bandpass',
      freqStart: 1600,
      q: 2.2,
      gainPeak: 0.24,
      pan: -0.06,
      reverbSend: 0.16,
    });
    // Two tightly damped (26ms) metallic clasp modal pings
    this.playTone({
      type: 'sine',
      freqStart: 1280,
      duration: 0.026,
      attack: 0.001,
      gainPeak: 0.075,
      pan: -0.08,
      reverbSend: 0.14,
    });
    this.playTone({
      type: 'sine',
      freqStart: 1940,
      duration: 0.024,
      attack: 0.001,
      gainPeak: 0.055,
      pan: 0.06,
      reverbSend: 0.12,
    });
    // Dry latch release snap at +24ms
    this.playNoiseBurst({
      duration: 0.01,
      attack: 0.0012,
      filterType: 'bandpass',
      freqStart: 1320,
      freqEnd: 780,
      q: 1.8,
      gainPeak: 0.18,
      delay: 0.024,
      pan: 0.04,
      reverbSend: 0.16,
    });

    // Stage 2 (+45ms): Soft wooden lid lift & velvet-seal air release
    this.playNoiseBurst({
      duration: 0.18,
      attack: 0.035,
      filterType: 'bandpass',
      freqStart: 160,
      freqEnd: 360,
      q: 1.3,
      gainPeak: 0.13,
      delay: 0.045,
      pan: 0,
      reverbSend: 0.22,
    });

    // Stage 3 (+115, +160, +215ms): Subtle dry wooden hinge friction micro-ticks
    const hingeTicks = [
      { delay: 0.115, freq: 440, pan: -0.14 },
      { delay: 0.16, freq: 560, pan: 0.02 },
      { delay: 0.215, freq: 610, pan: 0.12 },
    ];
    hingeTicks.forEach((tick) => {
      this.playNoiseBurst({
        duration: 0.012,
        attack: 0.002,
        filterType: 'bandpass',
        freqStart: tick.freq,
        q: 4.2,
        gainPeak: 0.045,
        delay: tick.delay,
        pan: tick.pan,
        reverbSend: 0.14,
      });
    });

    // Stage 4 (+395ms): Solid hollow walnut lid-stop THUNK-SETTLE
    this.playWoodKnock({
      bodyHz: 108,
      cavityHz: 235,
      duration: 0.11,
      gainPeak: 0.44,
      delay: 0.395,
      reverb: true,
      pan: 0,
    });
    this.playTone({
      type: 'sine',
      freqStart: 90,
      freqEnd: 42,
      duration: 0.12,
      attack: 0.003,
      gainPeak: 0.26,
      delay: 0.395,
      pan: 0,
      reverbSend: 0.24,
    });
  }

  playPackSlap(index: number): void {
    const keys: AudioAssetKey[] = ['pack_slap_01', 'pack_slap_02', 'pack_slap_03'];
    const key = keys[index % keys.length];
    const climb = 0.92 + Math.min(7, index) * 0.022;
    const pan = Math.min(0.65, 0.22 + (index % 4) * 0.09);

    this.tryPlayOverride(key, climb, 0.36, true, 120, pan);

    this.playCardSnapFoley({ gainPeak: 0.2, brightScale: 0.86 + index * 0.018, pan });
    this.playWoodKnock({
      bodyHz: 132 * climb,
      cavityHz: 295 * climb,
      duration: 0.068,
      gainPeak: 0.32,
      reverb: true,
      pan,
    });
    this.playTone({
      type: 'sine',
      freqStart: 108 * climb,
      freqEnd: 46 * climb,
      duration: 0.105,
      attack: 0.0025,
      gainPeak: 0.19,
      pan,
    });
  }

  playPackPickup(): void {
    this.tryPlayOverride('card_slide', 0.86, 0.44, false, 650, 0.32);
    this.playCardSnapFoley({ gainPeak: 0.14, brightScale: 0.84, pan: 0.32 });
    this.playNoiseBurst({
      duration: 0.1,
      filterType: 'bandpass',
      freqStart: 700,
      freqEnd: 1320,
      q: 1.6,
      gainPeak: 0.09,
      pan: 0.3,
    });
  }

  updateTearCrinkle(velocity: number, progress: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const speed = Math.max(0, Math.min(3.5, Math.abs(velocity)));
    const normSpeed = Math.min(1, speed / 1.35);
    const foleyEnabled = getOptionalAudioPath('pack_tear_loop') !== null;
    const foleyTearBuffer = foleyEnabled ? this.sampleCache.get('pack_tear_loop') ?? null : null;

    if (!this.tearLoop) {
      const source = ctx.createBufferSource();
      source.buffer = foleyTearBuffer ?? this.noiseBuffer;
      source.loop = true;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = foleyTearBuffer ? 420 : 520;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = foleyTearBuffer ? 'lowpass' : 'bandpass';
      bandpass.frequency.value = foleyTearBuffer ? 2400 : 1280;
      bandpass.Q.value = foleyTearBuffer ? 0.72 : 1.35;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      // Very quiet low tension undertone so ripping & crinkling dominate
      const tensionOsc = ctx.createOscillator();
      tensionOsc.type = 'triangle';
      tensionOsc.frequency.value = 95;
      const tensionGain = ctx.createGain();
      tensionGain.gain.value = 0.0001;

      source.connect(highpass);
      highpass.connect(bandpass);
      bandpass.connect(gain);
      this.routeOutput(ctx, gain, 0.14, 0.14);

      tensionOsc.connect(tensionGain);
      this.routeOutput(ctx, tensionGain, 0.08, 0.18);

      source.start();
      tensionOsc.start();

      this.tearLoop = { source, bandpass, highpass, gain, tensionOsc, tensionGain };
    }

    const now = ctx.currentTime;
    if (foleyTearBuffer && this.tearLoop.source.buffer === foleyTearBuffer) {
      const rate = 0.85 + normSpeed * 0.48;
      const targetGain = normSpeed > 0.015 ? 0.14 + normSpeed * 0.16 : 0.0001;
      const cutoff = 1650 + progress * 680 + normSpeed * 520;
      this.tearLoop.source.playbackRate.setTargetAtTime(rate, now, 0.04);
      this.tearLoop.highpass.frequency.setTargetAtTime(420, now, 0.03);
      this.tearLoop.bandpass.frequency.setTargetAtTime(Math.min(2400, cutoff), now, 0.03);
      this.tearLoop.gain.gain.setTargetAtTime(targetGain, now, 0.025);
    } else {
      // Fuller fibrous rip bed (650..2100Hz, gain 0.12..0.26 while dragging)
      const targetGain = normSpeed > 0.015 ? 0.12 + normSpeed * 0.14 : 0.0001;
      const centerFreq = 650 + progress * 850 + normSpeed * 600;

      this.tearLoop.bandpass.frequency.setTargetAtTime(Math.min(2100, centerFreq), now, 0.025);
      this.tearLoop.highpass.frequency.setTargetAtTime(460 + progress * 240, now, 0.03);
      this.tearLoop.gain.gain.setTargetAtTime(targetGain, now, 0.02);
    }

    if (this.tearLoop.tensionOsc && this.tearLoop.tensionGain) {
      const tensionAmt = Math.max(0, Math.min(1, progress / 0.88));
      const tensionHz = 95 + tensionAmt * 60;
      const tensionVol = normSpeed > 0.02 ? 0.01 + tensionAmt * 0.012 : 0.0001;
      this.tearLoop.tensionOsc.frequency.setTargetAtTime(tensionHz, now, 0.05);
      this.tearLoop.tensionGain.gain.setTargetAtTime(tensionVol, now, 0.04);
    }

    // Clustered irregular double-snaps (parchment fiber rip + staggered foil crease snap)
    const crackleInterval = Math.max(0.016, 0.044 - normSpeed * 0.022 - progress * 0.006);
    if (normSpeed > 0.06 && now - this.lastCrackleTime > crackleInterval) {
      this.lastCrackleTime = now;
      this.emitRipCrinkleCluster(normSpeed, progress, 0.1);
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
    if (nodes.tensionGain) {
      nodes.tensionGain.gain.cancelScheduledValues(now);
      nodes.tensionGain.gain.setTargetAtTime(0.0001, now, 0.025);
    }
    try {
      nodes.source.stop(now + 0.12);
    } catch {
      // Already stopped
    }
    if (nodes.tensionOsc) {
      try {
        nodes.tensionOsc.stop(now + 0.12);
      } catch {
        // Already stopped
      }
    }
  }

  playTearSnap(kind: 'puncture' | 'breakthrough'): void {
    if (kind === 'puncture') {
      // Crisp double foil-notch rip-crunch + soft give
      this.playNoiseBurst({
        duration: 0.028,
        attack: 0.0015,
        filterType: 'bandpass',
        freqStart: 1250,
        freqEnd: 740,
        q: 1.6,
        gainPeak: 0.24,
        pan: 0.16,
      });
      this.playNoiseBurst({
        duration: 0.022,
        attack: 0.0012,
        filterType: 'bandpass',
        freqStart: 2100,
        freqEnd: 1180,
        q: 2.0,
        gainPeak: 0.18,
        delay: 0.018,
        pan: 0.22,
      });
      this.playTone({
        type: 'sine',
        freqStart: 160,
        freqEnd: 72,
        duration: 0.06,
        attack: 0.002,
        gainPeak: 0.14,
        pan: 0.14,
      });
    } else {
      // Three rapid staggered serrated fiber-rip bursts + foil crease snap
      [0, 0.018, 0.038].forEach((delay, idx) => {
        this.playNoiseBurst({
          duration: 0.022,
          attack: 0.0012,
          filterType: 'bandpass',
          freqStart: 960 + idx * 320,
          freqEnd: 560 + idx * 140,
          q: 1.7,
          gainPeak: 0.24 - idx * 0.025,
          delay,
          pan: 0.12 + idx * 0.06,
        });
      });
      this.playNoiseBurst({
        duration: 0.016,
        attack: 0.001,
        filterType: 'bandpass',
        freqStart: 2400,
        freqEnd: 1300,
        q: 2.2,
        gainPeak: 0.16,
        delay: 0.028,
        pan: 0.24,
      });
    }
  }

  /**
   * Rip-and-crinkle separation cascade followed by a muted, understated pressure release.
   */
  playTearPop(): void {
    // Attenuated muted legacy layer only (never loud or boomy)
    this.tryPlayOverride('pack_tear_pop', 0.94, 0.16, false, 220, 0);

    // 1. Final tearing-free foil crinkle & separation cascade (0..130ms)
    const rips = [
      { delay: 0.0, freq: 1120, gain: 0.22, pan: 0.14 },
      { delay: 0.032, freq: 1680, gain: 0.19, pan: 0.24 },
      { delay: 0.068, freq: 940, gain: 0.16, pan: 0.06 },
    ];
    rips.forEach((r) => {
      this.playNoiseBurst({
        duration: 0.048,
        attack: 0.002,
        filterType: 'bandpass',
        freqStart: r.freq,
        freqEnd: r.freq * 0.56,
        q: 1.4,
        gainPeak: r.gain,
        delay: r.delay,
        pan: r.pan,
        reverbSend: 0.2,
      });
      this.playNoiseBurst({
        duration: 0.018,
        attack: 0.0012,
        filterType: 'bandpass',
        freqStart: r.freq * 1.9,
        q: 2.2,
        gainPeak: r.gain * 0.55,
        delay: r.delay + 0.014,
        pan: r.pan + 0.08,
      });
    });

    // 2. Muted soft muffled pressure release (less than half old volume)
    this.playTone({
      type: 'sine',
      freqStart: 118,
      freqEnd: 46,
      duration: 0.095,
      attack: 0.003,
      gainPeak: 0.14,
      delay: 0.055,
      reverbSend: 0.18,
    });

    // 3. Soft understated low warm settle (saves big horns strictly for card reveals!)
    this.playSubResonanceBloom({
      duration: 0.55,
      gainPeak: 0.045,
      delay: 0.06,
      rootHz: 55.0,
      fifthHz: 82.41,
    });
  }

  playPackRipAudition(): void {
    this.unlock();
    this.stopTearCrinkle();
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const ms = i * 56;
      const progress = Math.min(0.88, (i + 1) / (steps + 1));
      const velocity = 0.85 + Math.sin((i / steps) * Math.PI) * 0.6;
      this.schedule(ms, () => {
        this.updateTearCrinkle(velocity, progress);
      });
    }
    this.schedule(60, () => this.playTearSnap('puncture'));
    this.schedule(500, () => this.playTearSnap('breakthrough'));
    this.schedule(640, () => {
      this.stopTearCrinkle();
      this.playTearPop();
    });
  }

  playCardSlide(): void {
    this.tryPlayOverride('card_slide', 0.92 + Math.random() * 0.05, 0.42, false, 800);
    this.playCardSnapFoley({ gainPeak: 0.1, brightScale: 0.84 });
    this.playNoiseBurst({
      duration: 0.1,
      filterType: 'bandpass',
      freqStart: 760,
      freqEnd: 1380,
      q: 1.25,
      gainPeak: 0.09,
    });
  }

  playCardPress(tier: EscalationTier): void {
    this.playNoiseBurst({
      duration: 0.012,
      attack: 0.0012,
      filterType: 'bandpass',
      freqStart: 860,
      freqEnd: 520,
      q: 1.2,
      gainPeak: 0.17,
      pan: -0.36,
    });
    this.playTone({
      type: 'sine',
      freqStart: 132,
      freqEnd: 64,
      duration: 0.028,
      attack: 0.0015,
      gainPeak: 0.13,
      pan: -0.36,
    });
    if (tier === 'rare' || tier === 'mythic_bonus') {
      const freq = tier === 'mythic_bonus' ? 55.0 : 65.41;
      this.playTone({
        type: 'triangle',
        freqStart: freq,
        freqEnd: freq * 1.03,
        duration: 0.24,
        attack: 0.016,
        gainPeak: tier === 'mythic_bonus' ? 0.16 : 0.105,
        pan: -0.32,
        reverbSend: 0.42,
      });
    }
  }

  playCardPlace(tier: EscalationTier, opts?: { pan?: number }): void {
    const pan = Math.max(-0.75, Math.min(0.75, opts?.pan ?? 0));
    const scale = tier === 'mythic_bonus' ? 1.22 : tier === 'rare' ? 1.1 : 1.0;

    // Clean weighted cardstock-on-oak placement thud (no musical fanfare)
    this.playCardSnapFoley({ gainPeak: 0.22 * scale, brightScale: 0.85, pan });
    this.playWoodKnock({
      bodyHz: tier === 'mythic_bonus' ? 112 : 124,
      cavityHz: tier === 'mythic_bonus' ? 255 : 280,
      duration: 0.075,
      gainPeak: 0.36 * scale,
      reverb: true,
      pan,
    });
    this.playTone({
      type: 'sine',
      freqStart: 96,
      freqEnd: 38,
      duration: 0.1,
      attack: 0.002,
      gainPeak: 0.22 * scale,
      pan,
      reverbSend: 0.2,
    });
  }

  playCardFlipLaunch(tier: EscalationTier, opts?: FlipLaunchOptions): void {
    const profile = LAUNCH_PUNCH_PROFILES[tier];
    const tierIdx = tier === 'common' ? 0 : tier === 'uncommon' ? 1 : tier === 'rare' ? 2 : 3;
    const comboIndex = Math.max(0, opts?.comboIndex ?? 0);
    const comboPitch = 1 + Math.min(7, comboIndex) * 0.01;
    const pan = opts?.pan ?? -0.34;
    const flipSec = Math.max(
      0.18,
      opts?.flipDurationSec ??
        (ESCALATION_PROFILES[tier].flipDurationMs + ESCALATION_PROFILES[tier].apexHangMs) / 1000,
    );
    const jitter = 0.98 + Math.random() * 0.04;

    this.tryPlayOverride(
      'card_slide',
      (1.0 - tierIdx * 0.04) * jitter,
      0.38 + tierIdx * 0.04,
      false,
      800,
      pan,
    );

    this.playCardSnapFoley({
      gainPeak: profile.snapGain,
      brightScale: (0.9 + tierIdx * 0.03) * jitter,
      pan,
    });

    this.playNoiseBurst({
      duration: profile.whipDuration,
      filterType: 'bandpass',
      freqStart: 420 * jitter * comboPitch,
      freqEnd: 1180 * jitter * comboPitch,
      q: 0.85,
      gainPeak: profile.whipGain,
      pan,
      reverbSend: tier === 'common' ? 0.1 : 0.34,
    });

    const pitchedVoices = profile.voices.map((v) => ({
      ...v,
      freq: v.freq * comboPitch,
    }));
    this.playPercussiveStrike({
      voices: pitchedVoices,
      duration: profile.duration,
      attack: profile.attack,
      gainPeak: profile.gainPeak,
      cutoffStart: profile.cutoffStart,
      cutoffEnd: profile.cutoffEnd,
      q: profile.q,
      pitchStartRatio: profile.pitchStartRatio,
      pitchEndRatio: profile.pitchEndRatio,
      reverbSend: profile.reverbSend,
      pan,
    });

    // Deep rumbling anticipation riser (cuts cleanly ~35ms before slam)
    const riserDur = Math.max(0.16, flipSec - 0.035);
    if (tier === 'uncommon') {
      this.playNoiseBurst({
        duration: riserDur,
        attack: riserDur * 0.72,
        filterType: 'bandpass',
        freqStart: 220,
        freqEnd: 680,
        q: 1.0,
        gainPeak: 0.095,
        pan: pan * 0.5,
        reverbSend: 0.36,
      });
    } else if (tier === 'rare') {
      this.playDeepHornVoice({
        freq: 110.0,
        duration: riserDur,
        attack: riserDur * 0.76,
        gainPeak: 0.095,
        modPeak: 0.65,
        cutoffPeak: 820,
        cutoffSustain: 380,
        pan: -0.24,
        reverbSend: 0.48,
      });
      this.playDeepHornVoice({
        freq: 146.83,
        freqEnd: 164.81,
        duration: riserDur,
        attack: riserDur * 0.78,
        gainPeak: 0.088,
        modPeak: 0.66,
        cutoffPeak: 880,
        cutoffSustain: 420,
        pan: 0.24,
        reverbSend: 0.5,
      });
    } else if (tier === 'mythic_bonus') {
      // Deep rumbling forge inhale: A1 -> E2, E2 -> A2 + dark furnace whoosh 130 -> 620Hz
      this.playDeepHornVoice({
        freq: 55.0,
        freqEnd: 82.41,
        duration: riserDur,
        attack: riserDur * 0.8,
        gainPeak: 0.145,
        modPeak: 0.82,
        cutoffPeak: 920,
        cutoffSustain: 380,
        pan: -0.3,
        reverbSend: 0.56,
      });
      this.playDeepHornVoice({
        freq: 82.41,
        freqEnd: 110.0,
        duration: riserDur,
        attack: riserDur * 0.82,
        gainPeak: 0.125,
        modPeak: 0.8,
        cutoffPeak: 980,
        cutoffSustain: 420,
        pan: 0.3,
        reverbSend: 0.58,
      });
      this.playNoiseBurst({
        duration: riserDur,
        attack: riserDur * 0.82,
        filterType: 'bandpass',
        freqStart: 130,
        freqEnd: 620,
        q: 1.0,
        gainPeak: 0.16,
        pan: 0,
        reverbSend: 0.42,
      });
    }
  }

  playCardSnapBack(): void {
    this.playNoiseBurst({
      duration: 0.055,
      filterType: 'bandpass',
      freqStart: 860,
      freqEnd: 410,
      q: 1.4,
      gainPeak: 0.11,
      pan: -0.28,
    });
    this.playTone({
      type: 'sine',
      freqStart: 118,
      freqEnd: 54,
      duration: 0.065,
      attack: 0.0025,
      gainPeak: 0.14,
      pan: -0.28,
    });
  }

  playSweepOff(): void {
    this.playNoiseBurst({
      duration: 0.28,
      filterType: 'bandpass',
      freqStart: 960,
      freqEnd: 340,
      q: 1.25,
      gainPeak: 0.13,
      pan: -0.22,
      reverbSend: 0.34,
    });
    this.playCardSnapFoley({ gainPeak: 0.12, brightScale: 0.82, pan: -0.35, delay: 0.04 });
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
      const freqs = TIER_SUS_CHORD_HZ[tier];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      filter.Q.value = tier === 'mythic_bonus' ? 1.15 : 0.9;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      const oscs = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        const oscGain = ctx.createGain();
        oscGain.gain.value = idx === 0 ? 0.48 : 0.3;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = tier === 'mythic_bonus' ? 3.5 : 2.4;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = tier === 'mythic_bonus' ? 42 : 24;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      filter.connect(gain);
      this.routeOutput(ctx, gain, -0.2, tier === 'mythic_bonus' ? 0.5 : 0.34);

      this.escalationLoop = { oscs, filter, gain, lfo, lfoGain, tier };
    }

    const now = ctx.currentTime;
    const baseGain =
      tier === 'uncommon' ? 0.075 : tier === 'rare' ? 0.125 : 0.17;
    const targetGain = baseGain * (0.28 + 0.72 * clamped * clamped);
    // Filter cutoff capped cleanly <= 780Hz for deep brooding Asus4 tension
    const cutoff =
      tier === 'uncommon'
        ? 200 + clamped * 320
        : tier === 'rare'
          ? 185 + clamped * 440
          : 180 + clamped * 600;

    this.escalationLoop.filter.frequency.setTargetAtTime(Math.min(780, cutoff), now, 0.05);
    this.escalationLoop.gain.gain.setTargetAtTime(targetGain, now, 0.05);

    const freqs = TIER_SUS_CHORD_HZ[tier];
    this.escalationLoop.oscs.forEach((osc, idx) => {
      const pitchBend = 1 + clamped * (tier === 'mythic_bonus' ? 0.022 : 0.01);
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
    if (nodes.lfo) {
      try {
        nodes.lfo.stop(now + 0.22);
      } catch {
        // Already stopped
      }
    }
  }

  playCardKerplunk(tier: EscalationTier, opts?: CardKerplunkOptions): void {
    const profile = REVEAL_PUNCH_PROFILES[tier];
    const isHeavy = tier === 'rare' || tier === 'mythic_bonus';
    const tierIdx = tier === 'common' ? 0 : tier === 'uncommon' ? 1 : tier === 'rare' ? 2 : 3;
    const pan = Math.max(-0.75, Math.min(0.75, opts?.pan ?? 0));
    const comboIndex = Math.max(0, opts?.comboIndex ?? 0);
    const jitter = 0.98 + Math.random() * 0.04;

    const foleyKey = isHeavy ? 'card_kerplunk_heavy' : 'card_kerplunk_light';
    this.tryPlayOverride(foleyKey, profile.foleyRate * jitter, profile.foleyGain, isHeavy, 95, pan);
    this.tryPlayOverride(
      'card_slide',
      (tier === 'common' ? 1.12 : 1.02) * jitter,
      0.24 + tierIdx * 0.04,
      false,
      800,
      pan,
    );
    if (tier !== 'common') {
      const slapKeys: AudioAssetKey[] = ['pack_slap_01', 'pack_slap_02', 'pack_slap_03'];
      const slapKey = slapKeys[this.slapIndex++ % slapKeys.length];
      this.tryPlayOverride(slapKey, 1.02 * jitter, 0.24 + (tierIdx - 1) * 0.08, isHeavy, 120, pan);
    }

    // Dry heavy cardstock-on-oak THWACK
    this.playNoiseBurst({
      duration: profile.crackDuration,
      attack: 0.0015,
      filterType: 'bandpass',
      freqStart: profile.crackFreqStart * jitter,
      freqEnd: profile.crackFreqEnd * jitter,
      q: 0.9,
      gainPeak: profile.crackGain,
      pan,
      reverbSend: isHeavy ? 0.34 : 0.14,
    });

    // Deep oak wood knock
    this.playWoodKnock({
      bodyHz: profile.woodBodyHz * jitter,
      cavityHz: profile.woodCavityHz * jitter,
      duration: profile.knockDuration,
      gainPeak: profile.knockGain,
      reverb: true,
      pan,
    });

    // Deep chest weight thump
    this.playTone({
      type: 'sine',
      freqStart: profile.kickFreqStart * jitter,
      freqEnd: profile.kickFreqEnd,
      duration: profile.kickDuration,
      attack: 0.002,
      gainPeak: profile.kickGain,
      pan,
      reverbSend: isHeavy ? 0.32 : 0.08,
    });

    // Core deep A1 percussive strike
    this.playPercussiveStrike({
      voices: profile.voices,
      duration: profile.duration,
      attack: profile.attack,
      gainPeak: profile.gainPeak,
      cutoffStart: profile.cutoffStart,
      cutoffEnd: profile.cutoffEnd,
      q: profile.q,
      reverbSend: profile.reverbSend,
      pan,
    });

    // Signature Deep Resonant Tier Motifs (A1..A3, max 220Hz!)
    if (tier === 'uncommon') {
      const weightScale = 1 + Math.min(4, comboIndex) * 0.006;
      this.playDeepHornVoice({
        freq: 110.0 * weightScale,
        duration: 0.56,
        attack: 0.02,
        gainPeak: 0.12,
        modPeak: 0.64,
        cutoffPeak: 760,
        cutoffSustain: 340,
        pan: Math.max(-0.6, pan - 0.18),
        reverbSend: 0.46,
      });
      this.playDeepHornVoice({
        freq: 164.81 * weightScale,
        duration: 0.58,
        attack: 0.024,
        gainPeak: 0.105,
        modPeak: 0.62,
        cutoffPeak: 780,
        cutoffSustain: 360,
        delay: 0.055,
        pan: Math.min(0.6, pan + 0.18),
        reverbSend: 0.48,
      });
    } else if (tier === 'rare') {
      // Heavy Hearth Drum + 1.4s Dark Gong A2 + 1.45s Sub Bloom + Low Horn Fifth -> Resonant A Major
      this.playHearthDrum({
        startHz: 98,
        endHz: 34,
        duration: 0.28,
        gainPeak: 0.3,
        pan,
        reverbSend: 0.4,
      });
      this.playDeepResonantGong({
        freq: 110.0,
        duration: 1.4,
        gainPeak: 0.165,
        pan,
        reverbSend: 0.62,
      });
      this.playSubResonanceBloom({
        duration: 1.45,
        gainPeak: 0.115,
        rootHz: 55.0,
        fifthHz: 82.41,
      });
      this.playDeepHornVoice({
        freq: 55.0,
        duration: 1.4,
        attack: 0.024,
        gainPeak: 0.165,
        modPeak: 0.78,
        cutoffPeak: 880,
        cutoffSustain: 360,
        pan: Math.max(-0.7, pan - 0.38),
        reverbSend: 0.6,
      });
      this.playDeepHornVoice({
        freq: 82.41,
        duration: 1.42,
        attack: 0.028,
        gainPeak: 0.145,
        modPeak: 0.74,
        cutoffPeak: 920,
        cutoffSustain: 380,
        pan: Math.min(0.7, pan + 0.38),
        reverbSend: 0.6,
      });
      // Resonant A2 + C#3 + E3 resolution at +110ms
      const rareChord = [
        { freq: 110.0, pan: -0.32, gain: 0.135 },
        { freq: 138.59, pan: 0.0, gain: 0.12 },
        { freq: 164.81, pan: 0.32, gain: 0.125 },
      ];
      rareChord.forEach((v, idx) => {
        this.playDeepHornVoice({
          freq: v.freq,
          duration: 1.55,
          attack: 0.04,
          gainPeak: v.gain,
          modPeak: 0.7,
          cutoffPeak: 980,
          cutoffSustain: 410,
          vibrato: true,
          delay: 0.11 + idx * 0.008,
          pan: v.pan,
          reverbSend: 0.65,
        });
      });
    } else if (tier === 'mythic_bonus') {
      // Seismic Sovereign Hearth Thunder (A1..A3, max 220Hz!)
      this.playHearthDrum({
        startHz: 112,
        endHz: 28,
        duration: 0.42,
        gainPeak: 0.38,
        pan,
        reverbSend: 0.46,
      });
      this.playNoiseBurst({
        duration: 0.28,
        attack: 0.008,
        filterType: 'bandpass',
        freqStart: 140,
        freqEnd: 560,
        q: 0.95,
        gainPeak: 0.24,
        pan: -0.46,
        reverbSend: 0.48,
      });
      this.playNoiseBurst({
        duration: 0.28,
        attack: 0.008,
        filterType: 'bandpass',
        freqStart: 160,
        freqEnd: 600,
        q: 0.95,
        gainPeak: 0.24,
        pan: 0.46,
        reverbSend: 0.48,
      });
      // Dual long resonant cast-bronze gongs (A1 & A2, 2.1s sustain)
      this.playDeepResonantGong({
        freq: 55.0,
        duration: 2.1,
        gainPeak: 0.18,
        pan: -0.22,
        reverbSend: 0.7,
      });
      this.playDeepResonantGong({
        freq: 110.0,
        duration: 1.9,
        gainPeak: 0.145,
        pan: 0.22,
        reverbSend: 0.7,
      });
      this.playSubResonanceBloom({
        duration: 2.25,
        gainPeak: 0.145,
        rootHz: 55.0,
        fifthHz: 82.41,
      });
      this.playDeepHornVoice({
        freq: 55.0,
        duration: 2.0,
        attack: 0.02,
        gainPeak: 0.19,
        modPeak: 0.84,
        cutoffPeak: 940,
        cutoffSustain: 340,
        pan: -0.28,
        reverbSend: 0.68,
      });
      this.playDeepHornVoice({
        freq: 82.41,
        duration: 1.95,
        attack: 0.024,
        gainPeak: 0.165,
        modPeak: 0.8,
        cutoffPeak: 980,
        cutoffSustain: 370,
        pan: 0.28,
        reverbSend: 0.7,
      });

      // +140ms: Deep rising baritone horn surge (A2 L + E3 R, 1.75s sustain)
      this.playDeepHornVoice({
        freq: 110.0,
        duration: 1.75,
        attack: 0.036,
        gainPeak: 0.15,
        modPeak: 0.78,
        cutoffPeak: 1080,
        cutoffSustain: 420,
        delay: 0.14,
        pan: -0.46,
        reverbSend: 0.72,
      });
      this.playDeepHornVoice({
        freq: 164.81,
        duration: 1.72,
        attack: 0.04,
        gainPeak: 0.13,
        modPeak: 0.74,
        cutoffPeak: 1120,
        cutoffSustain: 440,
        vibrato: true,
        delay: 0.14,
        pan: 0.46,
        reverbSend: 0.72,
      });

      // +280ms: Full resonant sovereign chord (A1, E2, A2, C#3, E3, A3 — 220Hz max!)
      const sovereignChord = [
        { freq: 55.0, pan: -0.5, gain: 0.125 },
        { freq: 82.41, pan: -0.3, gain: 0.115 },
        { freq: 110.0, pan: -0.12, gain: 0.12 },
        { freq: 138.59, pan: 0.12, gain: 0.11 },
        { freq: 164.81, pan: 0.32, gain: 0.115 },
        { freq: 220.0, pan: 0.5, gain: 0.098 },
      ];
      sovereignChord.forEach((v, idx) => {
        this.playDeepHornVoice({
          freq: v.freq,
          duration: 2.15,
          attack: 0.048,
          gainPeak: v.gain,
          modPeak: 0.72,
          cutoffPeak: 1150,
          cutoffSustain: 460,
          detune: idx % 2 === 0 ? -4 : 4,
          vibrato: idx >= 2,
          delay: 0.28 + idx * 0.008,
          pan: v.pan,
          reverbSend: 0.78,
        });
      });
    }

    if (opts?.isFoil) {
      this.playBurnishedFoilGlint({ pan, delay: 0.03 });
    }

    if (opts?.isDoubleHit) {
      // Second deep drum & low-horn power-fifth thunderclap (+300ms)
      this.playHearthDrum({
        startHz: 108,
        endHz: 30,
        duration: 0.36,
        gainPeak: 0.34,
        delay: 0.3,
        pan: -pan * 0.3,
        reverbSend: 0.48,
      });
      const doubleFifth = [
        { freq: 82.41, pan: -0.4, gain: 0.14 },
        { freq: 110.0, pan: 0.0, gain: 0.135 },
        { freq: 164.81, pan: 0.4, gain: 0.12 },
      ];
      doubleFifth.forEach((v, idx) => {
        this.playDeepHornVoice({
          freq: v.freq,
          duration: 1.55,
          attack: 0.028,
          gainPeak: v.gain,
          modPeak: 0.78,
          cutoffPeak: 1060,
          cutoffSustain: 420,
          delay: 0.305 + idx * 0.006,
          pan: v.pan,
          reverbSend: 0.7,
        });
      });
    }

    if (profile.hearthPops) {
      profile.hearthPops.forEach((pop) => {
        this.playNoiseBurst({
          duration: pop.duration,
          attack: 0.002,
          filterType: 'bandpass',
          freqStart: pop.freq,
          q: 1.4,
          gainPeak: pop.gain,
          delay: pop.delay,
          pan: pan + (Math.random() - 0.5) * 0.3,
          reverbSend: 0.34,
        });
      });
    }
  }

  playRevealAudition(tier: EscalationTier, opts?: RevealAuditionOptions): void {
    this.unlock();
    const esc = ESCALATION_PROFILES[tier];
    const flipSec = (esc.flipDurationMs + esc.apexHangMs) / 1000;
    this.playCardFlipLaunch(tier, {
      comboIndex: tier === 'common' ? 0 : tier === 'uncommon' ? 2 : tier === 'rare' ? 4 : 6,
      flipDurationSec: flipSec,
      pan: -0.32,
    });
    const delayMs = Math.max(120, Math.round(flipSec * 1000));
    this.schedule(delayMs, () => {
      this.playCardKerplunk(tier, {
        pan: tier === 'mythic_bonus' ? 0 : 0.14,
        isFoil: opts?.isFoil,
        isDoubleHit: opts?.isDoubleHit,
      });
    });
  }

  playTavernWelcome(): void {
    this.playNoiseBurst({
      duration: 0.16,
      filterType: 'bandpass',
      freqStart: 280,
      freqEnd: 130,
      q: 1.5,
      gainPeak: 0.1,
      reverbSend: 0.36,
    });
    this.playPercussiveStrike({
      voices: [
        { freq: 55.0, type: 'triangle', gain: 0.46 },
        { freq: 82.41, type: 'sine', gain: 0.38 },
        { freq: 110.0, type: 'triangle', detune: -3, gain: 0.36 },
        { freq: 138.59, type: 'sine', detune: 3, gain: 0.28 },
      ],
      duration: 1.25,
      attack: 0.052,
      gainPeak: 0.17,
      cutoffStart: 920,
      cutoffEnd: 280,
      q: 0.76,
      reverbSend: 0.56,
      delay: 0.02,
    });
  }

  playPageTurn(direction: 1 | -1 = 1): void {
    const startPan = direction >= 0 ? 0.2 : -0.2;
    const endPan = -startPan;

    // 1. Crisp parchment lift off the stack
    this.playNoiseBurst({
      duration: 0.065,
      attack: 0.008,
      filterType: 'bandpass',
      freqStart: 920,
      freqEnd: 1580,
      q: 1.15,
      gainPeak: 0.085,
      pan: startPan,
      reverbSend: 0.14,
    });

    // 2. Smooth heavy folio & sleeve arch sweep
    this.playNoiseBurst({
      duration: 0.22,
      attack: 0.036,
      filterType: 'bandpass',
      freqStart: 420,
      freqEnd: 1120,
      q: 0.85,
      gainPeak: 0.14,
      delay: 0.025,
      pan: 0,
      reverbSend: 0.24,
    });

    // 3. Soft low settle thump as the turning leaf meets the facing page
    this.playNoiseBurst({
      duration: 0.085,
      attack: 0.006,
      filterType: 'lowpass',
      freqStart: 480,
      freqEnd: 190,
      q: 0.72,
      gainPeak: 0.12,
      delay: 0.19,
      pan: endPan,
      reverbSend: 0.2,
    });
    this.playTone({
      type: 'sine',
      freqStart: 112,
      freqEnd: 52,
      duration: 0.095,
      attack: 0.004,
      gainPeak: 0.085,
      delay: 0.195,
      pan: endPan,
      reverbSend: 0.16,
    });
  }

  playBinderOpen(): void {
    // Brass clasp release + heavy leather cover opening onto the oak table
    this.playTone({
      type: 'triangle',
      freqStart: 185,
      freqEnd: 92,
      duration: 0.05,
      attack: 0.002,
      gainPeak: 0.09,
      reverbSend: 0.22,
    });
    this.playNoiseBurst({
      duration: 0.18,
      attack: 0.018,
      filterType: 'bandpass',
      freqStart: 320,
      freqEnd: 680,
      q: 0.9,
      gainPeak: 0.14,
      delay: 0.03,
      reverbSend: 0.28,
    });
    this.playWoodKnock({
      bodyHz: 96,
      cavityHz: 210,
      duration: 0.11,
      gainPeak: 0.26,
      reverb: true,
    });
    this.playTone({
      type: 'sine',
      freqStart: 88,
      freqEnd: 40,
      duration: 0.15,
      attack: 0.005,
      gainPeak: 0.16,
      delay: 0.1,
      reverbSend: 0.28,
    });
  }

  playBinderClose(): void {
    this.playNoiseBurst({
      duration: 0.14,
      attack: 0.014,
      filterType: 'bandpass',
      freqStart: 620,
      freqEnd: 260,
      q: 0.95,
      gainPeak: 0.13,
      reverbSend: 0.22,
    });
    this.playWoodKnock({
      bodyHz: 84,
      cavityHz: 185,
      duration: 0.12,
      gainPeak: 0.3,
      reverb: true,
    });
    this.playTone({
      type: 'sine',
      freqStart: 98,
      freqEnd: 38,
      duration: 0.14,
      attack: 0.003,
      gainPeak: 0.18,
      delay: 0.075,
      reverbSend: 0.24,
    });
  }

  playSleevePull(): void {
    // Gentle clear-sleeve slide + crisp cardstock edge whisper
    this.playNoiseBurst({
      duration: 0.15,
      attack: 0.012,
      filterType: 'bandpass',
      freqStart: 880,
      freqEnd: 1760,
      q: 1.35,
      gainPeak: 0.095,
      reverbSend: 0.18,
    });
    this.playCardSnapFoley({ gainPeak: 0.08, brightScale: 0.78 });
  }

  stopAllLoops(): void {
    this.stopTearCrinkle();
    this.stopHoldEscalation();
    if (typeof window !== 'undefined' && this.auditionTimers.length > 0) {
      this.auditionTimers.forEach((id) => window.clearTimeout(id));
    }
    this.auditionTimers = [];
  }
}

export const soundEngine: ISoundEngine = new ProceduralSoundEngine();
