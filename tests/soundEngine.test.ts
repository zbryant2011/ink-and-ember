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

describe('soundEngine organic tactile punch audio & anti-synthetic invariants', () => {
  const originalWindow = (globalThis as unknown as { window?: unknown }).window;
  const originalFetch = globalThis.fetch;
  let fetchSpy: ReturnType<typeof vi.fn>;
  let stats: RecordedNodeStats;

  beforeEach(() => {
    stats = {
      waveShapers: 0,
      lowpassFilters: 0,
      highpassFilters: 0,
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

  it('scales LAUNCH_PUNCH_PROFILES monotonically with pure non-sawtooth open-to-warm low-Q voices', () => {
    for (const tier of TIERS) {
      const p = LAUNCH_PUNCH_PROFILES[tier];
      expect(p).toBeDefined();
      expect(p.voices.length).toBeGreaterThanOrEqual(1);
      expect(p.cutoffStart).toBeGreaterThan(p.cutoffEnd);
      expect(p.q).toBeLessThanOrEqual(0.95);
      expect(p.voices.every((v) => v.type !== 'sawtooth')).toBe(true);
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

  it('scales REVEAL_PUNCH_PROFILES monotonically with instant attacks, low Q, and zero sawtooths', () => {
    for (const tier of TIERS) {
      const p = REVEAL_PUNCH_PROFILES[tier];
      expect(p).toBeDefined();
      expect(p.voices.length).toBeGreaterThanOrEqual(2);
      expect(p.attack).toBeLessThanOrEqual(0.005);
      expect(p.cutoffStart).toBeGreaterThan(p.cutoffEnd);
      expect(p.q).toBeLessThanOrEqual(0.95);
      expect(p.voices.every((v) => v.type !== 'sawtooth')).toBe(true);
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

  it('layers high-passed Foley samples, modal wood knock, preserves transients, and skips harp WAVs', async () => {
    soundEngine.preloadFoleySamples();
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(stats.compressorAttacks.length).toBeGreaterThanOrEqual(1);
    expect(stats.compressorAttacks[0]).toBeGreaterThanOrEqual(0.012);

    const preloadUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(preloadUrls.some((u) => u.includes('sting_uncommon'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_rare'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('sting_mythic'))).toBe(false);
    expect(preloadUrls.some((u) => u.includes('card_kerplunk_light'))).toBe(true);
    expect(preloadUrls.some((u) => u.includes('card_kerplunk_heavy'))).toBe(true);

    for (const tier of TIERS) {
      const prevShapers = stats.waveShapers;
      const prevLowpass = stats.lowpassFilters;
      const prevOscs = stats.oscillators;
      const prevHighpass = stats.highpassFilters;

      soundEngine.playCardFlipLaunch(tier);
      expect(stats.waveShapers - prevShapers).toBe(1);
      expect(stats.lowpassFilters - prevLowpass).toBe(1);
      expect(stats.oscillators - prevOscs).toBe(LAUNCH_PUNCH_PROFILES[tier].voices.length);
      expect(stats.highpassFilters - prevHighpass).toBe(
        LAUNCH_PUNCH_PROFILES[tier].sparkDelays?.length ?? 0,
      );

      const midShapers = stats.waveShapers;
      const midLowpass = stats.lowpassFilters;
      const midOscs = stats.oscillators;
      const midHighpass = stats.highpassFilters;

      soundEngine.playCardKerplunk(tier);
      expect(stats.waveShapers - midShapers).toBe(1);
      expect(stats.lowpassFilters - midLowpass).toBe(1);
      // 1 wood-shell fundamental tap + 1 subtle table-weight kick + voices.length strike oscillators
      expect(stats.oscillators - midOscs).toBe(
        REVEAL_PUNCH_PROFILES[tier].voices.length + 2,
      );
      const expectedFoleyHp = tier === 'common' ? 2 : 3;
      const expectedExtraHp =
        expectedFoleyHp +
        (REVEAL_PUNCH_PROFILES[tier].shimmer ? 1 : 0) +
        (REVEAL_PUNCH_PROFILES[tier].emberCrackles?.length ?? 0);
      expect(stats.highpassFilters - midHighpass).toBe(expectedExtraHp);
    }

    expect(stats.oscTypes.includes('sawtooth')).toBe(false);

    soundEngine.playTearPop();
    soundEngine.playTavernWelcome();

    const allFetchedUrls = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(allFetchedUrls.some((u) => u.includes('sting_uncommon.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_rare.wav'))).toBe(false);
    expect(allFetchedUrls.some((u) => u.includes('sting_mythic.wav'))).toBe(false);
  });
});
