/**
 * Centralized asset registry for Ink & Ember textures (WebP) and Foley audio (WAV).
 *
 * When enabled: true, loaders pull files from public/assets/... and fall back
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
    // Opening Screen ("Arriving at the Hearth") — 4 assets
    opening_tavern_bg: { path: '/assets/opening/opening_tavern_bg.webp', enabled: true },
    innkeeper_welcome: { path: '/assets/opening/innkeeper_welcome.webp', enabled: true },
    opening_title_crest: { path: '/assets/opening/opening_title_crest.webp', enabled: true },
    opening_door_vignette: { path: '/assets/opening/opening_door_vignette.webp', enabled: true },

    // Tabletop Stage, Collector's Box & Booster Pack — 7 assets
    table_playmat: { path: '/assets/stage/table_playmat.webp', enabled: true },
    box_front: { path: '/assets/box/box_front.webp', enabled: true },
    box_lid: { path: '/assets/box/box_lid.webp', enabled: true },
    box_side: { path: '/assets/box/box_side.webp', enabled: true },
    pack_body: { path: '/assets/pack/pack_body.webp', enabled: true },
    pack_tear_strip: { path: '/assets/pack/pack_tear_strip.webp', enabled: true },
    pack_crinkle_normal: { path: '/assets/pack/pack_crinkle_normal.webp', enabled: true },

    // Card Back, Frames & Foil Masks — 8 assets
    card_back: { path: '/assets/cards/card_back.webp', enabled: true },
    card_frame_common: { path: '/assets/cards/frames/frame_common.webp', enabled: true },
    card_frame_uncommon: { path: '/assets/cards/frames/frame_uncommon.webp', enabled: true },
    card_frame_rare: { path: '/assets/cards/frames/frame_rare.webp', enabled: true },
    card_frame_mythic: { path: '/assets/cards/frames/frame_mythic.webp', enabled: true },
    card_frame_showcase: { path: '/assets/cards/frames/frame_showcase.webp', enabled: true },
    foil_mask_standard: { path: '/assets/cards/masks/foil_mask_standard.webp', enabled: true },
    foil_mask_showcase: { path: '/assets/cards/masks/foil_mask_showcase.webp', enabled: true },

    // VFX Primitives — 3 assets
    vfx_dust_puff: { path: '/assets/vfx/dust_puff.webp', enabled: true },
    vfx_ember_spark: { path: '/assets/vfx/ember_spark.webp', enabled: true },
    vfx_sun_ray: { path: '/assets/vfx/sun_ray.webp', enabled: true },

    // Collector's Folio Binder — 3 assets
    binder_leather: { path: '/assets/binder/binder_leather.webp', enabled: true },
    binder_page: { path: '/assets/binder/binder_page.webp', enabled: true },
    binder_crest: { path: '/assets/binder/binder_crest.webp', enabled: true },

    // Unified Initial Set — Standard Card Art (001–052, 46 plates)
    card_art_001: { path: '/assets/cards/art/card_001_pip.webp', enabled: true },
    card_art_002: { path: '/assets/cards/art/card_002_maren.webp', enabled: true },
    card_art_003: { path: '/assets/cards/art/card_003_toby.webp', enabled: true },
    card_art_004: { path: '/assets/cards/art/card_004_bramble.webp', enabled: true },
    card_art_005: { path: '/assets/cards/art/card_005_oren.webp', enabled: true },
    card_art_006: { path: '/assets/cards/art/card_006_linnea.webp', enabled: true },
    card_art_007: { path: '/assets/cards/art/card_007_hearth_moth_guides.webp', enabled: true },
    card_art_008: { path: '/assets/cards/art/card_008_davos.webp', enabled: true },
    card_art_009: { path: '/assets/cards/art/card_009_fenn.webp', enabled: true },
    card_art_010: { path: '/assets/cards/art/card_010_first_ember.webp', enabled: true },
    card_art_011: { path: '/assets/cards/art/card_011_oath_ground_indigo.webp', enabled: true },
    card_art_012: { path: '/assets/cards/art/card_012_field_book_of_the_outer_reaches.webp', enabled: true },
    card_art_013: { path: '/assets/cards/art/card_013_halima.webp', enabled: true },
    card_art_014: { path: '/assets/cards/art/card_014_bram.webp', enabled: true },
    card_art_015: { path: '/assets/cards/art/card_015_nori.webp', enabled: true },
    card_art_016: { path: '/assets/cards/art/card_016_elowen.webp', enabled: true },
    card_art_017: { path: '/assets/cards/art/card_017_barnaby.webp', enabled: true },
    card_art_018: { path: '/assets/cards/art/card_018_rook.webp', enabled: true },
    card_art_019: { path: '/assets/cards/art/card_019_to_those_still_on_the_road.webp', enabled: true },
    card_art_020: { path: '/assets/cards/art/card_020_the_guildhall_sun_orrery.webp', enabled: true },
    card_art_021: { path: '/assets/cards/art/card_021_charter_of_the_open_road.webp', enabled: true },
    card_art_022: { path: '/assets/cards/art/card_022_tomas.webp', enabled: true },
    card_art_023: { path: '/assets/cards/art/card_023_sora.webp', enabled: true },
    card_art_024: { path: '/assets/cards/art/card_024_gideon.webp', enabled: true },
    card_art_025: { path: '/assets/cards/art/card_025_vesper.webp', enabled: true },
    card_art_026: { path: '/assets/cards/art/card_026_the_crossroads_bell_court.webp', enabled: true },
    card_art_027: { path: '/assets/cards/art/card_027_guest_ledger.webp', enabled: true },
    card_art_028: { path: '/assets/cards/art/card_028_aurelia.webp', enabled: true },
    card_art_029: { path: '/assets/cards/art/card_029_calder.webp', enabled: true },
    card_art_030: { path: '/assets/cards/art/card_030_solenne_and_kestrel.webp', enabled: true },
    card_art_031: { path: '/assets/cards/art/card_031_vessil_salt_glass_broker.webp', enabled: true },
    card_art_033: { path: '/assets/cards/art/card_033_kethra_kilnspire_factor.webp', enabled: true },
    card_art_034: { path: '/assets/cards/art/card_034_sable_wing_yaro.webp', enabled: true },
    card_art_036: { path: '/assets/cards/art/card_036_saltflat_tidebeast.webp', enabled: true },
    card_art_037: { path: '/assets/cards/art/card_037_gorge_driftkin.webp', enabled: true },
    card_art_038: { path: '/assets/cards/art/card_038_lanternjaw_mistlure.webp', enabled: true },
    card_art_040: { path: '/assets/cards/art/card_040_glasskiln_emberbound.webp', enabled: true },
    card_art_041: { path: '/assets/cards/art/card_041_chimney_ashsprites.webp', enabled: true },
    card_art_042: { path: '/assets/cards/art/card_042_the_pale_cartographer.webp', enabled: true },
    card_art_044: { path: '/assets/cards/art/card_044_hearthroot_warden.webp', enabled: true },
    card_art_045: { path: '/assets/cards/art/card_045_kilnspire_smelter_terrace.webp', enabled: true },
    card_art_046: { path: '/assets/cards/art/card_046_salt_rim_drift_market.webp', enabled: true },
    card_art_047: { path: '/assets/cards/art/card_047_salt_the_ember_core.webp', enabled: true },
    card_art_048: { path: '/assets/cards/art/card_048_counterfeit_wax_and_mistlure.webp', enabled: true },
    card_art_051: { path: '/assets/cards/art/card_051_solenne_wind_rider.webp', enabled: true },
    card_art_052: { path: '/assets/cards/art/card_052_kestrel_sun_hawk.webp', enabled: true },

    // Unified Initial Set — Living Ink / Alt-Art Plates (27 plates)
    card_alt_002: { path: '/assets/cards/alt_art/card_002_maren_alt.webp', enabled: true },
    card_alt_004: { path: '/assets/cards/alt_art/card_004_bramble_alt.webp', enabled: true },
    card_alt_013: { path: '/assets/cards/alt_art/card_013_halima_alt.webp', enabled: true },
    card_alt_017: { path: '/assets/cards/alt_art/card_017_barnaby_alt.webp', enabled: true },
    card_alt_022: { path: '/assets/cards/alt_art/card_022_tomas_alt.webp', enabled: true },
    card_alt_023: { path: '/assets/cards/alt_art/card_023_sora_alt.webp', enabled: true },
    card_alt_024: { path: '/assets/cards/alt_art/card_024_gideon_alt.webp', enabled: true },
    card_alt_025: { path: '/assets/cards/alt_art/card_025_vesper_alt.webp', enabled: true },
    card_alt_026: { path: '/assets/cards/alt_art/card_026_the_crossroads_bell_court_alt.webp', enabled: true },
    card_alt_027: { path: '/assets/cards/alt_art/card_027_guest_ledger_alt.webp', enabled: true },
    card_alt_028: { path: '/assets/cards/alt_art/card_028_aurelia_alt.webp', enabled: true },
    card_alt_029: { path: '/assets/cards/alt_art/card_029_calder_alt.webp', enabled: true },
    card_alt_030: { path: '/assets/cards/alt_art/card_030_solenne_and_kestrel_alt.webp', enabled: true },
    card_alt_030_2: { path: '/assets/cards/alt_art/card_030_solenne_and_kestrel_alt_2.webp', enabled: true },
    card_alt_032: { path: '/assets/cards/alt_art/card_032_orrin_of_the_ash_boughs_alt.webp', enabled: true },
    card_alt_033: { path: '/assets/cards/alt_art/card_033_kethra_kilnspire_factor_alt.webp', enabled: true },
    card_alt_034: { path: '/assets/cards/alt_art/card_034_sable_wing_yaro_alt.webp', enabled: true },
    card_alt_035: { path: '/assets/cards/alt_art/card_035_nimu_moth_singer_alt.webp', enabled: true },
    card_alt_039: { path: '/assets/cards/alt_art/card_039_unbound_inkwrought_alt.webp', enabled: true },
    card_alt_040: { path: '/assets/cards/alt_art/card_040_glasskiln_emberbound_alt.webp', enabled: true },
    card_alt_042: { path: '/assets/cards/alt_art/card_042_the_pale_cartographer_alt.webp', enabled: true },
    card_alt_043: { path: '/assets/cards/alt_art/card_043_vaelor_frost_bell_remnant_alt.webp', enabled: true },
    card_alt_044: { path: '/assets/cards/alt_art/card_044_hearthroot_warden_alt.webp', enabled: true },
    card_alt_046: { path: '/assets/cards/alt_art/card_046_salt_rim_drift_market_alt.webp', enabled: true },
    card_alt_049: { path: '/assets/cards/alt_art/card_049_brass_chronicle_of_kilnspire_alt.webp', enabled: true },
    card_alt_050: { path: '/assets/cards/alt_art/card_050_flare_of_the_molten_ledger_alt.webp', enabled: true },
    card_alt_051: { path: '/assets/cards/alt_art/card_051_solenne_wind_rider_alt.webp', enabled: true },

    // Unified Initial Set — Stylized Hero Portrait Chase Plates (3 plates)
    card_hero_030: { path: '/assets/cards/alt_art/card_030_solenne_and_kestrel_hero.webp', enabled: true },
    card_hero_051: { path: '/assets/cards/alt_art/card_051_solenne_wind_rider_hero.webp', enabled: true },
    card_hero_052: { path: '/assets/cards/alt_art/card_052_kestrel_sun_hawk_hero.webp', enabled: true },

    // Core Box — Home Hearths (6 plates)
    hearth_art_01: { path: '/assets/cards/art/hearth_01_the_hearth_keep.webp', enabled: true },
    hearth_art_02: { path: '/assets/cards/art/hearth_02_shrouded_lantern_sanctum.webp', enabled: true },
    hearth_art_03: { path: '/assets/cards/art/hearth_03_kilnspire_crucible.webp', enabled: true },
    hearth_art_04: { path: '/assets/cards/art/hearth_04_hall_of_living_words.webp', enabled: true },
    hearth_art_05: { path: '/assets/cards/art/hearth_05_sunspire_aerie.webp', enabled: true },
    hearth_art_06: { path: '/assets/cards/art/hearth_06_hollow_of_the_elder_cedar.webp', enabled: true },

    // Core Box — Tier-1 Foundations (8 plates)
    found_art_01: { path: '/assets/cards/art/found_01_terraced_watchpost.webp', enabled: true },
    found_art_02: { path: '/assets/cards/art/found_02_cliffside_glider_spar.webp', enabled: true },
    found_art_03: { path: '/assets/cards/art/found_03_open_slag_kiln.webp', enabled: true },
    found_art_04: { path: '/assets/cards/art/found_04_fog_bell_waypost.webp', enabled: true },
    found_art_05: { path: '/assets/cards/art/found_05_winter_clover_terrace.webp', enabled: true },
    found_art_06: { path: '/assets/cards/art/found_06_bell_court_scriptorium.webp', enabled: true },
    found_art_07: { path: '/assets/cards/art/found_07_crossroads_supply_depot.webp', enabled: true },
    found_art_08: { path: '/assets/cards/art/found_08_timber_palisade.webp', enabled: true },

    // Core Box — Main-Deck Standard Art (053–109, 50 plates)
    card_art_053: { path: '/assets/cards/art/card_053_rim_road_caravan_guard.webp', enabled: true },
    card_art_054: { path: '/assets/cards/art/card_054_saltflat_pack_runner.webp', enabled: true },
    card_art_055: { path: '/assets/cards/art/card_055_canyon_scavenger.webp', enabled: true },
    card_art_056: { path: '/assets/cards/art/card_056_waystation_trading_post.webp', enabled: true },
    card_art_057: { path: '/assets/cards/art/card_057_ridgepass_barricade.webp', enabled: true },
    card_art_058: { path: '/assets/cards/art/card_058_saltiron_battering_ram.webp', enabled: true },
    card_art_059: { path: '/assets/cards/art/card_059_thermal_updraft.webp', enabled: true },
    card_art_060: { path: '/assets/cards/art/card_060_ridge_signal_beacon.webp', enabled: true },
    card_art_061: { path: '/assets/cards/art/card_061_gale_canvas_wings.webp', enabled: true },
    card_art_062: { path: '/assets/cards/art/card_062_skypier_glider_dock.webp', enabled: true },
    card_art_063: { path: '/assets/cards/art/card_063_break_the_fog_line.webp', enabled: true },
    card_art_064: { path: '/assets/cards/art/card_064_stoke_the_blast_flue.webp', enabled: true },
    card_art_065: { path: '/assets/cards/art/card_065_crucible_slag_hammer.webp', enabled: true },
    card_art_066: { path: '/assets/cards/art/card_066_kilnspire_blast_furnace.webp', enabled: true },
    card_art_067: { path: '/assets/cards/art/card_067_molten_pour.webp', enabled: true },
    card_art_068: { path: '/assets/cards/art/card_068_chartered_watchpost.webp', enabled: true },
    card_art_069: { path: '/assets/cards/art/card_069_bell_tower_mason.webp', enabled: true },
    card_art_070: { path: '/assets/cards/art/card_070_sunlit_garrison_plaza.webp', enabled: true },
    card_art_071: { path: '/assets/cards/art/card_071_beacon_arch_watchtower.webp', enabled: true },
    card_art_072: { path: '/assets/cards/art/card_072_surveyors_brass_plumb.webp', enabled: true },
    card_art_073: { path: '/assets/cards/art/card_073_garrick_rimgate_marshal.webp', enabled: true },
    card_art_074: { path: '/assets/cards/art/card_074_ring_the_dawn_chimes.webp', enabled: true },
    card_art_076: { path: '/assets/cards/art/card_076_vaultstone_archivist.webp', enabled: true },
    card_art_077: { path: '/assets/cards/art/card_077_seal_of_sanctuary_stone.webp', enabled: true },
    card_art_078: { path: '/assets/cards/art/card_078_cloister_seal_guardian.webp', enabled: true },
    card_art_079: { path: '/assets/cards/art/card_079_terraced_study_colonnade.webp', enabled: true },
    card_art_080: { path: '/assets/cards/art/card_080_masons_oath_chisel.webp', enabled: true },
    card_art_082: { path: '/assets/cards/art/card_082_hall_of_unbroken_charters.webp', enabled: true },
    card_art_085: { path: '/assets/cards/art/card_085_sootcloak_saboteur.webp', enabled: true },
    card_art_086: { path: '/assets/cards/art/card_086_rigged_cinder_charge.webp', enabled: true },
    card_art_088: { path: '/assets/cards/art/card_088_false_beacon_flare.webp', enabled: true },
    card_art_089: { path: '/assets/cards/art/card_089_smugglers_hidden_flue.webp', enabled: true },
    card_art_090: { path: '/assets/cards/art/card_090_bottled_mistlure.webp', enabled: true },
    card_art_091: { path: '/assets/cards/art/card_091_threshold_wreckers.webp', enabled: true },
    card_art_092: { path: '/assets/cards/art/card_092_blackglass_smuggling_den.webp', enabled: true },
    card_art_093: { path: '/assets/cards/art/card_093_sabotage_the_supply_train.webp', enabled: true },
    card_art_095: { path: '/assets/cards/art/card_095_fenlight_mistlure.webp', enabled: true },
    card_art_096: { path: '/assets/cards/art/card_096_snare_of_the_shifting_bog.webp', enabled: true },
    card_art_097: { path: '/assets/cards/art/card_097_mire_lantern_shrine.webp', enabled: true },
    card_art_098: { path: '/assets/cards/art/card_098_rimethread_shroud.webp', enabled: true },
    card_art_099: { path: '/assets/cards/art/card_099_seamstalker_alpha.webp', enabled: true },
    card_art_100: { path: '/assets/cards/art/card_100_sunken_threshold_stones.webp', enabled: true },
    card_art_102: { path: '/assets/cards/art/card_102_timberline_stag.webp', enabled: true },
    card_art_103: { path: '/assets/cards/art/card_103_barkfolk_rootweaver.webp', enabled: true },
    card_art_104: { path: '/assets/cards/art/card_104_sunsap_greenhouse.webp', enabled: true },
    card_art_105: { path: '/assets/cards/art/card_105_reclaim_the_overgrowth.webp', enabled: true },
    card_art_106: { path: '/assets/cards/art/card_106_ancient_seed_grove.webp', enabled: true },
    card_art_107: { path: '/assets/cards/art/card_107_awakening_of_the_rim_pack.webp', enabled: true },
    card_art_108: { path: '/assets/cards/art/card_108_margin_unwriting.webp', enabled: true },
    card_art_109: { path: '/assets/cards/art/card_109_illuminated_script_vault.webp', enabled: true },

    // Core Box — Living Ink / Bonus Alt-Art Plates (9 plates)
    card_alt_063: { path: '/assets/cards/alt_art/card_063_break_the_fog_line_alt.webp', enabled: true },
    card_alt_073: { path: '/assets/cards/alt_art/card_073_garrick_rimgate_marshal_alt.webp', enabled: true },
    card_alt_075: { path: '/assets/cards/alt_art/card_075_grand_citadel_of_the_bell_alt.webp', enabled: true },
    card_alt_081: { path: '/assets/cards/alt_art/card_081_maeve_bellward_prelate_alt.webp', enabled: true },
    card_alt_083: { path: '/assets/cards/alt_art/card_083_sanctuary_bell_truce_alt.webp', enabled: true },
    card_alt_084: { path: '/assets/cards/alt_art/card_084_living_monument_of_the_founders_alt.webp', enabled: true },
    card_alt_094: { path: '/assets/cards/alt_art/card_094_sootcrowned_ashmother_alt.webp', enabled: true },
    card_alt_101: { path: '/assets/cards/alt_art/card_101_whiteout_surge_alt.webp', enabled: true },
    card_alt_109: { path: '/assets/cards/alt_art/card_109_illuminated_script_vault_alt.webp', enabled: true },

    // Core Box — Summoned Tokens (3 plates)
    tok_art_01: { path: '/assets/cards/art/tok_01_glider_scout_token.webp', enabled: true },
    tok_art_02: { path: '/assets/cards/art/tok_02_briarhound_token.webp', enabled: true },
    tok_art_03: { path: '/assets/cards/art/tok_03_inkwrought_stag_token.webp', enabled: true },

    // Core Box Studio Placeholder (retained for unuploaded card_087 Veiled Border Broker)
    card_placeholder: { path: '/assets/cards/art/card_placeholder.webp', enabled: true },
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

export const OPENING_TEXTURE_KEYS: TextureAssetKey[] = [
  'opening_tavern_bg',
  'innkeeper_welcome',
  'opening_title_crest',
  'opening_door_vignette',
];

export const STAGE_TEXTURE_KEYS: TextureAssetKey[] = [
  'table_playmat',
  'box_front',
  'box_lid',
  'box_side',
  'pack_body',
  'pack_tear_strip',
  'pack_crinkle_normal',
  'card_back',
  'card_frame_common',
  'card_frame_uncommon',
  'card_frame_rare',
  'card_frame_mythic',
  'card_frame_showcase',
  'foil_mask_standard',
  'foil_mask_showcase',
  'vfx_dust_puff',
  'vfx_ember_spark',
  'vfx_sun_ray',
];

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
