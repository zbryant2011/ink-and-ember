import type {
  CardDefinition,
  CardFrameTreatment,
  DebugPackOverride,
  PackCardInstance,
  Rarity,
} from './types';

/**
 * Set 01: First Pour — Complete 30-Card Character-First Cast
 * 12 Common · 9 Uncommon · 6 Rare · 3 Mythic
 * Rare & Mythic cards each pair a 1:1 standard plate with a dedicated 3:4 alt-art plate.
 */
export const MOCK_SET: CardDefinition[] = [
  // ── Commons (12) ──────────────────────────────────────────────────────────
  {
    id: 'pip-lantern-runner',
    setNumber: '001/030',
    name: 'Pip, Dusk-Watch Lantern-Runner',
    essenceCost: 1,
    typeLine: 'Character — Emberwright',
    rarity: 'common',
    rulesText: 'Kindle a ridge-ward lantern with a live ember coal to keep evening mist at bay.',
    flavorText: 'First up the ladder, last down off the ridge—Pip never lets the valley go dark.',
    artId: 'card_art_001',
    paletteAccent: '#D96831',
  },
  {
    id: 'maren-cliff-herbalist',
    setNumber: '002/030',
    name: 'Maren, Cliff-Terrace Herbalist',
    essenceCost: 1,
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    rulesText: 'Gather Sun-Dew Blossoms at first thaw to brew one clarifying fever-tonic.',
    flavorText: 'Ten minutes after frost breaks, the whole cliffside turns gold for those quick enough to climb.',
    artId: 'card_art_002',
    altArtId: 'card_alt_002',
    paletteAccent: '#4A7856',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'toby-dispatch-page',
    setNumber: '003/030',
    name: 'Toby, Sealed-Dispatch Page',
    essenceCost: 1,
    typeLine: 'Character — Scribe',
    rarity: 'common',
    rulesText: 'Carry a wax-warded charter past any frontier gate without breaking its oath-seal.',
    flavorText: 'One sharp note on his brass whistle cuts clean through stray ridge charms.',
    artId: 'card_art_003',
    paletteAccent: '#4B6382',
  },
  {
    id: 'bramble-threshold-sentinel',
    setNumber: '004/030',
    name: 'Bramble, Threshold Sentinel',
    essenceCost: 1,
    typeLine: 'Companion — Hearth',
    rarity: 'common',
    rulesText: 'Stand guard at the oak doorway; reveal stray ash-sprites or counterfeit ink on arrival.',
    flavorText: 'Tomas trusts three bells, two locks, and the notched ear of a very stubborn cat.',
    artId: 'card_art_004',
    altArtId: 'card_alt_004',
    paletteAccent: '#C87A42',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'oren-tinker-smith',
    setNumber: '005/030',
    name: 'Oren, Ridge-Road Tinker-Smith',
    essenceCost: 2,
    typeLine: 'Character — Artificer',
    rarity: 'common',
    rulesText: 'Mend a cracked expedition compass or ward-lantern on the trail with sun-brass solder.',
    flavorText: 'A broken bezel three days from town is just a short walk to Oren’s repair cart.',
    artId: 'card_art_005',
    paletteAccent: '#CFA14E',
  },
  {
    id: 'linnea-glider-courier',
    setNumber: '006/030',
    name: 'Linnea, High-Gale Glider-Courier',
    essenceCost: 2,
    typeLine: 'Character — Wayfarer',
    rarity: 'common',
    rulesText: 'Ride thermal gusts across chasm passes to deliver storm warnings ahead of the squall.',
    flavorText: 'When valley bridges wash out, every town watches the terracotta spires for canvas wings.',
    artId: 'card_art_006',
    paletteAccent: '#B87D4B',
  },
  {
    id: 'hearth-moth-guides',
    setNumber: '007/030',
    name: 'Hearth-Moth Guides',
    essenceCost: 1,
    typeLine: 'Companion — Emberwright',
    rarity: 'common',
    rulesText: 'Release a warm drift of paper-winged guides that pull lost scouts toward lit shelter.',
    flavorText: 'Even inside whiteout fog, they always turn their ember glow back toward the inn.',
    artId: 'card_art_007',
    paletteAccent: '#E07B39',
  },
  {
    id: 'davos-provisioner',
    setNumber: '008/030',
    name: "Davos, Wayfarer's Provisioner",
    essenceCost: 2,
    typeLine: 'Character — Hearth',
    rarity: 'common',
    rulesText: 'Bake Ember-Crust trail loaves infused with hearth warmth to sustain a winter crossing.',
    flavorText: 'Three days into the blizzard pass, break the crust and smell the inn oven again.',
    artId: 'card_art_008',
    paletteAccent: '#C46F38',
  },
  {
    id: 'fenn-storm-alchemist',
    setNumber: '009/030',
    name: 'Fenn, Storm-Catch Alchemist',
    essenceCost: 2,
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    rulesText: 'Distill first-thunder rainwater with alpine roots into flasks that clear mist-sickness.',
    flavorText: 'Everyone closes their shutters at the first rumble. Fenn sets out the copper pans.',
    artId: 'card_art_009',
    paletteAccent: '#588B65',
  },
  {
    id: 'first-ember-of-the-hearth',
    setNumber: '010/030',
    name: 'First Ember of the Hearth',
    essenceCost: 1,
    typeLine: 'Moment — Hearth',
    rarity: 'common',
    rulesText: 'Wake the day’s hearthfire from the Solstice Coal, restoring gentle warmth to the room.',
    flavorText: 'Before the kettle whistles or the ledger opens, old hands bless the morning spark.',
    artId: 'card_art_010',
    paletteAccent: '#D96831',
  },
  {
    id: 'oath-ground-indigo',
    setNumber: '011/030',
    name: 'Oath-Ground Indigo',
    essenceCost: 1,
    typeLine: 'Relic — Scribe',
    rarity: 'common',
    rulesText: 'Bind a map or sworn compact in sun-mica pigment so neither rain nor fire fades it.',
    flavorText: 'Cheap ink forgets a promise by autumn. Guild indigo remembers a century.',
    artId: 'card_art_011',
    paletteAccent: '#3E5678',
  },
  {
    id: 'field-book-outer-reaches',
    setNumber: '012/030',
    name: 'Field-Book of the Outer Reaches',
    essenceCost: 1,
    typeLine: 'Relic — Herbalist',
    rarity: 'common',
    rulesText: 'Consult pressed alpine flora and margin warnings to tell true roots from mist-lures.',
    flavorText: 'Mud-stained corners mark every lesson learned far beyond the lantern posts.',
    artId: 'card_art_012',
    paletteAccent: '#547D5B',
  },

  // ── Uncommons (9) ─────────────────────────────────────────────────────────
  {
    id: 'halima-glasswright',
    setNumber: '013/030',
    name: 'Halima, Sun-Lens Glasswright',
    essenceCost: 3,
    typeLine: 'Character — Emberwright',
    rarity: 'uncommon',
    rulesText: 'Shape molten amber optics that throw daylight signal beams twenty leagues across the mist.',
    flavorText: 'Catch the noon sun in a steady wrist and no caravan walks blind at dusk.',
    artId: 'card_art_013',
    altArtId: 'card_alt_013',
    paletteAccent: '#DF7C34',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'bram-horologist',
    setNumber: '014/030',
    name: 'Bram, Meridian Horologist',
    essenceCost: 2,
    typeLine: 'Character — Artificer',
    rarity: 'uncommon',
    rulesText: 'Calibrate a Sun-Brass pocket chronometer so navigators hold true north through drift zones.',
    flavorText: 'When valley fog bends every star in the sky, listen for Bram’s brass ticking.',
    artId: 'card_art_014',
    paletteAccent: '#CFA14E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'nori-horizon-scout',
    setNumber: '015/030',
    name: 'Nori, Belfry Horizon-Scout',
    essenceCost: 2,
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    rulesText: 'Scan the outer rim from the bell-tower rafters; signal incoming squalls or caravans early.',
    flavorText: 'Crimson pennant for a storm, ochre for travelers—and two chimes when supper is ready.',
    artId: 'card_art_015',
    paletteAccent: '#B87D4B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'elowen-ward-binder',
    setNumber: '016/030',
    name: 'Elowen, Ward-Stitch Binder',
    essenceCost: 3,
    typeLine: 'Character — Scribe',
    rarity: 'uncommon',
    rulesText: 'Seal restless Living Ink manuscripts with braided gold-and-linen binding stitches.',
    flavorText: 'Older ledgers want to finish writing themselves. Elowen teaches them patience.',
    artId: 'card_art_016',
    paletteAccent: '#4F6A8C',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'barnaby-dusk-courier',
    setNumber: '017/030',
    name: 'Barnaby, Dusk-Winged Courier',
    essenceCost: 2,
    typeLine: 'Companion — Hearth',
    rarity: 'uncommon',
    rulesText: 'Carry an urgent wax-sealed dispatch straight through mountain squalls no glider dares cross.',
    flavorText: 'Hear one tiny brass bell in the rafters and clear the corner window.',
    artId: 'card_art_017',
    altArtId: 'card_alt_017',
    paletteAccent: '#C8824B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'rook-sunken-pass',
    setNumber: '018/030',
    name: 'Rook, Sunken-Pass Trailblazer',
    essenceCost: 3,
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    rulesText: 'Chart the dry-season crossing of the Ashen Saltflats and guide your crew safely ahead.',
    flavorText: 'Only three scouts know the sunken road. Rook is the only one who still buys a round first.',
    artId: 'card_art_018',
    paletteAccent: '#A97142',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'to-those-still-on-the-road',
    setNumber: '019/030',
    name: 'To Those Still on the Road',
    essenceCost: 2,
    typeLine: 'Moment — Hearth',
    rarity: 'uncommon',
    rulesText: 'Raise a golden-hour toast and keep one lantern-lit chair open for returning wayfarers.',
    flavorText: 'No storm lasts forever when the Hearth-Keep remembers your seat.',
    artId: 'card_art_019',
    paletteAccent: '#D67D3E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'guildhall-sun-orrery',
    setNumber: '020/030',
    name: 'The Guildhall Sun-Orrery',
    essenceCost: 3,
    typeLine: 'Relic — Artificer',
    rarity: 'uncommon',
    rulesText: 'Align precision brass rings to forecast safe trade windows and mist-tides weeks ahead.',
    flavorText: 'When its slowest arc kisses the honey-oak beam, the passes open wide.',
    artId: 'card_art_020',
    paletteAccent: '#D4A54B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'charter-of-the-open-road',
    setNumber: '021/030',
    name: 'Charter of the Open Road',
    essenceCost: 2,
    typeLine: 'Moment — Scribe',
    rarity: 'uncommon',
    rulesText: 'Crack a terracotta wax seal so golden script rises to commission a new expedition.',
    flavorText: 'Every great journey begins with warm parchment and a fresh signature.',
    artId: 'card_art_021',
    paletteAccent: '#587699',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Rares (6 · Dedicated Alt-Art Plates) ──────────────────────────────────
  {
    id: 'tomas-hearth-keep',
    setNumber: '022/030',
    name: 'Tomas, Keeper of the Hearth-Keep',
    essenceCost: 4,
    typeLine: 'Hero — Hearth',
    rarity: 'rare',
    rulesText: 'Pour amber solstice-tea for every arriving traveler, rallying the guild table with renewed resolve.',
    flavorText: '“Pull up a chair, friend. The kettle’s warm and the stories are just beginning.”',
    artId: 'card_art_022',
    altArtId: 'card_alt_022',
    paletteAccent: '#D87A3A',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'sora-sun-ink-cartographer',
    setNumber: '023/030',
    name: 'Sora, Sun-Ink Cartographer',
    essenceCost: 3,
    typeLine: 'Hero — Scribe',
    rarity: 'rare',
    rulesText: 'Trace living golden trade lines that redraw themselves as mountain passes open or shift.',
    flavorText: 'Somewhere past the clouds lies Sun-Spire Crossing—and Sora’s brush already knows the way.',
    artId: 'card_art_023',
    altArtId: 'card_alt_023',
    paletteAccent: '#4A6B94',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'gideon-sun-orchard',
    setNumber: '024/030',
    name: 'Gideon, Warden of the Sun-Orchard',
    essenceCost: 4,
    typeLine: 'Hero — Herbalist',
    rarity: 'rare',
    rulesText: 'Harvest living solstice sap from the Mother-Citron to shield the valleys against the Long Frost.',
    flavorText: 'One bright glass house keeps the memory of every summer alive beneath the snow.',
    artId: 'card_art_024',
    altArtId: 'card_alt_024',
    paletteAccent: '#4E825A',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'vesper-flame-shaper',
    setNumber: '025/030',
    name: 'Vesper, Crucible Flame-Shaper',
    essenceCost: 4,
    typeLine: 'Hero — Emberwright',
    rarity: 'rare',
    rulesText: 'Coax living Hearth-Ember bare-gloved into ceramic lantern wards that never gutter in gale winds.',
    flavorText: 'Most fear the kiln’s roar. Vesper hums along until the fire settles into glass.',
    artId: 'card_art_025',
    altArtId: 'card_alt_025',
    paletteAccent: '#DF6E2E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'crossroads-bell-court',
    setNumber: '026/030',
    name: 'The Crossroads Bell-Court',
    essenceCost: 3,
    typeLine: 'Landmark — Wayfarer',
    rarity: 'rare',
    rulesText: 'Ring the welcome bell whenever a caravan returns, granting every circle open passage.',
    flavorText: 'Where glider-posts lift toward the ridge and oak doors stand wide to the road.',
    artId: 'card_art_026',
    altArtId: 'card_alt_026',
    paletteAccent: '#C48B4B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'hearth-keep-guest-ledger',
    setNumber: '027/030',
    name: 'The Hearth-Keep Guest Ledger',
    essenceCost: 3,
    typeLine: 'Relic — Scribe',
    rarity: 'rare',
    rulesText: 'Sign your name in sympathetic ink; whenever a signer faces peril, their script flares molten gold.',
    flavorText: 'Not a single page has ever been torn out, and every ember-lit warning was answered.',
    artId: 'card_art_027',
    altArtId: 'card_alt_027',
    paletteAccent: '#627B9C',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Mythics (3 · Dedicated Alt-Art Plates + Gilded Foil) ──────────────────
  {
    id: 'aurelia-first-scribe',
    setNumber: '028/030',
    name: 'Aurelia, First Scribe of the Living Word',
    essenceCost: 5,
    typeLine: 'Mythic Hero — Scribe',
    rarity: 'mythic',
    rulesText: 'Lift Sovereign Living Ink from the founding folio into golden cranes and remembered bridges.',
    flavorText: 'When she raises the sable brush, even forgotten roads recall how to carry travelers home.',
    artId: 'card_art_028',
    altArtId: 'card_alt_028',
    paletteAccent: '#CFA14E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'calder-unbroken-ember',
    setNumber: '029/030',
    name: 'Calder, Bearer of the Unbroken Ember',
    essenceCost: 5,
    typeLine: 'Mythic Hero — Emberwright',
    rarity: 'mythic',
    rulesText: 'Relight every cold winter hearth across a whole valley from one struck heart-forge coal.',
    flavorText: 'Glass-bright sunlight floods his workshop; the frost stops politely at his door.',
    artId: 'card_art_029',
    altArtId: 'card_alt_029',
    paletteAccent: '#E06A2B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'solenne-and-kestrel',
    setNumber: '030/030',
    name: 'Solenne & Kestrel, First Beyond the Rim',
    essenceCost: 5,
    typeLine: 'Mythic Hero — Wayfarer',
    rarity: 'mythic',
    rulesText: 'Cross the Mist-Wall with hawk-bond windcraft and return bearing seals of a lost sister city.',
    flavorText: '“The world didn’t end at the fog line. It was just waiting for someone to glide across.”',
    artId: 'card_art_030',
    altArtId: 'card_alt_030',
    paletteAccent: '#D89A48',
    supportsBorderless: true,
    supportsShowcase: true,
  },
];

const BY_RARITY: Record<Rarity, CardDefinition[]> = {
  common: MOCK_SET.filter((c) => c.rarity === 'common'),
  uncommon: MOCK_SET.filter((c) => c.rarity === 'uncommon'),
  rare: MOCK_SET.filter((c) => c.rarity === 'rare'),
  mythic: MOCK_SET.filter((c) => c.rarity === 'mythic'),
};

export interface GeneratePackOptions {
  packId?: string;
  override?: DebugPackOverride;
  rng?: () => number;
  doubleHitChance?: number;
}

function pickOne<T>(items: T[], rng: () => number): T {
  const idx = Math.floor(rng() * items.length) % items.length;
  return items[Math.max(0, idx)];
}

function pickDistinct<T>(items: T[], count: number, rng: () => number): T[] {
  const pool = [...items];
  const result: T[] = [];
  while (result.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    result.push(pool.splice(Math.max(0, idx), 1)[0]);
  }
  return result;
}

function pickWeightedRarity(
  weights: Array<{ rarity: Rarity; weight: number }>,
  rng: () => number,
): Rarity {
  const total = weights.reduce((acc, entry) => acc + entry.weight, 0);
  let cursor = rng() * total;
  for (const entry of weights) {
    cursor -= entry.weight;
    if (cursor <= 0) return entry.rarity;
  }
  return weights[weights.length - 1].rarity;
}

function pickExcluding(
  pool: CardDefinition[],
  excludedIds: Set<string>,
  rng: () => number,
): CardDefinition {
  const filtered = pool.filter((c) => !excludedIds.has(c.id));
  return pickOne(filtered.length > 0 ? filtered : pool, rng);
}

/**
 * Generates an Ink & Ember booster pack with randomized pull order:
 * - Composition: 3 Common, 2 Uncommon, 1 Rare (80%) or Mythic (20%),
 *   1 Guaranteed Bonus (40% Borderless, 35% Grimoire Showcase, 25% Gilded Foil),
 *   and ~15% optional Double-Hit (Rare/Mythic in Borderless/Showcase + Gilded Foil).
 * - Cards are Fisher-Yates shuffled and assigned sequential slotIndex and
 *   spreadIndex (0..7) so every card lands on the table in exact pulled order
 *   (pulls 1–4 across the top arc left-to-right, pulls 5–7/8 across the bottom row).
 */
export function generatePack(options: GeneratePackOptions = {}): PackCardInstance[] {
  const packId = options.packId ?? `pack-${Date.now()}`;
  const override = options.override ?? 'none';
  const rng = options.rng ?? Math.random;
  const doubleHitChance = options.doubleHitChance ?? 0.15;

  const instances: PackCardInstance[] = [];

  // 3 distinct Commons -> top arc spread slots 0..2
  const commons = pickDistinct(BY_RARITY.common, 3, rng);
  commons.forEach((card, idx) => {
    instances.push({
      instanceId: `${packId}-s${idx}-${card.id}`,
      card,
      slotIndex: idx,
      spreadIndex: idx,
      slotRole: 'common',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // 2 distinct Uncommons -> spread slots 3..4
  const uncommons = pickDistinct(BY_RARITY.uncommon, 2, rng);
  uncommons.forEach((card, idx) => {
    const spreadIndex = 3 + idx;
    instances.push({
      instanceId: `${packId}-s${spreadIndex}-${card.id}`,
      card,
      slotIndex: spreadIndex,
      spreadIndex,
      slotRole: 'uncommon',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // Rare (80%) or Mythic (20%) -> hero bottom-center spread slot 5
  let slot5Rarity: Rarity;
  if (override === 'mythic_climax') {
    slot5Rarity = 'mythic';
  } else if (override === 'standard') {
    slot5Rarity = 'rare';
  } else {
    slot5Rarity = rng() < 0.2 ? 'mythic' : 'rare';
  }
  const slot5Card = pickOne(BY_RARITY[slot5Rarity], rng);
  instances.push({
    instanceId: `${packId}-s5-${slot5Card.id}`,
    card: slot5Card,
    slotIndex: 5,
    spreadIndex: 5,
    slotRole: 'rare_or_mythic',
    frameTreatment: 'standard',
    isGildedFoil: false,
  });

  const heroIds = new Set<string>([slot5Card.id]);

  // Guaranteed Bonus Slot -> hero bottom-right spread slot 6
  let bonusTreatment: CardFrameTreatment = 'standard';
  let bonusFoil = false;
  let bonusRarity: Rarity;

  if (override === 'borderless_bonus') {
    bonusTreatment = 'borderless';
    bonusFoil = rng() < 0.35;
    bonusRarity = rng() < 0.3 ? 'mythic' : 'rare';
  } else if (override === 'grimoire_showcase') {
    bonusTreatment = 'showcase';
    bonusFoil = rng() < 0.35;
    bonusRarity = rng() < 0.3 ? 'mythic' : 'rare';
  } else if (override === 'gilded_foil') {
    bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
    bonusFoil = true;
    bonusRarity = rng() < 0.3 ? 'mythic' : 'rare';
  } else if (override === 'mythic_climax') {
    bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
    bonusFoil = true;
    bonusRarity = 'mythic';
  } else {
    const roll = rng();
    if (roll < 0.4) {
      // 40% Full-Bleed Borderless (Common alt-art / Uncommon / Rare / Mythic)
      bonusTreatment = 'borderless';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'common', weight: 16 },
          { rarity: 'uncommon', weight: 38 },
          { rarity: 'rare', weight: 32 },
          { rarity: 'mythic', weight: 14 },
        ],
        rng,
      );
    } else if (roll < 0.75) {
      // 35% Grimoire Showcase Alt-Art Frame (Common alt-art / Uncommon / Rare / Mythic)
      bonusTreatment = 'showcase';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'common', weight: 16 },
          { rarity: 'uncommon', weight: 38 },
          { rarity: 'rare', weight: 32 },
          { rarity: 'mythic', weight: 14 },
        ],
        rng,
      );
    } else {
      // 25% Gilded Foil (any rarity; eligible cards can also pair cleanly with alt-art)
      bonusFoil = true;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'common', weight: 30 },
          { rarity: 'uncommon', weight: 35 },
          { rarity: 'rare', weight: 25 },
          { rarity: 'mythic', weight: 10 },
        ],
        rng,
      );
      bonusTreatment = 'standard';
    }
  }

  let bonusPool = BY_RARITY[bonusRarity];
  if (bonusTreatment === 'borderless') {
    const supported = bonusPool.filter((c) => c.supportsBorderless);
    if (supported.length > 0) bonusPool = supported;
  } else if (bonusTreatment === 'showcase') {
    const supported = bonusPool.filter((c) => c.supportsShowcase);
    if (supported.length > 0) bonusPool = supported;
  }

  const bonusCard = pickExcluding(bonusPool, heroIds, rng);
  if (
    override === 'none' &&
    bonusFoil &&
    bonusTreatment === 'standard' &&
    bonusCard.supportsBorderless &&
    bonusCard.supportsShowcase &&
    (bonusRarity === 'rare' || bonusRarity === 'mythic' || Boolean(bonusCard.altArtId)) &&
    rng() < 0.35
  ) {
    bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
  }

  // Guarantee alt-art frames only land on cards supporting them
  if (bonusTreatment === 'borderless' && !bonusCard.supportsBorderless) {
    bonusTreatment = 'standard';
  }
  if (bonusTreatment === 'showcase' && !bonusCard.supportsShowcase) {
    bonusTreatment = 'standard';
  }

  heroIds.add(bonusCard.id);
  instances.push({
    instanceId: `${packId}-s6-${bonusCard.id}`,
    card: bonusCard,
    slotIndex: 6,
    spreadIndex: 6,
    slotRole: 'bonus',
    frameTreatment: bonusTreatment,
    isGildedFoil: bonusFoil,
  });

  // Optional ~15% surprise Double-Hit bonus card -> hero bottom far-right spread slot 7
  const spawnDoubleHit =
    override === 'double_hit' ||
    (override !== 'standard' && rng() < doubleHitChance);

  if (spawnDoubleHit) {
    const doubleRarity: Rarity = rng() < 0.4 ? 'mythic' : 'rare';
    const doubleCard = pickExcluding(BY_RARITY[doubleRarity], heroIds, rng);
    const doubleTreatment: CardFrameTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
    instances.push({
      instanceId: `${packId}-s7-${doubleCard.id}`,
      card: doubleCard,
      slotIndex: 7,
      spreadIndex: 7,
      slotRole: 'double_hit',
      frameTreatment: doubleTreatment,
      isGildedFoil: true,
    });
  }

  // Unbiased Fisher-Yates shuffle so every flip can surprise with a Rare/Mythic/Bonus
  for (let i = instances.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)) % (i + 1);
    const tmp = instances[i];
    instances[i] = instances[j];
    instances[j] = tmp;
  }
  instances.forEach((inst, idx) => {
    inst.slotIndex = idx;
    inst.spreadIndex = idx;
  });

  return instances;
}
