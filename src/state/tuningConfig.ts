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
  masterVolume: 0.75,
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
    flipDurationMs: 260,
    apexHangMs: 0,
    trauma: 0.12,
    hoverGlow: 0,
    maxGlow: 0.12,
    glowColor: '#C8BFA8',
  },
  uncommon: {
    flipDurationMs: 320,
    apexHangMs: 35,
    trauma: 0.25,
    hoverGlow: 0.28,
    maxGlow: 0.62,
    glowColor: '#8BC4C0',
  },
  rare: {
    flipDurationMs: 430,
    apexHangMs: 115,
    trauma: 0.5,
    hoverGlow: 0.5,
    maxGlow: 0.92,
    glowColor: '#E8B858',
  },
  mythic_bonus: {
    flipDurationMs: 560,
    apexHangMs: 210,
    trauma: 0.82,
    hoverGlow: 0.72,
    maxGlow: 1.0,
    glowColor: '#F27D32',
  },
};
