import { button, folder, Leva, useControls } from 'leva';
import {
  setArtMode,
  setAudioMode,
  type ArtMode,
  type AudioMode,
} from '../assets/assetManifest';
import { soundEngine } from '../audio/soundEngine';
import type { DebugPackOverride } from '../data/types';
import { refreshAllProceduralAndManifestTextures } from '../render/cardCanvasRenderer';
import { refreshVfxTextures } from '../scene/ParticleLayer';
import { useCollectionStore } from '../state/collectionStore';
import { usePackStore } from '../state/packStore';
import { DEFAULT_TUNING } from '../state/tuningConfig';

interface TuningPanelProps {
  open: boolean;
}

const OVERRIDE_OPTIONS: Record<string, DebugPackOverride> = {
  'Random (Standard Odds)': 'none',
  'Standard (Rare, 7 Cards)': 'standard',
  'Mythic Climax': 'mythic_climax',
  'Borderless Bonus': 'borderless_bonus',
  'Grimoire Showcase': 'grimoire_showcase',
  'Hero Portrait Chase': 'hero_portrait',
  'Gilded Foil': 'gilded_foil',
  '8-Card Double-Hit': 'double_hit',
};

const LEVA_THEME = {
  colors: {
    elevation1: '#1d140f',
    elevation2: '#271b14',
    elevation3: '#35251b',
    accent1: '#8b5c22',
    accent2: '#a8712c',
    accent3: '#d5a454',
    highlight1: '#8b6f47',
    highlight2: '#ede3cf',
    highlight3: '#fff5e2',
    vivid1: '#e06d2b',
  },
  fonts: {
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    sans: '"EB Garamond", Georgia, serif',
  },
  sizes: {
    rootWidth: '340px',
    controlWidth: '176px',
    numberInputMinWidth: '46px',
  },
};

