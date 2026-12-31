import type {
  CardDefinition,
  CardFrameTreatment,
  DebugPackOverride,
  PackCardInstance,
  Rarity,
} from './types';

export const MOCK_SET: CardDefinition[] = [
  // Commons (4)
  {
    id: 'dried-nightbloom',
    setNumber: '001/012',
    name: 'Dried Nightbloom',
    essenceCost: 1,
    typeLine: 'Reagent — Botanical',
    rarity: 'common',
    rulesText: 'Steep in warm tallow to distill 1 Dusk Essence into an empty vessel.',
    flavorText: 'Picked only when the library hearth dies to embers and moths gather at the sill.',
    artId: 'card_art_01',
    paletteAccent: '#6E887B',
  },
  {
    id: 'tallow-study-candle',
    setNumber: '002/012',
    name: 'Tallow Study Candle',
    essenceCost: 1,
    typeLine: 'Relic — Hearthware',
    rarity: 'common',
    rulesText: 'Shed soft light across the desk; draw 1 folio note when you scribe a glyph.',
    flavorText: 'Three drips of wax mark the hour when wise scholars turn the page.',
    artId: 'card_art_02',
    paletteAccent: '#B7976A',
  },
  {
    id: 'copper-weighing-tongs',
    setNumber: '003/012',
    name: 'Copper Weighing Tongs',
    essenceCost: 2,
    typeLine: 'Tool — Apothecary',
    rarity: 'common',
    rulesText: 'Measure a volatile reagent safely, preventing scorch backlash this turn.',
    flavorText: 'Patina tells the honest story of every hand that trusted the balance.',
    artId: 'card_art_03',
    paletteAccent: '#B07B56',
  },
  {
    id: 'pressed-fern-monograph',
    setNumber: '004/012',
    name: 'Pressed Fern Monograph',
    essenceCost: 2,
    typeLine: 'Script — Folio',
    rarity: 'common',
    rulesText: 'Catalog a Botanical card from your study tray to reduce its next brew cost by 1.',
    flavorText: 'Every frond remembers the damp stone wall where it first unfurled.',
    artId: 'card_art_04',
    paletteAccent: '#5C7E65',
  },

  // Uncommons (4)
  {
    id: 'mothwing-tincture',
    setNumber: '005/012',
    name: 'Mothwing Tincture',
    essenceCost: 2,
    typeLine: 'Draught — Alchemical',
    rarity: 'uncommon',
    rulesText: 'Reveal the top folio card. If it bears gold leaf, bottle it immediately.',
    flavorText: 'A silver whisper swirling in smoked amber glass.',
    artId: 'card_art_05',
    paletteAccent: '#69A8A1',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'brass-astrolabe',
    setNumber: '006/012',
    name: 'Brass Astrolabe',
    essenceCost: 3,
    typeLine: 'Relic — Brass',
    rarity: 'uncommon',
    rulesText: 'Align the outer ring to peek two turns ahead and reorder either card.',
    flavorText: 'Turn the horizon carefully; the brass still hums with solstice tides.',
    artId: 'card_art_06',
    paletteAccent: '#7CB5AE',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'soot-glass-lantern',
    setNumber: '007/012',
    name: 'Soot-Glass Lantern',
    essenceCost: 3,
    typeLine: 'Vessel — Glasswork',
    rarity: 'uncommon',
    rulesText: 'Trap escaping embers when an apparatus cracks; release 2 warmth on demand.',
    flavorText: 'Built for cellars where ordinary oil flames refuse to breathe.',
    artId: 'card_art_07',
    paletteAccent: '#82B5A7',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'marginalia-of-sparks',
    setNumber: '008/012',
    name: 'Marginalia of Sparks',
    essenceCost: 2,
    typeLine: 'Script — Enchantment',
    rarity: 'uncommon',
    rulesText: 'Whenever a Catalyst resolves, ink a blazing sigil beside the ledger margin.',
    flavorText: 'The previous owner never finished the chapter, yet the footnotes still crackle.',
    artId: 'card_art_08',
    paletteAccent: '#C3A067',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // Rares (2)
  {
    id: 'alembic-of-first-dawn',
    setNumber: '009/012',
    name: 'Alembic of First Dawn',
    essenceCost: 4,
    typeLine: 'Apparatus — Gilded',
    rarity: 'rare',
    rulesText: 'Refine two Reagents into liquid sunrise, restoring 3 poise and gilding a Script.',
    flavorText: 'A single drop warmed inside its coiled neck chases winter from the whole parlor.',
    artId: 'card_art_09',
    paletteAccent: '#E0B252',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'codex-of-living-ink',
    setNumber: '010/012',
    name: 'Codex of Living Ink',
    essenceCost: 4,
    typeLine: 'Tome — Archival',
    rarity: 'rare',
    rulesText: 'Once per turn, copy the last ink-etched Script you cast at no Essence cost.',
    flavorText: 'Shut the clasp tightly, or its footnotes wander into neighboring books.',
    artId: 'card_art_10',
    paletteAccent: '#D8A94A',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // Mythics (2)
  {
    id: 'emberheart-crucible',
    setNumber: '011/012',
    name: 'Emberheart Crucible',
    essenceCost: 5,
    typeLine: 'Mythic Artifact — Hearth',
    rarity: 'mythic',
    rulesText: 'Transmute every unspent Essence into molten gold seals that never cool.',
    flavorText: 'Beneath a coat of tavern ash beats a furnace forged at the first solstice.',
    artId: 'card_art_11',
    paletteAccent: '#E4722E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'sovereign-flame',
    setNumber: '012/012',
    name: "The Alchemist's Sovereign Flame",
    essenceCost: 6,
    typeLine: 'Mythic Catalyst — Ember',
    rarity: 'mythic',
    rulesText: 'Awaken every dormant Relic on the table; double their gilded resonance this turn.',
    flavorText: 'Not fire that consumes, but a crown of warmth that teaches brass to sing.',
    artId: 'card_art_12',
    paletteAccent: '#F08336',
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
 * Generates a backwards-order MTG-style Ink & Ember booster pack:
 * - Slots 0..2: 3 Common (standard, non-foil)
 * - Slots 3..4: 2 Uncommon (standard, non-foil)
 * - Slot 5: 1 Rare (80%) or Mythic (20%) (standard, non-foil)
 * - Slot 6: 1 Guaranteed Bonus (40% Borderless, 35% Grimoire Showcase, 25% Gilded Foil)
 * - Slot 7 (optional ~15%): Surprise Double-Hit (Rare/Mythic in Borderless/Showcase + Gilded Foil)
 */
export function generatePack(options: GeneratePackOptions = {}): PackCardInstance[] {
  const packId = options.packId ?? `pack-${Date.now()}`;
  const override = options.override ?? 'none';
  const rng = options.rng ?? Math.random;
  const doubleHitChance = options.doubleHitChance ?? 0.15;

  const instances: PackCardInstance[] = [];

  // Slots 0-2: 3 distinct Commons
  const commons = pickDistinct(BY_RARITY.common, 3, rng);
  commons.forEach((card, idx) => {
    instances.push({
      instanceId: `${packId}-s${idx}-${card.id}`,
      card,
      slotIndex: idx,
      slotRole: 'common',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // Slots 3-4: 2 distinct Uncommons
  const uncommons = pickDistinct(BY_RARITY.uncommon, 2, rng);
  uncommons.forEach((card, idx) => {
    const slotIndex = 3 + idx;
    instances.push({
      instanceId: `${packId}-s${slotIndex}-${card.id}`,
      card,
      slotIndex,
      slotRole: 'uncommon',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // Slot 5: Rare (80%) or Mythic (20%)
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
    slotRole: 'rare_or_mythic',
    frameTreatment: 'standard',
    isGildedFoil: false,
  });

  const heroIds = new Set<string>([slot5Card.id]);

  // Slot 6: Guaranteed Bonus Slot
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
      // 40% Full-Bleed Borderless (Uncommon / Rare / Mythic)
      bonusTreatment = 'borderless';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'uncommon', weight: 50 },
          { rarity: 'rare', weight: 35 },
          { rarity: 'mythic', weight: 15 },
        ],
        rng,
      );
    } else if (roll < 0.75) {
      // 35% Grimoire Showcase Alt-Art Frame (Uncommon / Rare / Mythic)
      bonusTreatment = 'showcase';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'uncommon', weight: 50 },
          { rarity: 'rare', weight: 35 },
          { rarity: 'mythic', weight: 15 },
        ],
        rng,
      );
    } else {
      // 25% Gilded Foil (any rarity; Rare/Mythic can also pair cleanly with alt-art)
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
      if ((bonusRarity === 'rare' || bonusRarity === 'mythic') && rng() < 0.35) {
        bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
      } else {
        bonusTreatment = 'standard';
      }
    }
  }

  const bonusCard = pickExcluding(BY_RARITY[bonusRarity], heroIds, rng);
  // Guarantee alt-art frames only land on cards supporting them (commons remain standard)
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
    slotRole: 'bonus',
    frameTreatment: bonusTreatment,
    isGildedFoil: bonusFoil,
  });

  // Slot 7: Surprise ~15% Double-Hit bonus card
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
      slotRole: 'double_hit',
      frameTreatment: doubleTreatment,
      isGildedFoil: true,
    });
  }

  return instances;
}
