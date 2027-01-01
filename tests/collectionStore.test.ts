import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MOCK_SET } from '../src/data/mockSet';
import { getCardGuildCircle, type CardFrameTreatment, type PackCardInstance } from '../src/data/types';
import {
  buildBinderSlots,
  COLLECTION_STORAGE_KEY,
  getCardCollectionSummary,
  getCollectionStats,
  getVariantPrestigeScore,
  loadCollectionFromStorage,
  makeVariantKey,
  useCollectionStore,
} from '../src/state/collectionStore';
import { usePackStore } from '../src/state/packStore';

function makeMockStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (idx: number) => Array.from(map.keys())[idx] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, val: string) => {
      map.set(key, val);
    },
  };
}

function makePull(
  cardIndex: number,
  frameTreatment: CardFrameTreatment = 'standard',
  isGildedFoil = false,
): PackCardInstance {
  return {
    instanceId: `inst-${cardIndex}-${frameTreatment}-${isGildedFoil}`,
    card: MOCK_SET[cardIndex],
    slotIndex: 0,
    spreadIndex: 0,
    slotRole: 'common',
    frameTreatment,
    isGildedFoil,
  };
}

describe('collectionStore & binder helpers', () => {
  const originalWindow = (globalThis as unknown as { window?: unknown }).window;

  beforeEach(() => {
    const storage = makeMockStorage();
    (globalThis as unknown as { window: unknown }).window = { localStorage: storage };
    useCollectionStore.getState().clearCollection();
    usePackStore.getState().forceResetBox();
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window: unknown }).window = originalWindow;
    }
  });

  it('records pulled cards, deduplicates variants, tracks unseen cards, and computes stats', () => {
    const store = useCollectionStore.getState();

    // First pull of Maren (standard)
    const r1 = store.recordPulledCard(makePull(1, 'standard', false), 1000);
    expect(r1).toEqual({ isNewCard: true, isNewVariant: true });

    // Duplicate pull of Maren (standard)
    const r2 = store.recordPulledCard(makePull(1, 'standard', false), 2000);
    expect(r2).toEqual({ isNewCard: false, isNewVariant: false });

    // Alt-art pull of Maren (borderless foil)
    const r3 = store.recordPulledCard(makePull(1, 'borderless', true), 3000);
    expect(r3).toEqual({ isNewCard: false, isNewVariant: true });

    const state = useCollectionStore.getState();
    expect(state.totalCardsPulled).toBe(3);
    expect(state.unseenCardIds).toEqual([MOCK_SET[1].id]);

    const summary = getCardCollectionSummary(state.variants, MOCK_SET[1].id);
    expect(summary.owned).toBe(true);
    expect(summary.totalCount).toBe(3);
    expect(summary.ownedVariants).toHaveLength(2);
    expect(summary.hasAltArt).toBe(true);
    expect(summary.hasFoil).toBe(true);
    // Borderless foil outranks standard matte
    expect(summary.bestVariant?.frameTreatment).toBe('borderless');
    expect(summary.bestVariant?.isGildedFoil).toBe(true);

    const stats = getCollectionStats(state.variants);
    expect(stats.uniqueCardsOwned).toBe(1);
    expect(stats.totalSetCards).toBe(52);
    expect(stats.totalCopies).toBe(3);
    expect(stats.uniqueAltArtsOwned).toBe(1);
    expect(stats.totalDedicatedAltArts).toBe(27);
    expect(stats.totalFoilVariantsOwned).toBe(1);

    state.markCardSeen(MOCK_SET[1].id);
    expect(useCollectionStore.getState().unseenCardIds).toEqual([]);
  });

  it('ranks variant prestige accurately', () => {
    const std = getVariantPrestigeScore({ frameTreatment: 'standard', isGildedFoil: false });
    const stdFoil = getVariantPrestigeScore({ frameTreatment: 'standard', isGildedFoil: true });
    const showcase = getVariantPrestigeScore({ frameTreatment: 'showcase', isGildedFoil: false });
    const borderless = getVariantPrestigeScore({ frameTreatment: 'borderless', isGildedFoil: false });
    const showcaseFoil = getVariantPrestigeScore({ frameTreatment: 'showcase', isGildedFoil: true });
    const borderlessFoil = getVariantPrestigeScore({ frameTreatment: 'borderless', isGildedFoil: true });
    const hero = getVariantPrestigeScore({ frameTreatment: 'hero', isGildedFoil: false });
    const heroFoil = getVariantPrestigeScore({ frameTreatment: 'hero', isGildedFoil: true });

    expect(stdFoil).toBeGreaterThan(std);
    expect(showcase).toBeGreaterThan(stdFoil);
    expect(borderless).toBeGreaterThan(showcase);
    expect(showcaseFoil).toBeGreaterThan(borderless);
    expect(borderlessFoil).toBeGreaterThan(showcaseFoil);
    expect(hero).toBeGreaterThan(borderlessFoil);
    expect(heroFoil).toBeGreaterThan(hero);
  });

  it('builds Master Folio and Owned Copies binder slots across tabs and Guild Circles', () => {
    useCollectionStore.getState().recordPulledCard(makePull(1, 'standard', false)); // 002 Maren Herbalist Common
    useCollectionStore.getState().recordPulledCard(makePull(1, 'borderless', true)); // 002 Maren alt
    useCollectionStore.getState().recordPulledCard(makePull(27, 'showcase', false)); // 028 Aurelia Scribe Mythic

    const st = useCollectionStore.getState();

    // Master all = 52 slots, 2 owned, 50 empty
    const masterAll = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'master',
      tab: 'all',
      circle: 'all',
    });
    expect(masterAll).toHaveLength(52);
    expect(masterAll.filter((s) => s.kind === 'owned')).toHaveLength(2);
    expect(masterAll.filter((s) => s.kind === 'empty')).toHaveLength(50);

    // Master special = 27 dedicated chase slots (Maren & Aurelia filled)
    const masterSpecial = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'master',
      tab: 'special',
      circle: 'all',
    });
    expect(masterSpecial).toHaveLength(27);
    expect(masterSpecial.filter((s) => s.kind === 'owned')).toHaveLength(2);
    expect(masterSpecial.every((s) => s.isSpecialChase)).toBe(true);

    // Master faction filters for expanded frontier factions & Wayfarer Hero Suite
    const wayfarerIds = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'master',
      tab: 'all',
      circle: 'Wayfarer',
    }).map((s) => s.card.id);
    expect(wayfarerIds).toEqual(
      expect.arrayContaining(['solenne-and-kestrel', 'solenne-wind-rider', 'kestrel-sun-hawk']),
    );
    expect(
      buildBinderSlots({ variants: st.variants, unseenCardIds: st.unseenCardIds, viewMode: 'master', tab: 'all', circle: 'Kilnspire' }),
    ).toHaveLength(3);
    expect(
      buildBinderSlots({ variants: st.variants, unseenCardIds: st.unseenCardIds, viewMode: 'master', tab: 'all', circle: 'Freebooter' }),
    ).toHaveLength(2);
    expect(
      buildBinderSlots({ variants: st.variants, unseenCardIds: st.unseenCardIds, viewMode: 'master', tab: 'all', circle: 'Wild' }),
    ).toHaveLength(9);
    expect(
      buildBinderSlots({ variants: st.variants, unseenCardIds: st.unseenCardIds, viewMode: 'master', tab: 'all', circle: 'Subterfuge' }),
    ).toHaveLength(2);

    // Owned Copies all = 3 separate variant sleeves
    const ownedAll = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'collected',
      tab: 'all',
      circle: 'all',
    });
    expect(ownedAll).toHaveLength(3);

    // Owned Copies filtered to Scribe circle = only Aurelia
    const ownedScribe = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'collected',
      tab: 'all',
      circle: 'Scribe',
    });
    expect(ownedScribe).toHaveLength(1);
    expect(getCardGuildCircle(ownedScribe[0].card)).toBe('Scribe');

    // Owned Copies special tab = Maren borderless foil + Aurelia showcase
    const ownedSpecial = buildBinderSlots({
      variants: st.variants,
      unseenCardIds: st.unseenCardIds,
      viewMode: 'collected',
      tab: 'special',
      circle: 'all',
    });
    expect(ownedSpecial).toHaveLength(2);
  });

  it('hooks packStore.commitCardFlip and markCardLanded into collectionStore automatically', () => {
    const packStore = usePackStore.getState();
    packStore.openBox();
    packStore.completeBoxOpening();
    expect(usePackStore.getState().commitPackToCenter()).toBe(true);
    expect(usePackStore.getState().completeTear()).toBe(true);

    const cards = usePackStore.getState().activeCards;
    for (const card of cards) {
      expect(usePackStore.getState().commitCardFlip(card.instanceId)).toBe(true);
      expect(usePackStore.getState().markCardLanded(card.instanceId)).toBe(true);
    }

    const col = useCollectionStore.getState();
    expect(col.totalCardsPulled).toBe(cards.length);
    expect(col.packsRecorded).toBe(1);
    expect(col.unseenCardIds.length).toBeGreaterThan(0);
  });

  it('persists cleanly to localStorage and handles malformed JSON gracefully', () => {
    const maren = MOCK_SET[1];
    const duoIdx = MOCK_SET.findIndex((c) => c.id === 'solenne-and-kestrel');
    const duo = MOCK_SET[duoIdx];
    useCollectionStore.getState().recordPulledCard(makePull(1, 'showcase', true), 123456);
    useCollectionStore.getState().recordPulledCard(makePull(duoIdx, 'hero', true), 234567);

    const raw = window.localStorage.getItem(COLLECTION_STORAGE_KEY);
    expect(raw).toBeTruthy();

    const loaded = loadCollectionFromStorage(window.localStorage);
    const key = makeVariantKey(maren.id, 'showcase', true);
    const heroKey = makeVariantKey(duo.id, 'hero', true);
    expect(loaded.variants[key]?.count).toBe(1);
    expect(loaded.variants[heroKey]?.count).toBe(1);
    expect(loaded.variants[heroKey]?.frameTreatment).toBe('hero');
    expect(loaded.totalCardsPulled).toBe(2);

    // Corrupt localStorage should fall back cleanly to empty collection
    window.localStorage.setItem(COLLECTION_STORAGE_KEY, '{not valid json');
    const recovered = loadCollectionFromStorage(window.localStorage);
    expect(recovered.variants).toEqual({});
    expect(recovered.totalCardsPulled).toBe(0);
    expect(recovered.unseenCardIds).toEqual([]);
  });

  it('unlocks all 4 treatments for solenne-and-kestrel in unlockFullCollection', () => {
    useCollectionStore.getState().unlockFullCollection();
    const summary = getCardCollectionSummary(
      useCollectionStore.getState().variants,
      'solenne-and-kestrel',
    );
    expect(summary.ownedVariants.map((v) => v.frameTreatment)).toEqual([
      'hero',
      'borderless',
      'showcase',
      'standard',
    ]);
  });
});