export function TuningPanel({ open }: TuningPanelProps) {
  useControls(() => ({
    Camera: folder(
      {
        cameraPitchDeg: {
          label: 'Pitch (°)',
          value: DEFAULT_TUNING.cameraPitchDeg,
          min: 10,
          max: 42,
          step: 1,
          onChange: (v: number) => usePackStore.getState().updateTuning({ cameraPitchDeg: v }),
        },
        dynamicZoom: {
          label: 'Dynamic Zoom',
          value: DEFAULT_TUNING.dynamicZoom,
          onChange: (v: boolean) => usePackStore.getState().updateTuning({ dynamicZoom: v }),
        },
        shakeIntensity: {
          label: 'Shake Trauma',
          value: DEFAULT_TUNING.shakeIntensity,
          min: 0,
          max: 2,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ shakeIntensity: v }),
        },
      },
      { collapsed: false },
    ),
    'Pack Tear': folder(
      {
        tearResistance: {
          label: 'Resistance',
          value: DEFAULT_TUNING.tearResistance,
          min: 0.5,
          max: 2.0,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ tearResistance: v }),
        },
        flickSensitivity: {
          label: 'Flick Boost',
          value: DEFAULT_TUNING.flickSensitivity,
          min: 0.5,
          max: 2.0,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ flickSensitivity: v }),
        },
      },
      { collapsed: false },
    ),
    'Card Feel': folder(
      {
        flipSpeedScale: {
          label: 'Flip Speed',
          value: DEFAULT_TUNING.flipSpeedScale,
          min: 0.5,
          max: 1.8,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ flipSpeedScale: v }),
        },
        apexHangScale: {
          label: 'Apex Hang',
          value: DEFAULT_TUNING.apexHangScale,
          min: 0,
          max: 2.2,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ apexHangScale: v }),
        },
        kerplunkSquash: {
          label: 'Impact Squash',
          value: DEFAULT_TUNING.kerplunkSquash,
          min: 0,
          max: 2.0,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ kerplunkSquash: v }),
        },
      },
      { collapsed: false },
    ),
    Audio: folder(
      {
        masterVolume: {
          label: 'Volume',
          value: DEFAULT_TUNING.masterVolume,
          min: 0,
          max: 1,
          step: 0.02,
          onChange: (v: number) => {
            usePackStore.getState().updateTuning({ masterVolume: v });
            soundEngine.setVolume(v, usePackStore.getState().tuning.muted);
          },
        },
      },
      { collapsed: true },
    ),
    'Sound Lab': folder(
      {
        '▶ Box Open': button(() => {
          soundEngine.unlock();
          soundEngine.playBoxOpen();
        }),
        '▶ Pack Rip & Tear': button(() => {
          soundEngine.playPackRipAudition();
        }),
        '▶ Tear Pop (Muted)': button(() => {
          soundEngine.unlock();
          soundEngine.playTearPop();
        }),
        '▶ Common Flip': button(() => {
          soundEngine.playRevealAudition('common');
        }),
        '▶ Uncommon Flip': button(() => {
          soundEngine.playRevealAudition('uncommon');
        }),
        '▶ Rare Reveal': button(() => {
          soundEngine.playRevealAudition('rare');
        }),
        '▶ Mythic Climax': button(() => {
          soundEngine.playRevealAudition('mythic_bonus');
        }),
        '▶ Mythic + Gilded Foil': button(() => {
          soundEngine.playRevealAudition('mythic_bonus', { isFoil: true });
        }),
        '▶ Double-Hit Climax': button(() => {
          soundEngine.playRevealAudition('mythic_bonus', { isFoil: true, isDoubleHit: true });
        }),
      },
      { collapsed: false },
    ),
    'Debug Overrides': folder(
      {
        nextPackOverride: {
          label: 'Next Pack',
          value: 'none' as DebugPackOverride,
          options: OVERRIDE_OPTIONS,
          onChange: (v: DebugPackOverride) => usePackStore.getState().setDebugOverride(v),
        },
        stickyOverride: {
          label: 'Sticky Override',
          value: false,
          onChange: (v: boolean) => usePackStore.getState().setStickyOverride(v),
        },
        doubleHitChance: {
          label: 'Double-Hit Odds',
          value: DEFAULT_TUNING.doubleHitChance,
          min: 0,
          max: 1,
          step: 0.05,
          onChange: (v: number) => usePackStore.getState().updateTuning({ doubleHitChance: v }),
        },
        "Reset Collector's Box": button(() => {
          soundEngine.stopAllLoops();
          usePackStore.getState().forceResetBox();
        }),
      },
      { collapsed: false },
    ),
    'Phase 2 Assets': folder(
      {
        artMode: {
          label: 'Art Mode',
          value: DEFAULT_TUNING.artMode as ArtMode,
          options: {
            'Phase 2 Painted': 'phase2',
            'Phase 1 Greybox': 'greybox',
          },
          onChange: (v: ArtMode) => {
            setArtMode(v);
            usePackStore.getState().updateTuning({ artMode: v });
            refreshAllProceduralAndManifestTextures();
            refreshVfxTextures();
          },
        },
        audioMode: {
          label: 'Audio Mode',
          value: DEFAULT_TUNING.audioMode as AudioMode,
          options: {
            'Phase 2 Foley WAV': 'foley',
            'Phase 1 Synth': 'synth',
          },
          onChange: (v: AudioMode) => {
            soundEngine.stopAllLoops();
            setAudioMode(v);
            usePackStore.getState().updateTuning({ audioMode: v });
            if (v === 'foley') soundEngine.preloadFoleySamples();
          },
        },
      },
      { collapsed: false },
    ),
    'Collection Debug': folder(
      {
        'Grant Sample Collection': button(() => {
          useCollectionStore.getState().unlockSampleCollection();
        }),
        'Unlock Full Set + Alt-Arts': button(() => {
          useCollectionStore.getState().unlockFullCollection();
        }),
        'Clear Collection': button(() => {
          useCollectionStore.getState().clearCollection();
        }),
      },
      { collapsed: true },
    ),
  }));

  return (
    <div
      id="tuning-panel-root"
      style={{
        display: open ? 'block' : 'none',
        position: 'fixed',
        top: 'calc(50px + env(safe-area-inset-top))',
        right: 'calc(16px + env(safe-area-inset-right))',
        zIndex: 30,
        maxHeight: 'calc(100dvh - 64px - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
        overflowY: 'auto',
        borderRadius: 6,
        boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
        border: '1px solid rgba(200,155,84,0.36)',
      }}
    >
      <Leva
        fill
        flat
        hidden={!open}
        collapsed={false}
        theme={LEVA_THEME}
        titleBar={{ title: 'Ink & Ember Tuning (T)', drag: false, filter: false }}
      />
    </div>
  );
}
