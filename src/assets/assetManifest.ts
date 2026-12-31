/**
 * Centralized Phase 2 drop-in registry for Nano Banana 3 textures and recorded Foley clips.
 *
 * When enabled: true, loaders pull PNG/WAV files from public/assets/... and fall back
 * cleanly to Phase 1 procedural canvas textures / Web Audio synthesis if unavailable
 * or when toggled to greybox/synth mode in Leva.
 */

export interface ManifestEntry {
  path: string;
  enabled: boolean;
}

export type ArtMode = 'phase2' | 'greybox';
export type AudioMode = 'foley' | 'synth';

let currentArtMode: ArtMode = 'phase2';
let currentAudioMode: AudioMode = 'foley';

export function getArtMode(): ArtMode {
  return currentArtMode;
}

export function setArtMode(mode: ArtMode): void {
  currentArtMode = mode;
}

export function getAudioMode(): AudioMode {
  return currentAudioMode;
}

export function setAudioMode(mode: AudioMode): void {
  currentAudioMode = mode;
}

export const ASSET_MANIFEST = {
  textures: {
    box_front: { path: '/assets/box/box_front.png', enabled: true },
    box_lid: { path: '/assets/box/box_lid.png', enabled: true },
    box_side: { path: '/assets/box/box_side.png', enabled: true },
    pack_body: { path: '/assets/pack/pack_body.png', enabled: true },
    pack_tear_strip: { path: '/assets/pack/pack_tear_strip.png', enabled: true },
    pack_crinkle_normal: { path: '/assets/pack/pack_crinkle_normal.png', enabled: true },
    card_back: { path: '/assets/cards/card_back.png', enabled: true },
    card_frame_common: { path: '/assets/cards/frames/frame_common.png', enabled: true },
    card_frame_uncommon: { path: '/assets/cards/frames/frame_uncommon.png', enabled: true },
    card_frame_rare: { path: '/assets/cards/frames/frame_rare.png', enabled: true },
    card_frame_mythic: { path: '/assets/cards/frames/frame_mythic.png', enabled: true },
    card_frame_showcase: { path: '/assets/cards/frames/frame_showcase.png', enabled: true },
    foil_mask_standard: { path: '/assets/cards/masks/foil_mask_standard.png', enabled: true },
    foil_mask_showcase: { path: '/assets/cards/masks/foil_mask_showcase.png', enabled: true },
    table_playmat: { path: '/assets/stage/table_playmat.png', enabled: true },
    vfx_dust_puff: { path: '/assets/vfx/dust_puff.png', enabled: true },
    vfx_ember_spark: { path: '/assets/vfx/ember_spark.png', enabled: true },
    vfx_gilded_ray: { path: '/assets/vfx/gilded_ray.png', enabled: true },
    card_art_01: { path: '/assets/cards/art/card_art_01.png', enabled: true },
    card_art_02: { path: '/assets/cards/art/card_art_02.png', enabled: true },
    card_art_03: { path: '/assets/cards/art/card_art_03.png', enabled: false },
    card_art_04: { path: '/assets/cards/art/card_art_04.png', enabled: true },
    card_art_05: { path: '/assets/cards/art/card_art_05.png', enabled: false },
    card_art_06: { path: '/assets/cards/art/card_art_06.png', enabled: false },
    card_art_07: { path: '/assets/cards/art/card_art_07.png', enabled: false },
    card_art_08: { path: '/assets/cards/art/card_art_08.png', enabled: false },
    card_art_09: { path: '/assets/cards/art/card_art_09.png', enabled: false },
    card_art_10: { path: '/assets/cards/art/card_art_10.png', enabled: false },
    card_art_11: { path: '/assets/cards/art/card_art_11.png', enabled: false },
    card_art_12: { path: '/assets/cards/art/card_art_12.png', enabled: false },
  } satisfies Record<string, ManifestEntry>,

  audioOverrides: {
    box_latch_open: { path: '/assets/audio/box_latch_open.wav', enabled: true },
    pack_slap_01: { path: '/assets/audio/pack_slap_01.wav', enabled: true },
    pack_slap_02: { path: '/assets/audio/pack_slap_02.wav', enabled: true },
    pack_slap_03: { path: '/assets/audio/pack_slap_03.wav', enabled: true },
    pack_tear_loop: { path: '/assets/audio/pack_tear_loop.wav', enabled: true },
    pack_tear_pop: { path: '/assets/audio/pack_tear_pop.wav', enabled: true },
    card_slide: { path: '/assets/audio/card_slide.wav', enabled: true },
    card_kerplunk_light: { path: '/assets/audio/card_kerplunk_light.wav', enabled: true },
    card_kerplunk_heavy: { path: '/assets/audio/card_kerplunk_heavy.wav', enabled: true },
    sting_uncommon: { path: '/assets/audio/sting_uncommon.wav', enabled: true },
    sting_rare: { path: '/assets/audio/sting_rare.wav', enabled: true },
    sting_mythic: { path: '/assets/audio/sting_mythic.wav', enabled: true },
  } satisfies Record<string, ManifestEntry>,
};

export type TextureAssetKey = keyof typeof ASSET_MANIFEST.textures;
export type AudioAssetKey = keyof typeof ASSET_MANIFEST.audioOverrides;

export function resolveAssetUrl(
  assetPath: string,
  baseUrl: string = import.meta.env?.BASE_URL ?? '/',
): string {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const relative = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${relative}`;
}

export function getOptionalTexturePath(key: TextureAssetKey): string | null {
  if (currentArtMode === 'greybox') return null;
  const entry = ASSET_MANIFEST.textures[key];
  return entry?.enabled ? resolveAssetUrl(entry.path) : null;
}

export function getOptionalAudioPath(key: AudioAssetKey): string | null {
  if (currentAudioMode === 'synth') return null;
  const entry = ASSET_MANIFEST.audioOverrides[key];
  return entry?.enabled ? resolveAssetUrl(entry.path) : null;
}
