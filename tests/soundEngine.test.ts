import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EscalationTier } from '../src/data/types';
import {
  LAUNCH_PUNCH_PROFILES,
  REVEAL_PUNCH_PROFILES,
  soundEngine,
} from '../src/audio/soundEngine';

const TIERS: EscalationTier[] = ['common', 'uncommon', 'rare', 'mythic_bonus'];

interface RecordedNodeStats {
  waveShapers: number;
  lowpassFilters: number;
  highpassFilters: number;
  lowshelfFilters: number;
  highshelfFilters: number;
  convolvers: number;
  convolverChannels: number[];
  stereoPanners: number;
  oscillators: number;
  bufferSources: number;
  oscTypes: OscillatorType[];
  compressorAttacks: number[];
}

function createMockAudioContext(stats: RecordedNodeStats) {
  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });

  const makeNode = () => ({
    connect: vi.fn().mockReturnThis(),
    disconnect: vi.fn(),
  });

  class MockAudioContext {
    currentTime = 1.0;
    sampleRate = 44100;
    state: AudioContextState = 'running';
    destination = makeNode();

    resume = vi.fn().mockResolvedValue(undefined);

    createBuffer(ch: number, length: number, _sr: number) {
      const channels = Array.from({ length: ch }, () => new Float32Array(length));
      return {
        numberOfChannels: ch,
        duration: length / this.sampleRate,
        getChannelData: (idx: number) => channels[idx] ?? channels[0],
      };
    }

    createGain() {
      return { ...makeNode(), gain: makeParam(1) };
    }

    createDelay() {
      return { ...makeNode(), delayTime: makeParam(0) };
    }

    createConvolver() {
      stats.convolvers++;
      let buf: { numberOfChannels?: number } | null = null;
      return {
        ...makeNode(),
        get buffer() {
          return buf;
        },
        set buffer(v: { numberOfChannels?: number } | null) {
          buf = v;
          if (v?.numberOfChannels) {
            stats.convolverChannels.push(v.numberOfChannels);
          }
        },
      };
    }

    createStereoPanner() {
      stats.stereoPanners++;
      return { ...makeNode(), pan: makeParam(0) };
    }

    createDynamicsCompressor() {
      const attack = makeParam(0.003);
      return {
        ...makeNode(),
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack,
        release: makeParam(0.25),
      };
    }

    createWaveShaper() {
      stats.waveShapers++;
      return {
        ...makeNode(),
        curve: null as Float32Array | null,
        oversample: 'none' as OverSampleType,
      };
    }

    createBiquadFilter() {
      const node = {
        ...makeNode(),
        _type: 'lowpass' as BiquadFilterType,
        get type() {
          return this._type;
        },
        set type(v: BiquadFilterType) {
          this._type = v;
          if (v === 'lowpass') stats.lowpassFilters++;
          if (v === 'highpass') stats.highpassFilters++;
          if (v === 'lowshelf') stats.lowshelfFilters++;
          if (v === 'highshelf') stats.highshelfFilters++;
        },
        frequency: makeParam(350),
        gain: makeParam(0),
        Q: makeParam(1),
      };
      return node;
    }

    createOscillator() {
      stats.oscillators++;
      const osc = {
        ...makeNode(),
        _type: 'sine' as OscillatorType,
        get type() {
          return this._type;
        },
        set type(v: OscillatorType) {
          this._type = v;
          stats.oscTypes.push(v);
        },
        frequency: makeParam(440),
        detune: makeParam(0),
        start: vi.fn(),
        stop: vi.fn(),
      };
      return osc;
    }

    createBufferSource() {
      stats.bufferSources++;
      return {
        ...makeNode(),
        buffer: null,
        loop: false,
        playbackRate: makeParam(1),
        start: vi.fn(),
        stop: vi.fn(),
      };
    }

    decodeAudioData = vi.fn().mockResolvedValue({ duration: 0.4 });
  }

  return MockAudioContext;
}

