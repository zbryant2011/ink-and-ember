import { describe, expect, it } from 'vitest';
import { ASSET_MANIFEST } from '../src/assets/assetManifest';
import {
  ALL_CARDS_BY_ID,
  CORE_BOX_NEW_CARDS,
  HOME_HEARTHS,
  TIER1_FOUNDATIONS,
  TOKEN_CARDS,
} from '../src/data/coreBoxCards';
import { MOCK_SET } from '../src/data/mockSet';
import { PROTAGONIST_CARDS, STARTER_DECKS, validateStarterDeck } from '../src/data/starterDecks';
import { FRONTIER_DOMAINS, getCardCategory, getEmberCost } from '../src/data/types';

describe('Core Box cards & 4 Starter Decks integrity', () => {
  it('contains all 52 MOCK_SET cards, 6 Hearths, 8 Foundations, 57 new designs, and 3 tokens', () => {
    expect(MOCK_SET).toHaveLength(52);
    expect(HOME_HEARTHS).toHaveLength(6);
    expect(TIER1_FOUNDATIONS).toHaveLength(8);
    expect(CORE_BOX_NEW_CARDS).toHaveLength(57);
    expect(TOKEN_CARDS).toHaveLength(3);
    expect(PROTAGONIST_CARDS).toHaveLength(6);
    expect(ALL_CARDS_BY_ID.size).toBe(52 + 6 + 8 + 57 + 3);
  });

  it('maps 73 of 74 Core Box cards/tokens to painted plates (retaining card_placeholder only for 087), wires 9 alt-arts, and reflects v1.6 renames', () => {
    const coreCards = [...HOME_HEARTHS, ...TIER1_FOUNDATIONS, ...CORE_BOX_NEW_CARDS, ...TOKEN_CARDS];
    const placeholders = coreCards.filter((c) => c.artId === 'card_placeholder');
    expect(placeholders.map((c) => c.id)).toEqual(['cb-veiled-border-broker']);

    const coreAltCards = coreCards.filter((c) => Boolean(c.altArtId));
    expect(coreAltCards.map((c) => c.altArtId).sort()).toEqual([
      'card_alt_063',
      'card_alt_073',
      'card_alt_075',
      'card_alt_081',
      'card_alt_083',
      'card_alt_084',
      'card_alt_094',
      'card_alt_101',
      'card_alt_109',
    ]);
    for (const card of coreAltCards) {
      expect(card.altArtId! in ASSET_MANIFEST.textures, `Missing ${card.altArtId}`).toBe(true);
      expect(card.supportsBorderless).toBe(true);
      expect(card.supportsShowcase).toBe(true);
    }

    const allNames = new Set([
      ...MOCK_SET.map((c) => c.name),
      ...coreCards.map((c) => c.name),
    ]);
    for (const expectedName of [
      'Kellen, Ridge Road Tinker',
      'Kilnspire Crucible',
      'Hall of Living Words',
      'Sunspire Aerie',
      'Garrick, Rimgate Marshal',
      'Maeve, Bellward Prelate',
      'Sootcrowned Ashmother',
      'Briarhound',
      'Timberline Stag',
      'Saltiron Battering Ram',
    ]) {
      expect(allNames.has(expectedName), `Missing v1.6 renamed card: ${expectedName}`).toBe(true);
    }
    expect(STARTER_DECKS.find((d) => d.id === 'deck-2-smelter-cinder-veil')?.name).toBe(
      "Kethra's Smelter & Soot",
    );

    for (const card of coreCards) {
      expect(card.artId in ASSET_MANIFEST.textures, `Missing artId ${card.artId} on ${card.id}`).toBe(true);
      expect(FRONTIER_DOMAINS).toContain(card.domain);
      expect(card.rulesText?.trim().length, `Missing rulesText on ${card.id}`).toBeGreaterThan(0);
      expect(getEmberCost(card)).toBe(card.essenceCost);

      const cat = getCardCategory(card);
      if (cat === 'Hearth') {
        expect(card.stability).toBeGreaterThanOrEqual(22);
        expect(card.stability).toBeLessThanOrEqual(25);
      } else if (cat === 'Landmark') {
        expect(card.durability, `Missing durability on ${card.id}`).toBeGreaterThan(0);
      } else if (cat === 'Unit' || cat === 'Hero') {
        expect(card.power, `Missing power on ${card.id}`).toBeGreaterThanOrEqual(0);
        expect(card.resolve, `Missing resolve on ${card.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('validates all 4 Starter Decks (40 cards, 30 unique titles, 16/14/10 domain split, copy limits)', () => {
    expect(STARTER_DECKS).toHaveLength(4);
    for (const deck of STARTER_DECKS) {
      const result = validateStarterDeck(deck);
      expect(result.errors, `${deck.name} failed validation: ${result.errors.join('; ')}`).toEqual([]);
      expect(result.valid).toBe(true);
      expect(result.totalCards).toBe(40);
      expect(result.uniqueTitles).toBe(30);
      expect(result.domainCounts[deck.primaryDomain]).toBe(16);
      expect(result.domainCounts[deck.secondaryDomain]).toBe(14);
      expect(result.domainCounts.Neutral).toBe(10);
      expect(result.rarityCounts).toEqual(
        deck.id === 'deck-4-living-folio-sanctuary'
          ? {
              // 2x 021 Charter of the Open Road preserves its Uncommon rarity in Set 01 MOCK_SET
              common: 18,
              uncommon: 12,
              rare: 8,
              mythic: 2,
            }
          : {
              common: 20,
              uncommon: 10,
              rare: 8,
              mythic: 2,
            },
      );
    }
  });
});
