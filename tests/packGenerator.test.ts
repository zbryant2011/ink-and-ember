import { describe, expect, it } from 'vitest';
import { ASSET_MANIFEST } from '../src/assets/assetManifest';
import { generatePack, MOCK_SET } from '../src/data/mockSet';
import { getCardEscalationTier } from '../src/data/types';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('MOCK_SET integrity', () => {
  it('contains 30 unique Set 01 cards with expected rarity counts and alt-art mappings', () => {
    expect(MOCK_SET).toHaveLength(30);
    const ids = new Set(MOCK_SET.map((c) => c.id));
    expect(ids.size).toBe(30);

    const artIds = new Set(MOCK_SET.map((c) => c.artId));
    expect(artIds.size).toBe(30);
    for (const card of MOCK_SET) {
      expect(card.artId in ASSET_MANIFEST.textures, `Missing manifest key ${card.artId}`).toBe(true);
    }

    expect(MOCK_SET.filter((c) => c.rarity === 'common')).toHaveLength(12);
    expect(MOCK_SET.filter((c) => c.rarity === 'uncommon')).toHaveLength(9);
    expect(MOCK_SET.filter((c) => c.rarity === 'rare')).toHaveLength(6);
    expect(MOCK_SET.filter((c) => c.rarity === 'mythic')).toHaveLength(3);

    const highRarity = MOCK_SET.filter((c) => c.rarity === 'rare' || c.rarity === 'mythic');
    expect(highRarity).toHaveLength(9);
    const altIds = new Set<string>();
    for (const card of highRarity) {
      expect(card.altArtId, `Missing altArtId on ${card.id}`).toBeTruthy();
      expect(card.altArtId! in ASSET_MANIFEST.textures, `Missing manifest key ${card.altArtId}`).toBe(true);
      altIds.add(card.altArtId!);
    }
    expect(altIds.size).toBe(9);
  });
});

describe('generatePack', () => {
  it('generates backwards-order packs with 3C -> 2U -> 1R/M -> 1 Bonus', () => {
    const rng = createSeededRng(42);
    for (let i = 0; i < 40; i++) {
      const pack = generatePack({ packId: `test-${i}`, rng });
      expect(pack.length === 7 || pack.length === 8).toBe(true);

      // Verify sequential slotIndex values
      pack.forEach((entry, idx) => {
        expect(entry.slotIndex).toBe(idx);
      });

      // Slots 0..2: 3 distinct Commons, standard, non-foil
      const commons = pack.slice(0, 3);
      commons.forEach((c) => {
        expect(c.card.rarity).toBe('common');
        expect(c.slotRole).toBe('common');
        expect(c.frameTreatment).toBe('standard');
        expect(c.isGildedFoil).toBe(false);
      });
      expect(new Set(commons.map((c) => c.card.id)).size).toBe(3);

      // Slots 3..4: 2 distinct Uncommons, standard, non-foil
      const uncommons = pack.slice(3, 5);
      uncommons.forEach((c) => {
        expect(c.card.rarity).toBe('uncommon');
        expect(c.slotRole).toBe('uncommon');
        expect(c.frameTreatment).toBe('standard');
        expect(c.isGildedFoil).toBe(false);
      });
      expect(new Set(uncommons.map((c) => c.card.id)).size).toBe(2);

      // Slot 5: Rare or Mythic, standard, non-foil
      const slot5 = pack[5];
      expect(slot5.slotRole).toBe('rare_or_mythic');
      expect(['rare', 'mythic']).toContain(slot5.card.rarity);
      expect(slot5.frameTreatment).toBe('standard');
      expect(slot5.isGildedFoil).toBe(false);

      // Slot 6: Guaranteed Bonus (Borderless, Showcase, or Gilded Foil)
      const slot6 = pack[6];
      expect(slot6.slotRole).toBe('bonus');
      expect(slot6.frameTreatment !== 'standard' || slot6.isGildedFoil).toBe(true);

      // Optional Slot 7: Double-Hit
      if (pack.length === 8) {
        const slot7 = pack[7];
        expect(slot7.slotRole).toBe('double_hit');
        expect(['rare', 'mythic']).toContain(slot7.card.rarity);
        expect(['borderless', 'showcase']).toContain(slot7.frameTreatment);
        expect(slot7.isGildedFoil).toBe(true);
        expect(getCardEscalationTier(slot7)).toBe('mythic_bonus');
      }
    }
  });

  it('matches expected Monte Carlo weights across 2,000 seeded packs', () => {
    const rng = createSeededRng(1337);
    const total = 2000;
    let mythicSlot5 = 0;
    let doubleHits = 0;
    let borderlessBonus = 0;
    let showcaseBonus = 0;
    let gildedFoilBonus = 0;

    for (let i = 0; i < total; i++) {
      const pack = generatePack({ packId: `mc-${i}`, rng });
      if (pack[5].card.rarity === 'mythic') mythicSlot5++;
      if (pack.length === 8) doubleHits++;
      if (pack[6].isGildedFoil) {
        gildedFoilBonus++;
      } else if (pack[6].frameTreatment === 'borderless') {
        borderlessBonus++;
      } else if (pack[6].frameTreatment === 'showcase') {
        showcaseBonus++;
      }
    }

    expect(mythicSlot5 / total).toBeGreaterThan(0.16);
    expect(mythicSlot5 / total).toBeLessThan(0.24);

    expect(doubleHits / total).toBeGreaterThan(0.11);
    expect(doubleHits / total).toBeLessThan(0.19);

    expect(borderlessBonus / total).toBeGreaterThan(0.35);
    expect(borderlessBonus / total).toBeLessThan(0.45);

    expect(showcaseBonus / total).toBeGreaterThan(0.3);
    expect(showcaseBonus / total).toBeLessThan(0.4);

    expect(gildedFoilBonus / total).toBeGreaterThan(0.2);
    expect(gildedFoilBonus / total).toBeLessThan(0.3);
  });

  it('honors every debug pack override deterministically', () => {
    const rng = createSeededRng(99);

    const standard = generatePack({ override: 'standard', rng });
    expect(standard).toHaveLength(7);
    expect(standard[5].card.rarity).toBe('rare');

    const mythicClimax = generatePack({ override: 'mythic_climax', rng });
    expect(mythicClimax[5].card.rarity).toBe('mythic');
    expect(mythicClimax[6].card.rarity).toBe('mythic');
    expect(mythicClimax[6].isGildedFoil).toBe(true);
    expect(['borderless', 'showcase']).toContain(mythicClimax[6].frameTreatment);

    const borderless = generatePack({ override: 'borderless_bonus', rng });
    expect(borderless[6].frameTreatment).toBe('borderless');
    expect(['rare', 'mythic']).toContain(borderless[6].card.rarity);

    const showcase = generatePack({ override: 'grimoire_showcase', rng });
    expect(showcase[6].frameTreatment).toBe('showcase');
    expect(['rare', 'mythic']).toContain(showcase[6].card.rarity);

    const gilded = generatePack({ override: 'gilded_foil', rng });
    expect(gilded[6].isGildedFoil).toBe(true);
    expect(['rare', 'mythic']).toContain(gilded[6].card.rarity);

    const doubleHit = generatePack({ override: 'double_hit', rng });
    expect(doubleHit).toHaveLength(8);
    expect(doubleHit[7].slotRole).toBe('double_hit');
    expect(doubleHit[7].isGildedFoil).toBe(true);
    expect(['borderless', 'showcase']).toContain(doubleHit[7].frameTreatment);
    expect(['rare', 'mythic']).toContain(doubleHit[7].card.rarity);
  });
});