describe('soundEngine stereo physical audio & anti-synthetic invariants', () => {
  const originalWindow = (globalThis as unknown as { window?: unknown }).window;
  const originalFetch = globalThis.fetch;
  let fetchSpy: ReturnType<typeof vi.fn>;
  let stats: RecordedNodeStats;

  beforeEach(() => {
    stats = {
      waveShapers: 0,
      lowpassFilters: 0,
      highpassFilters: 0,
      lowshelfFilters: 0,
      highshelfFilters: 0,
      convolvers: 0,
      convolverChannels: [],
      stereoPanners: 0,
      oscillators: 0,
      bufferSources: 0,
      oscTypes: [],
      compressorAttacks: [],
    };
    const MockCtx = createMockAudioContext(stats);
    const origCreate = MockCtx.prototype.createDynamicsCompressor;
    MockCtx.prototype.createDynamicsCompressor = function () {
      const comp = origCreate.call(this);
      let attackVal = comp.attack.value;
      const recordedIdx = stats.compressorAttacks.length;
      stats.compressorAttacks.push(attackVal);
      Object.defineProperty(comp.attack, 'value', {
        get: () => attackVal,
        set: (v: number) => {
          attackVal = v;
          stats.compressorAttacks[recordedIdx] = v;
        },
      });
      return comp;
    };

    (globalThis as unknown as { window: unknown }).window = {
      AudioContext: MockCtx,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    };
    fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
  });

  afterEach(() => {
    soundEngine.stopAllLoops();
    if (originalWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window: unknown }).window = originalWindow;
    }
    globalThis.fetch = originalFetch;
  });

  it('scales LAUNCH_PUNCH_PROFILES monotonically in deep A1 register with zero sawtooths', () => {
    for (const tier of TIERS) {
      const p = LAUNCH_PUNCH_PROFILES[tier];
      expect(p).toBeDefined();
      expect(p.voices.length).toBeGreaterThanOrEqual(1);
      expect(p.cutoffStart).toBeGreaterThan(p.cutoffEnd);
      expect(p.cutoffStart).toBeLessThanOrEqual(1650);
      expect(p.q).toBeLessThanOrEqual(0.95);
      expect(p.voices.every((v) => v.type !== 'sawtooth')).toBe(true);
      expect(p.voices.every((v) => v.freq <= 260)).toBe(true);
    }

    for (let i = 1; i < TIERS.length; i++) {
      const prev = LAUNCH_PUNCH_PROFILES[TIERS[i - 1]];
      const curr = LAUNCH_PUNCH_PROFILES[TIERS[i]];
      expect(curr.duration).toBeGreaterThan(prev.duration);
      expect(curr.gainPeak).toBeGreaterThan(prev.gainPeak);
      expect(curr.cutoffStart).toBeGreaterThan(prev.cutoffStart);
      expect(curr.reverbSend).toBeGreaterThan(prev.reverbSend);
      expect(curr.snapGain).toBeGreaterThan(prev.snapGain);
      expect(curr.whipGain).toBeGreaterThan(prev.whipGain);
      expect(curr.voices.length).toBeGreaterThan(prev.voices.length);
    }
  });

  it('scales REVEAL_PUNCH_PROFILES monotonically in deep A1 register with instant attacks and zero sawtooths', () => {
    for (const tier of TIERS) {
      const p = REVEAL_PUNCH_PROFILES[tier];
      expect(p).toBeDefined();
      expect(p.voices.length).toBeGreaterThanOrEqual(2);
      expect(p.attack).toBeLessThanOrEqual(0.005);
      expect(p.cutoffStart).toBeGreaterThan(p.cutoffEnd);
      expect(p.cutoffStart).toBeLessThanOrEqual(1650);
      expect(p.q).toBeLessThanOrEqual(0.95);
      expect(p.voices.every((v) => v.type !== 'sawtooth')).toBe(true);
      expect(p.voices.every((v) => v.freq <= 260)).toBe(true);
    }

    for (let i = 1; i < TIERS.length; i++) {
      const prev = REVEAL_PUNCH_PROFILES[TIERS[i - 1]];
      const curr = REVEAL_PUNCH_PROFILES[TIERS[i]];
      expect(curr.duration).toBeGreaterThan(prev.duration);
      expect(curr.gainPeak).toBeGreaterThan(prev.gainPeak);
      expect(curr.cutoffStart).toBeGreaterThan(prev.cutoffStart);
      expect(curr.cutoffEnd).toBeGreaterThan(prev.cutoffEnd);
      expect(curr.reverbSend).toBeGreaterThan(prev.reverbSend);
      expect(curr.crackGain).toBeGreaterThan(prev.crackGain);
      expect(curr.knockGain).toBeGreaterThan(prev.knockGain);
      expect(curr.kickGain).toBeGreaterThan(prev.kickGain);
      expect(curr.kickDuration).toBeGreaterThan(prev.kickDuration);
      expect(curr.voices.length).toBeGreaterThan(prev.voices.length);
    }
  });

  it('wires warm lowshelf + air-taming highshelf, stereo hall convolver, stereo panners, skips harp WAVs, bypasses box_latch_open.wav, and emits zero sawtooths', async () => {
    soundEngine.playBoxOpen();
    expect(stats.oscillators).toBeGreaterThanOrEqual(3);
    const urlsAfterBoxOpen = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(urlsAfterBoxOpen.some((u) => u.includes('box_latch_open'))).toBe(false);

    soundEngine.playPackRipAudition();
    soundEngine.stopAllLoops();

    soundEngine.preloadFoleySamples();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(stats.compressorAttacks.length).toBeGreaterThanOrEqual(1);
    expect(stats.compressorAttacks[0]).toBeGreaterThanOrEqual(0.012);
    expect(stats.lowshelfFilters).toBeGreaterThanOrEqual(1);
    expect(stats.highshelfFilters).toBeGreaterThanOrEqual(1);
    expect(stats.convolvers).toBeGreaterThanOrEqual(1);
    expect(stats.convolverChannels[0]).toBe(2);

    const preloadUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(preloadUrls.some((u) => u.includes('sting_uncommon'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_rare'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_mythic'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('card_kerplunk_light'))).toBe(true);
    expect(preloadUrls.some((u) => u.includes('card_kerplunk_heavy'))).toBe(true);

    for (const tier of TIERS) {
      soundEngine.playCardPress(tier);
      soundEngine.playCardPlace(tier, { pan: 0.22 });
      soundEngine.setHoldEscalation(tier, 0.72);
      soundEngine.stopHoldEscalation();

      const prevPanners = stats.stereoPanners;
      const prevShapers = stats.waveShapers;
      soundEngine.playCardFlipLaunch(tier, {
        comboIndex: 2,
        flipDurationSec: 0.45,
        pan: -0.34,
      });
      const expectedShapers = tier === 'rare' || tier === 'mythic_bonus' ? 3 : 1;
      expect(stats.waveShapers - prevShapers).toBe(expectedShapers);
      expect(stats.stereoPanners).toBeGreaterThan(prevPanners);

      const baseOscs = stats.oscillators;
      soundEngine.playCardKerplunk(tier, { pan: 0.25, comboIndex: 2 });
      const plainDelta = stats.oscillators - baseOscs;
      expect(plainDelta).toBeGreaterThanOrEqual(REVEAL_PUNCH_PROFILES[tier].voices.length + 2);

      const foilOscs = stats.oscillators;
      soundEngine.playCardKerplunk(tier, { pan: 0.25, isFoil: true, isDoubleHit: true });
      expect(stats.oscillators - foilOscs).toBeGreaterThan(plainDelta);
    }

    soundEngine.playBoxOpen();
    soundEngine.playPackSlap(0);
    soundEngine.playPackSlap(5);
    soundEngine.updateTearCrinkle(1.2, 0.4);
    soundEngine.updateTearCrinkle(1.4, 0.85);
    soundEngine.stopTearCrinkle();
    soundEngine.playTearSnap('puncture');
    soundEngine.playTearSnap('breakthrough');
    soundEngine.playTearPop();
    soundEngine.playCardSlide();
    soundEngine.playCardSnapBack();
    soundEngine.playSweepOff();
    soundEngine.playTavernWelcome();
    soundEngine.playBinderOpen();
    soundEngine.playPageTurn(1);
    soundEngine.playPageTurn(-1);
    soundEngine.playSleevePull();
    soundEngine.playBinderClose();

    expect(stats.oscTypes.includes('sawtooth')).toBe(false);

    const allFetchedUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(allFetchedUrls.some((u) => u.includes('sting_uncommon.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_rare.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_mythic.wav'))).toBe(false);
  });
});
