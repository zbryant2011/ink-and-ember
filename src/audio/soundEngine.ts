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
  sparkDelays?: number[];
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
  shimmer?: {
    duration: number;
    freqStart: number;
    freqEnd: number;
    gainPeak: number;
    delay: number;
  };
  emberCrackles?: Array<{ delay: number; duration: number; freq: number; gain: number }>;
}

export const LAUNCH_PUNCH_PROFILES: Record<EscalationTier, LaunchPunchProfile> = {
  common: {
    duration: 0.065,
    attack: 0.002,
    gainPeak: 0.025,
    cutoffStart: 1200,
    cutoffEnd: 460,
    q: 0.7,
    pitchStartRatio: 1.0,
    pitchEndRatio: 1.0,
    reverbSend: 0.06,
    snapDuration: 0.018,
    snapGain: 0.14,
    whipDuration: 0.09,
    whipGain: 0.085,
    voices: [
      { freq: 220.0, type: 'sine', gain: 0.55, decayScale: 0.65 },
    ],
  },
  uncommon: {
    duration: 0.18,
    attack: 0.006,
    gainPeak: 0.055,
    cutoffStart: 1850,
    cutoffEnd: 680,
    q: 0.74,
    pitchStartRatio: 0.994,
    pitchEndRatio: 1.006,
    reverbSend: 0.18,
    snapDuration: 0.022,
    snapGain: 0.17,
    whipDuration: 0.13,
    whipGain: 0.11,
    voices: [
      { freq: 293.66, type: 'sine', gain: 0.5 },
      { freq: 440.0, type: 'sine', gain: 0.32, onsetDelay: 0.006, decayScale: 0.8 },
    ],
  },
  rare: {
    duration: 0.32,
    attack: 0.014,
    gainPeak: 0.085,
    cutoffStart: 2500,
    cutoffEnd: 880,
    q: 0.78,
    pitchStartRatio: 0.99,
    pitchEndRatio: 1.012,
    reverbSend: 0.36,
    snapDuration: 0.026,
    snapGain: 0.2,
    whipDuration: 0.21,
    whipGain: 0.14,
    voices: [
      { freq: 220.0, type: 'sine', gain: 0.38 },
      { freq: 293.66, type: 'sine', gain: 0.34, onsetDelay: 0.005 },
      { freq: 369.99, type: 'sine', gain: 0.28, onsetDelay: 0.01 },
      { freq: 440.0, type: 'sine', gain: 0.24, onsetDelay: 0.015 },
    ],
  },
  mythic_bonus: {
    duration: 0.46,
    attack: 0.02,
    gainPeak: 0.115,
    cutoffStart: 3200,
    cutoffEnd: 1100,
    q: 0.84,
    pitchStartRatio: 0.986,
    pitchEndRatio: 1.018,
    reverbSend: 0.54,
    snapDuration: 0.03,
    snapGain: 0.23,
    whipDuration: 0.3,
    whipGain: 0.17,
    voices: [
      { freq: 146.83, type: 'sine', gain: 0.36 },
      { freq: 220.0, type: 'sine', gain: 0.28, detune: -3 },
      { freq: 293.66, type: 'sine', gain: 0.3, onsetDelay: 0.005, detune: 3 },
      { freq: 369.99, type: 'sine', gain: 0.26, onsetDelay: 0.01 },
      { freq: 440.0, type: 'sine', gain: 0.24, onsetDelay: 0.014 },
      { freq: 587.33, type: 'sine', gain: 0.2, onsetDelay: 0.019, decayScale: 0.75 },
    ],
    sparkDelays: [0.075, 0.18],
  },
};