describe('getCardEscalationTier', () => {
  it('maps rarity and treatment combinations to progressive tiers', () => {
    const common = MOCK_SET.find((c) => c.rarity === 'common')!;
    const uncommon = MOCK_SET.find((c) => c.rarity === 'uncommon')!;
    const rare = MOCK_SET.find((c) => c.rarity === 'rare')!;
    const mythic = MOCK_SET.find((c) => c.rarity === 'mythic')!;

    expect(
      getCardEscalationTier({
        instanceId: '1',
        card: common,
        slotIndex: 0,
        slotRole: 'common',
        frameTreatment: 'standard',
        isGildedFoil: false,
      }),
    ).toBe('common');

    expect(
      getCardEscalationTier({
        instanceId: '2',
        card: uncommon,
        slotIndex: 3,
        slotRole: 'uncommon',
        frameTreatment: 'standard',
        isGildedFoil: false,
      }),
    ).toBe('uncommon');

    expect(
      getCardEscalationTier({
        instanceId: '3',
        card: rare,
        slotIndex: 5,
        slotRole: 'rare_or_mythic',
        frameTreatment: 'standard',
        isGildedFoil: false,
      }),
    ).toBe('rare');

    expect(
      getCardEscalationTier({
        instanceId: '4',
        card: uncommon,
        slotIndex: 6,
        slotRole: 'bonus',
        frameTreatment: 'showcase',
        isGildedFoil: false,
      }),
    ).toBe('rare');

    expect(
      getCardEscalationTier({
        instanceId: '5',
        card: rare,
        slotIndex: 6,
        slotRole: 'bonus',
        frameTreatment: 'borderless',
        isGildedFoil: false,
      }),
    ).toBe('mythic_bonus');

    expect(
      getCardEscalationTier({
        instanceId: '6',
        card: mythic,
        slotIndex: 5,
        slotRole: 'rare_or_mythic',
        frameTreatment: 'standard',
        isGildedFoil: false,
      }),
    ).toBe('mythic_bonus');
  });
});
