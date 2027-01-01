import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EscalationTier } from '../src/data/types';
import {
  LAUNCH_SWELL_PROFILES,
  WOMP_PROFILES,
  soundEngine,
} from '../src/audio/soundEngine';

const TIERS: EscalationTier[] = ['common', 'uncommon', 'rare', 'mythic_bonus'];

interface RecordedNodeStats {
  waveShapers: number;
  lowpassFilters: number;
  oscillators: number;
  bufferSources: number;
  oscTypes: OscillatorType[];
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

    createBuffer(_ch: number, length: number, _sr: number) {
      const data = new Float32Array(length);
      return {
        duration: length / this.sampleRate,
        getChannelData: () => data,
      };
    }

    createGain() {
      return { ...makeNode(), gain: makeParam(1) };
    }

    createDelay() {
      return { ...makeNode(), delayTime: makeParam(0) };
    }

    createDynamicsCompressor() {
      return {
        ...makeNode(),
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack: makeParam(0.003),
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
        },
        frequency: makeParam(350),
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

describe('soundEngine rarity-scaled WOMP swells & harp removal', () => {
  const originalWindow = (globalThis as unknown as { window?: unknown }).window;
  const originalFetch = globalThis.fetch;
  let fetchSpy: ReturnType<typeof vi.fn>;
  let stats: RecordedNodeStats;

  beforeEach(() => {
    stats = {
      waveShapers: 0,
      lowpassFilters: 0,
      oscillators: 0,
      bufferSources: 0,
      oscTypes: [],
    };
    const MockCtx = createMockAudioContext(stats);
    (globalThis as unknown as { window: unknown }).window = {
      AudioContext: MockCtx,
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

  it('scales LAUNCH_SWELL_PROFILES strictly monotonically by rarity across all 4 tiers', () => {
    for (const tier of TIERS) {
      expect(LAUNCH_SWELL_PROFILES[tier]).toBeDefined();
      expect(LAUNCH_SWELL_PROFILES[tier].voices.length).toBeGreaterThanOrEqual(2);
    }

    for (let i = 1; i < TIERS.length; i++) {
      const prev = LAUNCH_SWELL_PROFILES[TIERS[i - 1]];
      const curr = LAUNCH_SWELL_PROFILES[TIERS[i]];
      expect(curr.duration).toBeGreaterThan(prev.duration);
      expect(curr.gainPeak).toBeGreaterThan(prev.gainPeak);
      expect(curr.cutoffEnd).toBeGreaterThan(prev.cutoffEnd);
      expect(curr.q).toBeGreaterThan(prev.q);
      expect(curr.reverbSend).toBeGreaterThan(prev.reverbSend);
      expect(curr.voices.length).toBeGreaterThan(prev.voices.length);
    }
  });

  it('scales WOMP_PROFILES strictly monotonically by rarity across all 4 tiers', () => {
    for (const tier of TIERS) {
      expect(WOMP_PROFILES[tier]).toBeDefined();
      expect(WOMP_PROFILES[tier].voices.length).toBeGreaterThanOrEqual(4);
    }

    for (let i = 1; i < TIERS.length; i++) {
      const prev = WOMP_PROFILES[TIERS[i - 1]];
      const curr = WOMP_PROFILES[TIERS[i]];
      expect(curr.duration).toBeGreaterThan(prev.duration);
      expect(curr.swellTime).toBeGreaterThan(prev.swellTime);
      expect(curr.holdTime).toBeGreaterThan(prev.holdTime);
      expect(curr.gainPeak).toBeGreaterThan(prev.gainPeak);
      expect(curr.cutoffPeak).toBeGreaterThan(prev.cutoffPeak);
      expect(curr.cutoffEnd).toBeGreaterThan(prev.cutoffEnd);
      expect(curr.q).toBeGreaterThan(prev.q);
      expect(curr.reverbSend).toBeGreaterThan(prev.reverbSend);
      expect(curr.voices.length).toBeGreaterThan(prev.voices.length);
    }
  });

  it('fires WaveShaper + resonant lowpass WOMP swells for every tier and never fetches harp stings', () => {
    soundEngine.preloadFoleySamples();
    const preloadUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(preloadUrls.some((u) => u.includes('sting_uncommon'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_rare'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_mythic'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('card_kerplunk_heavy'))).toBe(true);

    for (const tier of TIERS) {
      const prevShapers = stats.waveShapers;
      const prevFilters = stats.lowpassFilters;
      const prevOscs = stats.oscillators;

      soundEngine.playCardFlipLaunch(tier);
      expect(stats.waveShapers - prevShapers).toBe(1);
      expect(stats.lowpassFilters - prevFilters).toBe(1);
      expect(stats.oscillators - prevOscs).toBe(LAUNCH_SWELL_PROFILES[tier].voices.length);

      const midShapers = stats.waveShapers;
      const midFilters = stats.lowpassFilters;
      const midOscs = stats.oscillators;

      soundEngine.playCardKerplunk(tier);
      expect(stats.waveShapers - midShapers).toBe(1);
      expect(stats.lowpassFilters - midFilters).toBe(1);
      expect(stats.oscillators - midOscs).toBeGreaterThanOrEqual(
        WOMP_PROFILES[tier].voices.length + 1,
      );
    }

    soundEngine.playTearPop();
    soundEngine.playTavernWelcome();

    const allFetchedUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(allFetchedUrls.some((u) => u.includes('sting_uncommon.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_rare.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_mythic.wav'))).toBe(false);
  });
});