export const REVEAL_PUNCH_PROFILES: Record<EscalationTier, RevealPunchProfile> = {
  common: {
    duration: 0.11,
    attack: 0.002,
    gainPeak: 0.065,
    cutoffStart: 1200,
    cutoffEnd: 420,
    q: 0.7,
    reverbSend: 0.1,
    foleyGain: 0.58,
    foleyRate: 1.08,
    crackDuration: 0.022,
    crackFreqStart: 2200,
    crackFreqEnd: 920,
    crackGain: 0.22,
    woodBodyHz: 162,
    woodCavityHz: 390,
    knockDuration: 0.055,
    knockGain: 0.28,
    kickFreqStart: 132,
    kickFreqEnd: 54,
    kickDuration: 0.075,
    kickGain: 0.18,
    voices: [
      { freq: 196.0, type: 'sine', gain: 0.48, decayScale: 0.6 },
      { freq: 293.66, type: 'sine', gain: 0.3, decayScale: 0.5 },
    ],
  },
  uncommon: {
    duration: 0.34,
    attack: 0.0025,
    gainPeak: 0.13,
    cutoffStart: 2400,
    cutoffEnd: 620,
    q: 0.75,
    reverbSend: 0.26,
    foleyGain: 0.68,
    foleyRate: 1.02,
    crackDuration: 0.028,
    crackFreqStart: 2600,
    crackFreqEnd: 1050,
    crackGain: 0.27,
    woodBodyHz: 148,
    woodCavityHz: 360,
    knockDuration: 0.065,
    knockGain: 0.33,
    kickFreqStart: 128,
    kickFreqEnd: 48,
    kickDuration: 0.1,
    kickGain: 0.23,
    voices: [
      { freq: 293.66, type: 'sine', gain: 0.45 },
      { freq: 440.0, type: 'sine', gain: 0.34, onsetDelay: 0.005 },
      { freq: 587.33, type: 'sine', gain: 0.22, onsetDelay: 0.01, decayScale: 0.65 },
      { freq: 1216.0, type: 'sine', gain: 0.1, decayScale: 0.18 },
    ],
  },
  rare: {
    duration: 0.68,
    attack: 0.003,
    gainPeak: 0.2,
    cutoffStart: 3600,
    cutoffEnd: 820,
    q: 0.8,
    reverbSend: 0.48,
    foleyGain: 0.78,
    foleyRate: 1.04,
    crackDuration: 0.036,
    crackFreqStart: 3100,
    crackFreqEnd: 1150,
    crackGain: 0.32,
    woodBodyHz: 136,
    woodCavityHz: 335,
    knockDuration: 0.078,
    knockGain: 0.39,
    kickFreqStart: 122,
    kickFreqEnd: 44,
    kickDuration: 0.135,
    kickGain: 0.29,
    voices: [
      { freq: 146.83, type: 'triangle', gain: 0.38, decayScale: 0.8 },
      { freq: 220.0, type: 'sine', gain: 0.32 },
      { freq: 293.66, type: 'sine', gain: 0.34, onsetDelay: 0.005, detune: -3 },
      { freq: 369.99, type: 'sine', gain: 0.28, onsetDelay: 0.011, detune: 3 },
      { freq: 440.0, type: 'sine', gain: 0.25, onsetDelay: 0.016, decayScale: 0.78 },
      { freq: 810.0, type: 'sine', gain: 0.11, decayScale: 0.22 },
    ],
    shimmer: {
      duration: 0.18,
      freqStart: 3200,
      freqEnd: 5400,
      gainPeak: 0.045,
      delay: 0.014,
    },
  },
  mythic_bonus: {
    duration: 1.15,
    attack: 0.0035,
    gainPeak: 0.26,
    cutoffStart: 4800,
    cutoffEnd: 960,
    q: 0.85,
    reverbSend: 0.68,
    foleyGain: 0.88,
    foleyRate: 0.98,
    crackDuration: 0.044,
    crackFreqStart: 3600,
    crackFreqEnd: 1250,
    crackGain: 0.38,
    woodBodyHz: 124,
    woodCavityHz: 305,
    knockDuration: 0.092,
    knockGain: 0.45,
    kickFreqStart: 118,
    kickFreqEnd: 40,
    kickDuration: 0.18,
    kickGain: 0.34,
    voices: [
      { freq: 73.42, type: 'sine', gain: 0.34, decayScale: 0.42 },
      { freq: 146.83, type: 'triangle', gain: 0.34, decayScale: 0.85 },
      { freq: 220.0, type: 'sine', gain: 0.3, detune: -3 },
      { freq: 293.66, type: 'sine', gain: 0.32, onsetDelay: 0.005, detune: 3 },
      { freq: 369.99, type: 'sine', gain: 0.26, onsetDelay: 0.01 },
      { freq: 440.0, type: 'sine', gain: 0.24, onsetDelay: 0.015 },
      { freq: 587.33, type: 'sine', gain: 0.2, onsetDelay: 0.02, decayScale: 0.72 },
      { freq: 809.3, type: 'sine', gain: 0.12, decayScale: 0.24 },
    ],
    shimmer: {
      duration: 0.28,
      freqStart: 3000,
      freqEnd: 5800,
      gainPeak: 0.065,
      delay: 0.012,
    },
    emberCrackles: [
      { delay: 0.018, duration: 0.01, freq: 4400, gain: 0.09 },
      { delay: 0.062, duration: 0.012, freq: 3800, gain: 0.08 },
      { delay: 0.118, duration: 0.009, freq: 5200, gain: 0.07 },
    ],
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
  private slapIndex = 0;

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

      // Mastering glue compressor with 16ms attack lets crisp card transients punch through cleanly
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 10;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.016;
      compressor.release.value = 0.11;
      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;

      // Dual mutually-prime early-reflection loops simulate warm wooden tavern walls without comb ringing
      const reverbSend = this.ctx.createGain();
      reverbSend.gain.value = 0.14;

      const taps = [
        { time: 0.029, dampHz: 2200, fb: 0.16 },
        { time: 0.047, dampHz: 1750, fb: 0.14 },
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
    highpassHz = 0,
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
      const norm = Math.tanh(1.15);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / (samples - 1) - 1;
        curve[i] = Math.tanh(x * 1.15) / norm;
      }
      this.satCurve = curve;
    }
    return this.satCurve;
  }

  private playWoodKnock(opts: {
    bodyHz: number;
    cavityHz: number;
    duration: number;
    gainPeak: number;
    delay?: number;
    reverb?: boolean;
  }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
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
    cavityMix.gain.value = 0.55;

    const outGain = ctx.createGain();
    outGain.gain.value = opts.gainPeak;

    exciter.connect(excEnv);
    excEnv.connect(bodyFilter);
    excEnv.connect(cavityFilter);
    bodyFilter.connect(outGain);
    cavityFilter.connect(cavityMix);
    cavityMix.connect(outGain);
    outGain.connect(this.masterGain);
    if (opts.reverb && this.reverbSend) {
      outGain.connect(this.reverbSend);
    }

    exciter.start(now, offset, 0.03);

    // Gentle damped wood-shell fundamental tap for warm oak weight on phone speakers
    this.playTone({
      type: 'sine',
      freqStart: opts.bodyHz * 1.12,
      freqEnd: opts.bodyHz * 0.92,
      duration: Math.max(0.035, opts.duration * 0.65),
      attack: 0.002,
      gainPeak: opts.gainPeak * 0.42,
      delay: opts.delay,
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
      osc.stop(tEnd + 0.04);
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
    this.tryPlayOverride('pack_tear_pop', 1.02, 0.96, true, 55);
    // Subtle warm pop + crisp foil-rip burst + gentle pure-sine open release chime
    this.playTone({
      type: 'sine',
      freqStart: 185,
      freqEnd: 62,
      duration: 0.085,
      attack: 0.002,
      gainPeak: 0.18,
      reverb: true,
    });
    this.playNoiseBurst({
      duration: 0.13,
      filterType: 'bandpass',
      freqStart: 3600,
      freqEnd: 1400,
      q: 0.85,
      gainPeak: 0.24,
      reverb: true,
    });
    this.playPercussiveStrike({
      voices: [
        { freq: 293.66, type: 'sine', gain: 0.45 },
        { freq: 440.0, type: 'sine', gain: 0.32, onsetDelay: 0.006 },
        { freq: 587.33, type: 'sine', gain: 0.24, onsetDelay: 0.012 },
      ],
      duration: 0.24,
      attack: 0.003,
      gainPeak: 0.1,
      cutoffStart: 2400,
      cutoffEnd: 720,
      q: 0.75,
      reverbSend: 0.28,
      delay: 0.012,
    });
  }

  playCardSlide(): void {
    if (this.tryPlayOverride('card_slide', 1.0 + Math.random() * 0.08, 0.76)) return;
    this.playNoiseBurst({
      duration: 0.11,
      filterType: 'bandpass',
      freqStart: 1400,
      freqEnd: 2400,
      q: 1.3,
      gainPeak: 0.1,
    });
  }

  playCardFlipLaunch(tier: EscalationTier): void {
    const profile = LAUNCH_PUNCH_PROFILES[tier];
    const tierIdx = tier === 'common' ? 0 : tier === 'uncommon' ? 1 : tier === 'rare' ? 2 : 3;
    const jitter = 0.975 + Math.random() * 0.05;
    this.tryPlayOverride(
      'card_slide',
      (1.18 - tierIdx * 0.04) * jitter,
      0.88 + tierIdx * 0.05,
    );

    // Crisp tactile paper flick
    this.playNoiseBurst({
      duration: profile.snapDuration,
      filterType: 'bandpass',
      freqStart: 2200 * jitter,
      freqEnd: 3800 * jitter,
      q: 0.85,
      gainPeak: profile.snapGain,
    });

    // Warm air-whoosh building into the flip arc
    this.playNoiseBurst({
      duration: profile.whipDuration,
      filterType: 'bandpass',
      freqStart: 750 * jitter,
      freqEnd: 2400 * jitter,
      q: 0.75,
      gainPeak: profile.whipGain,
      reverb: tier !== 'common',
    });

    // Pure acoustic lift scaling gently with rarity
    this.playPercussiveStrike({
      voices: profile.voices,
      duration: profile.duration,
      attack: profile.attack,
      gainPeak: profile.gainPeak,
      cutoffStart: profile.cutoffStart,
      cutoffEnd: profile.cutoffEnd,
      q: profile.q,
      pitchStartRatio: profile.pitchStartRatio,
      pitchEndRatio: profile.pitchEndRatio,
      reverbSend: profile.reverbSend,
    });

    if (profile.sparkDelays) {
      profile.sparkDelays.forEach((delay) => {
        this.playNoiseBurst({
          duration: 0.01,
          filterType: 'highpass',
          freqStart: 4600,
          q: 0.9,
          gainPeak: 0.065,
          delay,
          reverb: true,
        });
      });
    }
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
      filter.Q.value = tier === 'mythic_bonus' ? 1.35 : 1.0;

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
    const profile = REVEAL_PUNCH_PROFILES[tier];
    const isHeavy = tier === 'rare' || tier === 'mythic_bonus';
    const tierIdx = tier === 'common' ? 0 : tier === 'uncommon' ? 1 : tier === 'rare' ? 2 : 3;
    const jitter = 0.975 + Math.random() * 0.05;

    // 1. Studio Foley layers (high-passed cleanly so wood & paper lead the mix)
    const foleyKey = isHeavy ? 'card_kerplunk_heavy' : 'card_kerplunk_light';
    this.tryPlayOverride(foleyKey, profile.foleyRate * jitter, profile.foleyGain, isHeavy, 55);
    this.tryPlayOverride(
      'card_slide',
      (tier === 'common' ? 1.7 : 1.58) * jitter,
      0.36 + tierIdx * 0.06,
      false,
      900,
    );
    if (tier !== 'common') {
      const slapKeys: AudioAssetKey[] = ['pack_slap_01', 'pack_slap_02', 'pack_slap_03'];
      const slapKey = slapKeys[this.slapIndex++ % slapKeys.length];
      this.tryPlayOverride(slapKey, 1.28 * jitter, 0.24 + (tierIdx - 1) * 0.1, isHeavy, 110);
    }

    // 2. Dry cardstock-on-oak slap impulse
    this.playNoiseBurst({
      duration: profile.crackDuration,
      filterType: 'bandpass',
      freqStart: profile.crackFreqStart * jitter,
      freqEnd: profile.crackFreqEnd * jitter,
      q: 0.85,
      gainPeak: profile.crackGain,
      reverb: true,
    });

    // 3. Modal hardwood oak knock (noise-excited bandpass resonators + damped shell tap)
    this.playWoodKnock({
      bodyHz: profile.woodBodyHz * jitter,
      cavityHz: profile.woodCavityHz * jitter,
      duration: profile.knockDuration,
      gainPeak: profile.knockGain,
      reverb: true,
    });

    // 4. Subtle warm table weight thump
    this.playTone({
      type: 'sine',
      freqStart: profile.kickFreqStart * jitter,
      freqEnd: profile.kickFreqEnd,
      duration: profile.kickDuration,
      attack: 0.002,
      gainPeak: profile.kickGain,
      reverb: isHeavy,
    });

    // 5. Warm organic acoustic/bronze resonance (zero sawtooths, staggered partial onsets)
    this.playPercussiveStrike({
      voices: profile.voices,
      duration: profile.duration,
      attack: profile.attack,
      gainPeak: profile.gainPeak,
      cutoffStart: profile.cutoffStart,
      cutoffEnd: profile.cutoffEnd,
      q: profile.q,
      reverbSend: profile.reverbSend,
    });

    if (profile.shimmer) {
      this.playNoiseBurst({
        duration: profile.shimmer.duration,
        filterType: 'highpass',
        freqStart: profile.shimmer.freqStart,
        freqEnd: profile.shimmer.freqEnd,
        q: 0.85,
        gainPeak: profile.shimmer.gainPeak,
        delay: profile.shimmer.delay,
        reverb: true,
      });
    }

    if (profile.emberCrackles) {
      profile.emberCrackles.forEach((crackle) => {
        this.playNoiseBurst({
          duration: crackle.duration,
          filterType: 'highpass',
          freqStart: crackle.freq,
          q: 0.95,
          gainPeak: crackle.gain,
          delay: crackle.delay,
          reverb: true,
        });
      });
    }
  }

  playTavernWelcome(): void {
    // Cozy warm unified hearth chord + soft wooden threshold settle when entering the tavern
    this.playNoiseBurst({
      duration: 0.14,
      filterType: 'bandpass',
      freqStart: 480,
      freqEnd: 260,
      q: 1.6,
      gainPeak: 0.08,
      reverb: true,
    });
    this.playPercussiveStrike({
      voices: [
        { freq: 146.83, type: 'triangle', gain: 0.44 },
        { freq: 185.0, type: 'sine', gain: 0.34 },
        { freq: 220.0, type: 'triangle', detune: -3, gain: 0.32 },
        { freq: 293.66, type: 'sine', detune: 3, gain: 0.28 },
      ],
      duration: 0.88,
      attack: 0.045,
      gainPeak: 0.14,
      cutoffStart: 1650,
      cutoffEnd: 460,
      q: 0.8,
      reverbSend: 0.45,
      delay: 0.02,
    });
  }

  stopAllLoops(): void {
    this.stopTearCrinkle();
    this.stopHoldEscalation();
  }
}

export const soundEngine: ISoundEngine = new ProceduralSoundEngine();
