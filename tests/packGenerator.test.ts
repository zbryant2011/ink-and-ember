import { describe, expect, it } from 'vitest';
import { ASSET_MANIFEST } from '../src/assets/assetManifest';
import { CORE_BOX_ALL_NON_SET_CARDS } from '../src/data/coreBoxCards';
import { generatePack, MOCK_SET } from '../src/data/mockSet';
import { formatFlavorQuote, FRONTIER_DOMAINS, getCardCategory, getCardEscalationTier, getCardGuildCircle } from '../src/data/types';
import { getCardArtKey } from '../src/render/cardCanvasRenderer';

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
  it('contains 52 unique unified initial set cards with expected rarity counts, alt-art/hero-art mappings, and zero orphan card textures', () => {
    expect(MOCK_SET).toHaveLength(52);
    const ids = new Set(MOCK_SET.map((c) => c.id));
    expect(ids.size).toBe(52);

    const artIds = new Set(MOCK_SET.map((c) => c.artId));
    expect(artIds.size).toBe(52);
    const referencedTextures = new Set<string>();
    MOCK_SET.forEach((card, index) => {
      expect(card.artId in ASSET_MANIFEST.textures, `Missing manifest key ${card.artId}`).toBe(true);
      referencedTextures.add(card.artId);
      const expectedSetNumber = `${String(index + 1).padStart(3, '0')}/052`;
      expect(card.setNumber).toBe(expectedSetNumber);
      expect(card.setNumber).toMatch(/^\d{3}\/052$/);
      expect(card.rulesText?.trim().length, `Missing rulesText on ${card.id}`).toBeGreaterThan(0);
      expect(FRONTIER_DOMAINS).toContain(card.domain);
      expect(card.emberCost).toBe(card.essenceCost);
      const cat = getCardCategory(card);
      if (cat === 'Unit' || cat === 'Hero') {
        expect(card.power, `Missing power on ${card.id}`).toBeGreaterThanOrEqual(0);
        expect(card.resolve, `Missing resolve on ${card.id}`).toBeGreaterThan(0);
      } else if (cat === 'Landmark') {
        expect(card.durability, `Missing durability on ${card.id}`).toBeGreaterThan(0);
      }
      expect(card.flavorText.trim().length, `Missing flavorText on ${card.id}`).toBeGreaterThan(0);

      const suffix = card.typeLine.split('—').pop()?.trim();
      expect(getCardGuildCircle(card), `Circle mismatch on ${card.id}`).toBe(suffix);
    });

    expect(MOCK_SET.filter((c) => c.rarity === 'common')).toHaveLength(17);
    expect(MOCK_SET.filter((c) => c.rarity === 'uncommon')).toHaveLength(14);
    expect(MOCK_SET.filter((c) => c.rarity === 'rare')).toHaveLength(13);
    expect(MOCK_SET.filter((c) => c.rarity === 'mythic')).toHaveLength(8);

    const highRarity = MOCK_SET.filter((c) => c.rarity === 'rare' || c.rarity === 'mythic');
    expect(highRarity).toHaveLength(21);
    for (const card of highRarity) {
      expect(card.supportsBorderless, `Expected supportsBorderless on ${card.id}`).toBe(true);
      expect(card.supportsShowcase, `Expected supportsShowcase on ${card.id}`).toBe(true);
    }

    const withAltArt = MOCK_SET.filter((c) => Boolean(c.altArtId));
    expect(withAltArt).toHaveLength(27);
    const altIds = new Set<string>();
    for (const card of withAltArt) {
      expect(card.altArtId! in ASSET_MANIFEST.textures, `Missing manifest key ${card.altArtId}`).toBe(true);
      expect(card.supportsBorderless, `Expected supportsBorderless on ${card.id}`).toBe(true);
      expect(card.supportsShowcase, `Expected supportsShowcase on ${card.id}`).toBe(true);
      altIds.add(card.altArtId!);
      referencedTextures.add(card.altArtId!);
    }
    expect(altIds.size).toBe(27);

    const withBorderlessArt = MOCK_SET.filter((c) => Boolean(c.borderlessArtId));
    expect(withBorderlessArt).toHaveLength(1);
    expect(withBorderlessArt[0].id).toBe('solenne-and-kestrel');
    expect(withBorderlessArt[0].borderlessArtId).toBe('card_alt_030_2');
    for (const card of withBorderlessArt) {
      expect(
        card.borderlessArtId! in ASSET_MANIFEST.textures,
        `Missing manifest key ${card.borderlessArtId}`,
      ).toBe(true);
      referencedTextures.add(card.borderlessArtId!);
    }

    const withHeroArt = MOCK_SET.filter((c) => Boolean(c.heroArtId));
    expect(withHeroArt).toHaveLength(3);
    expect(withHeroArt.map((c) => c.id)).toEqual([
      'solenne-and-kestrel',
      'solenne-wind-rider',
      'kestrel-sun-hawk',
    ]);
    const heroIds = new Set<string>();
    for (const card of withHeroArt) {
      expect(card.heroArtId! in ASSET_MANIFEST.textures, `Missing manifest key ${card.heroArtId}`).toBe(true);
      heroIds.add(card.heroArtId!);
      referencedTextures.add(card.heroArtId!);
    }
    expect(heroIds.size).toBe(3);

    for (const card of CORE_BOX_ALL_NON_SET_CARDS) {
      expect(card.artId in ASSET_MANIFEST.textures, `Missing Core Box key ${card.artId}`).toBe(true);
      referencedTextures.add(card.artId);
      if (card.altArtId) {
        expect(card.altArtId in ASSET_MANIFEST.textures, `Missing Core Box alt key ${card.altArtId}`).toBe(true);
        referencedTextures.add(card.altArtId);
      }
    }

    const manifestCardKeys = Object.keys(ASSET_MANIFEST.textures).filter(
      (k) =>
        k.startsWith('card_art_') ||
        k.startsWith('card_alt_') ||
        k.startsWith('card_hero_') ||
        k.startsWith('hearth_art_') ||
        k.startsWith('found_art_') ||
        k.startsWith('tok_art_'),
    );
    for (const key of manifestCardKeys) {
      expect(referencedTextures.has(key), `Orphaned card texture in manifest: ${key}`).toBe(true);
    }
  });

  it('routes getCardArtKey cleanly across standard, showcase, borderless, and hero treatments for the Hero Suite', () => {
    const duo = MOCK_SET.find((c) => c.id === 'solenne-and-kestrel')!;
    const solenne = MOCK_SET.find((c) => c.id === 'solenne-wind-rider')!;
    const kestrel = MOCK_SET.find((c) => c.id === 'kestrel-sun-hawk')!;

    expect(getCardArtKey(duo, 'standard')).toBe('card_art_030');
    expect(getCardArtKey(duo, 'showcase')).toBe('card_alt_030');
    expect(getCardArtKey(duo, 'borderless')).toBe('card_alt_030_2');
    expect(getCardArtKey(duo, 'hero')).toBe('card_hero_030');

    expect(getCardArtKey(solenne, 'standard')).toBe('card_art_051');
    expect(getCardArtKey(solenne, 'showcase')).toBe('card_alt_051');
    expect(getCardArtKey(solenne, 'borderless')).toBe('card_alt_051');
    expect(getCardArtKey(solenne, 'hero')).toBe('card_hero_051');

    expect(getCardArtKey(kestrel, 'standard')).toBe('card_art_052');
    expect(getCardArtKey(kestrel, 'showcase')).toBe('card_hero_052');
    expect(getCardArtKey(kestrel, 'borderless')).toBe('card_hero_052');
    expect(getCardArtKey(kestrel, 'hero')).toBe('card_hero_052');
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
        expect(['borderless', 'showcase', 'hero']).toContain(doubleHit!.frameTreatment);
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
    let heroDrops = 0;

    for (let i = 0; i < total; i++) {
      const pack = generatePack({ packId: `mc-${i}`, rng });
      const hero = pack.find((c) => c.slotRole === 'rare_or_mythic')!;
      const bonus = pack.find((c) => c.slotRole === 'bonus')!;
      const doubleHit = pack.find((c) => c.slotRole === 'double_hit');

      if (hero.card.rarity === 'mythic') mythicSlot++;
      if (pack.length === 8) doubleHits++;
      if (bonus.frameTreatment === 'hero') heroDrops++;
      if (doubleHit?.frameTreatment === 'hero') heroDrops++;
      if (bonus.isGildedFoil) {
        gildedFoilBonus++;
      } else if (bonus.frameTreatment === 'borderless' || bonus.frameTreatment === 'hero') {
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

    expect(heroDrops).toBeGreaterThan(10);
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
    expect(['borderless', 'showcase', 'hero']).toContain(mythicBonus.frameTreatment);

    const borderless = generatePack({ override: 'borderless_bonus', rng });
    const borderlessSlot = borderless.find((c) => c.slotRole === 'bonus')!;
    expect(borderlessSlot.frameTreatment).toBe('borderless');
    expect(['rare', 'mythic']).toContain(borderlessSlot.card.rarity);

    const showcase = generatePack({ override: 'grimoire_showcase', rng });
    const showcaseSlot = showcase.find((c) => c.slotRole === 'bonus')!;
    expect(showcaseSlot.frameTreatment).toBe('showcase');
    expect(['rare', 'mythic']).toContain(showcaseSlot.card.rarity);

    const heroPortrait = generatePack({ override: 'hero_portrait', rng });
    const heroSlot = heroPortrait.find((c) => c.slotRole === 'bonus')!;
    expect(heroSlot.frameTreatment).toBe('hero');
    expect(heroSlot.card.rarity).toBe('mythic');
    expect(Boolean(heroSlot.card.heroArtId)).toBe(true);

    const gilded = generatePack({ override: 'gilded_foil', rng });
    const gildedSlot = gilded.find((c) => c.slotRole === 'bonus')!;
    expect(gildedSlot.isGildedFoil).toBe(true);
    expect(['rare', 'mythic']).toContain(gildedSlot.card.rarity);

    const doubleHit = generatePack({ override: 'double_hit', rng });
    expect(doubleHit).toHaveLength(8);
    const dhSlot = doubleHit.find((c) => c.slotRole === 'double_hit')!;
    expect(dhSlot.isGildedFoil).toBe(true);
    expect(['borderless', 'showcase', 'hero']).toContain(dhSlot.frameTreatment);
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

    expect(
      getCardEscalationTier({
        instanceId: '7',
        card: common,
        slotIndex: 6,
        spreadIndex: 6,
        slotRole: 'bonus',
        frameTreatment: 'hero',
        isGildedFoil: false,
      }),
    ).toBe('mythic_bonus');
  });
});

describe('formatFlavorQuote', () => {
  it('wraps plain flavor text in curly quotes without double-quoting pre-quoted strings', () => {
    expect(formatFlavorQuote('A quiet ember lasts the night.')).toBe('“A quiet ember lasts the night.”');
    expect(formatFlavorQuote('  “Already quoted.”  ')).toBe('“Already quoted.”');
    expect(formatFlavorQuote('"Straight quotes too."')).toBe('“Straight quotes too.”');

    const tomas = MOCK_SET.find((c) => c.id === 'tomas-hearth-keep')!;
    const solenne = MOCK_SET.find((c) => c.id === 'solenne-and-kestrel')!;
    expect(tomas).toBeDefined();
    expect(solenne).toBeDefined();

    for (const card of MOCK_SET) {
      const formatted = formatFlavorQuote(card.flavorText);
      expect(formatted.startsWith('“')).toBe(true);
      expect(formatted.endsWith('”')).toBe(true);
      expect(formatted.startsWith('““'), `Double opening quote on ${card.id}`).toBe(false);
      expect(formatted.endsWith('””'), `Double closing quote on ${card.id}`).toBe(false);
    }
  });
});
