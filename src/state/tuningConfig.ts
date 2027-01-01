import type { ArtMode, AudioMode } from '../assets/assetManifest';
import type { EscalationTier } from '../data/types';

export interface TuningConfig {
  cameraPitchDeg: number;
  dynamicZoom: boolean;
  shakeIntensity: number;
  tearResistance: number;
  flickSensitivity: number;
  flipSpeedScale: number;
  apexHangScale: number;
  kerplunkSquash: number;
  doubleHitChance: number;
  masterVolume: number;
  muted: boolean;
  artMode: ArtMode;
  audioMode: AudioMode;
}

export const DEFAULT_TUNING: TuningConfig = {
  cameraPitchDeg: 25,
  dynamicZoom: true,
  shakeIntensity: 1.0,
  tearResistance: 1.0,
  flickSensitivity: 1.0,
  flipSpeedScale: 1.0,
  apexHangScale: 1.0,
  kerplunkSquash: 1.0,
  doubleHitChance: 0.15,
  masterVolume: 0.88,
  muted: false,
  artMode: 'phase2',
  audioMode: 'foley',
};

export interface EscalationProfile {
  flipDurationMs: number;
  apexHangMs: number;
  trauma: number;
  hoverGlow: number;
  maxGlow: number;
  glowColor: string;
}

export const ESCALATION_PROFILES: Record<EscalationTier, EscalationProfile> = {
  common: {
    flipDurationMs: 245,
    apexHangMs: 0,
    trauma: 0.14,
    hoverGlow: 0,
    maxGlow: 0.14,
    glowColor: '#C8BFA8',
  },
  uncommon: {
    flipDurationMs: 310,
    apexHangMs: 55,
    trauma: 0.28,
    hoverGlow: 0.34,
    maxGlow: 0.72,
    glowColor: '#7CE0D3',
  },
  rare: {
    flipDurationMs: 420,
    apexHangMs: 165,
    trauma: 0.56,
    hoverGlow: 0.62,
    maxGlow: 1.0,
    glowColor: '#F5C451',
  },
  mythic_bonus: {
    flipDurationMs: 520,
    apexHangMs: 310,
    trauma: 0.88,
    hoverGlow: 0.85,
    maxGlow: 1.15,
    glowColor: '#FF7D2E',
  },
};
