/**
 * Centralized Phase 2 drop-in registry for Nano Banana 3 textures and recorded Foley clips.
 *
 * Phase 1 ships strictly procedural (enabled: false) so zero 404 requests occur.
 * In Phase 2, place assets under public/assets/... matching the paths below and flip enabled: true.
 */

export interface ManifestEntry {
  path: string;
  enabled: boolean;
}

export const ASSET_MANIFEST = {
  textures: {
    box_front: { path: '/assets/box/box_front.png', enabled: false },
    box_lid: { path: '/assets/box/box_lid.png', enabled: false },
    box_side: { path: '/assets/box/box_side.png', enabled: false },
    pack_body: { path: '/assets/pack/pack_body.png', enabled: false },
    pack_tear_strip: { path: '/assets/pack/pack_tear_strip.png', enabled: false },
    pack_crinkle_normal: { path: '/assets/pack/pack_crinkle_normal.png', enabled: false },
    card_back: { path: '/assets/cards/card_back.png', enabled: false },
    card_frame_common: { path: '/assets/cards/frames/frame_common.png', enabled: false },
    card_frame_uncommon: { path: '/assets/cards/frames/frame_uncommon.png', enabled: false },
    card_frame_rare: { path: '/assets/cards/frames/frame_rare.png', enabled: false },
    card_frame_mythic: { path: '/assets/cards/frames/frame_mythic.png', enabled: false },
    card_frame_showcase: { path: '/assets/cards/frames/frame_showcase.png', enabled: false },
    foil_mask_standard: { path: '/assets/cards/masks/foil_mask_standard.png', enabled: false },
    foil_mask_showcase: { path: '/assets/cards/masks/foil_mask_showcase.png', enabled: false },
    table_playmat: { path: '/assets/stage/table_playmat.png', enabled: false },
    vfx_dust_puff: { path: '/assets/vfx/dust_puff.png', enabled: false },
    vfx_ember_spark: { path: '/assets/vfx/ember_spark.png', enabled: false },
    vfx_gilded_ray: { path: '/assets/vfx/gilded_ray.png', enabled: false },
    card_art_01: { path: '/assets/cards/art/card_art_01.png', enabled: false },
    card_art_02: { path: '/assets/cards/art/card_art_02.png', enabled: false },
    card_art_03: { path: '/assets/cards/art/card_art_03.png', enabled: false },
    card_art_04: { path: '/assets/cards/art/card_art_04.png', enabled: false },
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
    box_latch_open: { path: '/assets/audio/box_latch_open.wav', enabled: false },
    pack_slap_01: { path: '/assets/audio/pack_slap_01.wav', enabled: false },
    pack_slap_02: { path: '/assets/audio/pack_slap_02.wav', enabled: false },
    pack_slap_03: { path: '/assets/audio/pack_slap_03.wav', enabled: false },
    pack_tear_loop: { path: '/assets/audio/pack_tear_loop.wav', enabled: false },
    pack_tear_pop: { path: '/assets/audio/pack_tear_pop.wav', enabled: false },
    card_slide: { path: '/assets/audio/card_slide.wav', enabled: false },
    card_kerplunk_light: { path: '/assets/audio/card_kerplunk_light.wav', enabled: false },
    card_kerplunk_heavy: { path: '/assets/audio/card_kerplunk_heavy.wav', enabled: false },
    sting_uncommon: { path: '/assets/audio/sting_uncommon.wav', enabled: false },
    sting_rare: { path: '/assets/audio/sting_rare.wav', enabled: false },
    sting_mythic: { path: '/assets/audio/sting_mythic.wav', enabled: false },
  } satisfies Record<string, ManifestEntry>,
};

export type TextureAssetKey = keyof typeof ASSET_MANIFEST.textures;
export type AudioAssetKey = keyof typeof ASSET_MANIFEST.audioOverrides;

export function getOptionalTexturePath(key: TextureAssetKey): string | null {
  const entry = ASSET_MANIFEST.textures[key];
  return entry?.enabled ? entry.path : null;
}

export function getOptionalAudioPath(key: AudioAssetKey): string | null {
  const entry = ASSET_MANIFEST.audioOverrides[key];
  return entry?.enabled ? entry.path : null;
}
