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
    for (const card of highRarity) {
      expect(card.altArtId, `Missing altArtId on ${card.id}`).toBeTruthy();
    }

    const withAltArt = MOCK_SET.filter((c) => Boolean(c.altArtId));
    expect(withAltArt).toHaveLength(13);
    const altIds = new Set<string>();
    for (const card of withAltArt) {
      expect(card.altArtId! in ASSET_MANIFEST.textures, `Missing manifest key ${card.altArtId}`).toBe(true);
      expect(card.supportsBorderless, `Expected supportsBorderless on ${card.id}`).toBe(true);
      expect(card.supportsShowcase, `Expected supportsShowcase on ${card.id}`).toBe(true);
      altIds.add(card.altArtId!);
    }
    expect(altIds.size).toBe(13);
  });
});

describe('generatePack', () => {
  it('generates randomized packs with 3C, 2U, 1R/M, 1 Bonus and pulled-order spreadIndex slots', () => {
    const rng = createSeededRng(42);
    for (let i = 0; i < 40; i++) {
      const pack = generatePack({ packId: `test-${i}`, rng });
      expect(pack.length === 7 || pack.length === 8).toBe(true);

      // Verify sequential flip-order slotIndex matches pulled-order spreadIndex
      pack.forEach((entry, idx) => {
        expect(entry.slotIndex).toBe(idx);
        expect(entry.spreadIndex).toBe(idx);
      });
      const spreadSet = new Set(pack.map((c) => c.spreadIndex));
      expect(spreadSet.size).toBe(pack.length);

      // 3 distinct Commons, standard, non-foil
      const commons = pack.filter((c) => c.slotRole === 'common');
      expect(commons).toHaveLength(3);
      commons.forEach((c) => {
        expect(c.card.rarity).toBe('common');
        expect(c.frameTreatment).toBe('standard');
        expect(c.isGildedFoil).toBe(false);
      });
      expect(new Set(commons.map((c) => c.card.id)).size).toBe(3);

      // 2 distinct Uncommons, standard, non-foil
      const uncommons = pack.filter((c) => c.slotRole === 'uncommon');
      expect(uncommons).toHaveLength(2);
      uncommons.forEach((c) => {
        expect(c.card.rarity).toBe('uncommon');
        expect(c.frameTreatment).toBe('standard');
        expect(c.isGildedFoil).toBe(false);
      });
      expect(new Set(uncommons.map((c) => c.card.id)).size).toBe(2);

      // 1 Rare or Mythic, standard, non-foil
      const hero = pack.find((c) => c.slotRole === 'rare_or_mythic')!;
      expect(hero).toBeDefined();
      expect(['rare', 'mythic']).toContain(hero.card.rarity);
      expect(hero.frameTreatment).toBe('standard');
      expect(hero.isGildedFoil).toBe(false);

      // 1 Guaranteed Bonus (Borderless, Showcase, or Gilded Foil)
      const bonus = pack.find((c) => c.slotRole === 'bonus')!;
      expect(bonus).toBeDefined();
      expect(bonus.frameTreatment !== 'standard' || bonus.isGildedFoil).toBe(true);

      // Optional Double-Hit
      const doubleHit = pack.find((c) => c.slotRole === 'double_hit');
      if (pack.length === 8) {
        expect(doubleHit).toBeDefined();
        expect(['rare', 'mythic']).toContain(doubleHit!.card.rarity);
        expect(['borderless', 'showcase']).toContain(doubleHit!.frameTreatment);
        expect(doubleHit!.isGildedFoil).toBe(true);
        expect(getCardEscalationTier(doubleHit!)).toBe('mythic_bonus');
      } else {
        expect(doubleHit).toBeUndefined();
      }
    }
  });

  it('shuffles rare_or_mythic and bonus across early, middle, and late pull positions', () => {
    const rng = createSeededRng(777);
    const heroBuckets = { early: 0, mid: 0, late: 0 };
    const bonusBuckets = { early: 0, mid: 0, late: 0 };

    for (let i = 0; i < 200; i++) {
      const pack = generatePack({ packId: `shuffle-${i}`, rng });
      const heroIdx = pack.find((c) => c.slotRole === 'rare_or_mythic')!.slotIndex;
      const bonusIdx = pack.find((c) => c.slotRole === 'bonus')!.slotIndex;

      if (heroIdx <= 2) heroBuckets.early++;
      else if (heroIdx <= 4) heroBuckets.mid++;
      else heroBuckets.late++;

      if (bonusIdx <= 2) bonusBuckets.early++;
      else if (bonusIdx <= 4) bonusBuckets.mid++;
      else bonusBuckets.late++;
    }

    expect(heroBuckets.early).toBeGreaterThan(25);
    expect(heroBuckets.mid).toBeGreaterThan(20);
    expect(heroBuckets.late).toBeGreaterThan(25);

    expect(bonusBuckets.early).toBeGreaterThan(25);
    expect(bonusBuckets.mid).toBeGreaterThan(20);
    expect(bonusBuckets.late).toBeGreaterThan(25);
  });

  it('matches expected Monte Carlo weights across 2,000 seeded packs', () => {
    const rng = createSeededRng(1337);
    const total = 2000;
    let mythicSlot = 0;
    let doubleHits = 0;
    let borderlessBonus = 0;
    let showcaseBonus = 0;
    let gildedFoilBonus = 0;

    for (let i = 0; i < total; i++) {
      const pack = generatePack({ packId: `mc-${i}`, rng });
      const hero = pack.find((c) => c.slotRole === 'rare_or_mythic')!;
      const bonus = pack.find((c) => c.slotRole === 'bonus')!;

      if (hero.card.rarity === 'mythic') mythicSlot++;
      if (pack.length === 8) doubleHits++;
      if (bonus.isGildedFoil) {
        gildedFoilBonus++;
      } else if (bonus.frameTreatment === 'borderless') {
        borderlessBonus++;
      } else if (bonus.frameTreatment === 'showcase') {
        showcaseBonus++;
      }
    }

    expect(mythicSlot / total).toBeGreaterThan(0.16);
    expect(mythicSlot / total).toBeLessThan(0.24);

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
    expect(standard.find((c) => c.slotRole === 'rare_or_mythic')!.card.rarity).toBe('rare');

    const mythicClimax = generatePack({ override: 'mythic_climax', rng });
    expect(mythicClimax.find((c) => c.slotRole === 'rare_or_mythic')!.card.rarity).toBe('mythic');
    const mythicBonus = mythicClimax.find((c) => c.slotRole === 'bonus')!;
    expect(mythicBonus.card.rarity).toBe('mythic');
    expect(mythicBonus.isGildedFoil).toBe(true);
    expect(['borderless', 'showcase']).toContain(mythicBonus.frameTreatment);

    const borderless = generatePack({ override: 'borderless_bonus', rng });
    const borderlessSlot = borderless.find((c) => c.slotRole === 'bonus')!;
    expect(borderlessSlot.frameTreatment).toBe('borderless');
    expect(['rare', 'mythic']).toContain(borderlessSlot.card.rarity);

    const showcase = generatePack({ override: 'grimoire_showcase', rng });
    const showcaseSlot = showcase.find((c) => c.slotRole === 'bonus')!;
    expect(showcaseSlot.frameTreatment).toBe('showcase');
    expect(['rare', 'mythic']).toContain(showcaseSlot.card.rarity);

    const gilded = generatePack({ override: 'gilded_foil', rng });
    const gildedSlot = gilded.find((c) => c.slotRole === 'bonus')!;
    expect(gildedSlot.isGildedFoil).toBe(true);
    expect(['rare', 'mythic']).toContain(gildedSlot.card.rarity);

    const doubleHit = generatePack({ override: 'double_hit', rng });
    expect(doubleHit).toHaveLength(8);
    const dhSlot = doubleHit.find((c) => c.slotRole === 'double_hit')!;
    expect(dhSlot.isGildedFoil).toBe(true);
    expect(['borderless', 'showcase']).toContain(dhSlot.frameTreatment);
    expect(['rare', 'mythic']).toContain(dhSlot.card.rarity);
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
        spreadIndex: 0,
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
        spreadIndex: 3,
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
        spreadIndex: 5,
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
        spreadIndex: 6,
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
        spreadIndex: 6,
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
        spreadIndex: 5,
        slotRole: 'rare_or_mythic',
        frameTreatment: 'standard',
        isGildedFoil: false,
      }),
    ).toBe('mythic_bonus');
  });
});
