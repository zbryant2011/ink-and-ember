import { create } from 'zustand';
import { MOCK_SET } from '../data/mockSet';
import {
  getCardGuildCircle,
  type CardDefinition,
  type CardFrameTreatment,
  type GuildCircle,
  type PackCardInstance,
  type Rarity,
} from '../data/types';

export const COLLECTION_STORAGE_KEY = 'ink-and-ember-collection-v1';

export type BinderViewMode = 'master' | 'collected';
export type BinderTab = 'all' | Rarity | 'special';

export interface CollectedVariantEntry {
  variantKey: string; // `${cardId}|${frameTreatment}|${isGildedFoil ? 'foil' : 'matte'}`
  cardId: string;
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
  count: number;
  firstPulledAt: number;
  lastPulledAt: number;
}

export interface PersistedCollectionData {
  variants: Record<string, CollectedVariantEntry>;
  unseenCardIds: string[];
  totalCardsPulled: number;
  packsRecorded: number;
}

export interface CardCollectionSummary {
  owned: boolean;
  totalCount: number;
  ownedVariants: CollectedVariantEntry[];
  bestVariant: CollectedVariantEntry | null;
  hasAltArt: boolean;
  hasFoil: boolean;
}

export interface CollectionStats {
  uniqueCardsOwned: number;
  totalSetCards: number;
  totalCopies: number;
  uniqueAltArtsOwned: number;
  totalDedicatedAltArts: number;
  totalFoilVariantsOwned: number;
  uniqueVariantsOwned: number;
}

export interface BinderSlot {
  key: string;
  kind: 'owned' | 'empty';
  card: CardDefinition;
  variant: CollectedVariantEntry | null;
  summary: CardCollectionSummary;
  isUnseen: boolean;
  isSpecialChase: boolean;
}

const CARD_INDEX_BY_ID = new Map<string, number>();
const CARD_BY_ID = new Map<string, CardDefinition>();
MOCK_SET.forEach((card, index) => {
  CARD_INDEX_BY_ID.set(card.id, index);
  CARD_BY_ID.set(card.id, card);
});

export function getCardById(cardId: string): CardDefinition | undefined {
  return CARD_BY_ID.get(cardId);
}

export function getDedicatedAltArtCards(): CardDefinition[] {
  return MOCK_SET.filter((c) => Boolean(c.altArtId || c.borderlessArtId || c.heroArtId));
}

export function makeVariantKey(
  cardId: string,
  frameTreatment: CardFrameTreatment,
  isGildedFoil: boolean,
): string {
  return `${cardId}|${frameTreatment}|${isGildedFoil ? 'foil' : 'matte'}`;
}

export function getVariantPrestigeScore(entry: {
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
}): number {
  let score = 0;
  if (entry.frameTreatment === 'hero') score = 60;
  else if (entry.frameTreatment === 'borderless') score = 40;
  else if (entry.frameTreatment === 'showcase') score = 30;
  else score = 10;
  if (entry.isGildedFoil) score += 15;
  return score;
}

export function getCardCollectionSummary(
  variants: Record<string, CollectedVariantEntry>,
  cardId: string,
): CardCollectionSummary {
  const ownedVariants = Object.values(variants)
    .filter((v) => v.cardId === cardId && v.count > 0)
    .sort((a, b) => getVariantPrestigeScore(b) - getVariantPrestigeScore(a));

  const totalCount = ownedVariants.reduce((sum, v) => sum + v.count, 0);
  const bestVariant = ownedVariants[0] ?? null;
  const hasAltArt = ownedVariants.some((v) => v.frameTreatment !== 'standard');
  const hasFoil = ownedVariants.some((v) => v.isGildedFoil);

  return {
    owned: ownedVariants.length > 0,
    totalCount,
    ownedVariants,
    bestVariant,
    hasAltArt,
    hasFoil,
  };
}

export function getCollectionStats(
  variants: Record<string, CollectedVariantEntry>,
): CollectionStats {
  const activeVariants = Object.values(variants).filter(
    (v) => v.count > 0 && CARD_BY_ID.has(v.cardId),
  );
  const uniqueCards = new Set(activeVariants.map((v) => v.cardId));
  const uniqueAltArts = new Set(
    activeVariants
      .filter((v) => {
        const card = CARD_BY_ID.get(v.cardId);
        return (
          Boolean(card?.altArtId || card?.borderlessArtId || card?.heroArtId) &&
          v.frameTreatment !== 'standard'
        );
      })
      .map((v) => v.cardId),
  );
  const totalCopies = activeVariants.reduce((sum, v) => sum + v.count, 0);
  const totalFoilVariantsOwned = activeVariants.filter((v) => v.isGildedFoil).length;

  return {
    uniqueCardsOwned: uniqueCards.size,
    totalSetCards: MOCK_SET.length,
    totalCopies,
    uniqueAltArtsOwned: uniqueAltArts.size,
    totalDedicatedAltArts: getDedicatedAltArtCards().length,
    totalFoilVariantsOwned,
    uniqueVariantsOwned: activeVariants.length,
  };
}

export interface BuildBinderSlotsOptions {
  variants: Record<string, CollectedVariantEntry>;
  unseenCardIds: string[];
  viewMode: BinderViewMode;
  tab: BinderTab;
  circle: 'all' | GuildCircle;
}

function matchesTab(card: CardDefinition, tab: BinderTab): boolean {
  if (tab === 'all' || tab === 'special') return true;
  return card.rarity === tab;
}

function matchesCircle(card: CardDefinition, circle: 'all' | GuildCircle): boolean {
  if (circle === 'all') return true;
  return getCardGuildCircle(card) === circle;
}

export function buildBinderSlots({
  variants,
  unseenCardIds,
  viewMode,
  tab,
  circle,
}: BuildBinderSlotsOptions): BinderSlot[] {
  const unseenSet = new Set(unseenCardIds);

  if (viewMode === 'collected') {
    const matching = Object.values(variants)
      .filter((entry) => {
        if (entry.count <= 0) return false;
        const card = CARD_BY_ID.get(entry.cardId);
        if (!card) return false;
        if (!matchesCircle(card, circle)) return false;
        if (tab === 'special') {
          return entry.frameTreatment !== 'standard' || entry.isGildedFoil;
        }
        return matchesTab(card, tab);
      })
      .sort((a, b) => {
        const idxA = CARD_INDEX_BY_ID.get(a.cardId) ?? 999;
        const idxB = CARD_INDEX_BY_ID.get(b.cardId) ?? 999;
        if (idxA !== idxB) return idxA - idxB;
        return getVariantPrestigeScore(b) - getVariantPrestigeScore(a);
      });

    return matching.map((entry) => {
      const card = CARD_BY_ID.get(entry.cardId)!;
      return {
        key: `owned-${entry.variantKey}`,
        kind: 'owned',
        card,
        variant: entry,
        summary: getCardCollectionSummary(variants, card.id),
        isUnseen: unseenSet.has(card.id),
        isSpecialChase:
          Boolean(card.altArtId || card.borderlessArtId || card.heroArtId) &&
          entry.frameTreatment !== 'standard',
      };
    });
  }

  // Master Folio view
  if (tab === 'special') {
    const chaseCards = getDedicatedAltArtCards().filter((card) => matchesCircle(card, circle));
    const chaseSlots: BinderSlot[] = chaseCards.map((card) => {
      const summary = getCardCollectionSummary(variants, card.id);
      const bestAlt =
        summary.ownedVariants.find((v) => v.frameTreatment !== 'standard') ?? null;
      return {
        key: `chase-${card.id}`,
        kind: bestAlt ? 'owned' : 'empty',
        card,
        variant: bestAlt,
        summary,
        isUnseen: Boolean(bestAlt) && unseenSet.has(card.id),
        isSpecialChase: true,
      };
    });

    const chaseCardIds = new Set(chaseCards.map((c) => c.id));
    const extraSpecial = Object.values(variants)
      .filter((entry) => {
        if (entry.count <= 0) return false;
        const card = CARD_BY_ID.get(entry.cardId);
        if (!card || !matchesCircle(card, circle)) return false;
        const isSpecial = entry.frameTreatment !== 'standard' || entry.isGildedFoil;
        if (!isSpecial) return false;
        // Skip dedicated chase cards' alt-art prints already represented above
        if (chaseCardIds.has(card.id) && entry.frameTreatment !== 'standard') return false;
        return true;
      })
      .sort((a, b) => {
        const idxA = CARD_INDEX_BY_ID.get(a.cardId) ?? 999;
        const idxB = CARD_INDEX_BY_ID.get(b.cardId) ?? 999;
        if (idxA !== idxB) return idxA - idxB;
        return getVariantPrestigeScore(b) - getVariantPrestigeScore(a);
      })
      .map((entry) => {
        const card = CARD_BY_ID.get(entry.cardId)!;
        return {
          key: `special-extra-${entry.variantKey}`,
          kind: 'owned' as const,
          card,
          variant: entry,
          summary: getCardCollectionSummary(variants, card.id),
          isUnseen: unseenSet.has(card.id),
          isSpecialChase: false,
        };
      });

    return [...chaseSlots, ...extraSpecial];
  }

  return MOCK_SET.filter(
    (card) => matchesTab(card, tab) && matchesCircle(card, circle),
  ).map((card) => {
    const summary = getCardCollectionSummary(variants, card.id);
    return {
      key: `master-${card.id}`,
      kind: summary.owned ? 'owned' : 'empty',
      card,
      variant: summary.bestVariant,
      summary,
      isUnseen: summary.owned && unseenSet.has(card.id),
      isSpecialChase: false,
    };
  });
}

function emptyCollectionData(): PersistedCollectionData {
  return {
    variants: {},
    unseenCardIds: [],
    totalCardsPulled: 0,
    packsRecorded: 0,
  };
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidTreatment(value: unknown): value is CardFrameTreatment {
  return value === 'standard' || value === 'borderless' || value === 'showcase' || value === 'hero';
}

export function loadCollectionFromStorage(
  storage: Storage | null = getSafeStorage(),
): PersistedCollectionData {
  if (!storage) return emptyCollectionData();
  try {
    const raw = storage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return emptyCollectionData();
    const parsed = JSON.parse(raw) as Partial<PersistedCollectionData>;
    if (!parsed || typeof parsed !== 'object') return emptyCollectionData();

    const safeVariants: Record<string, CollectedVariantEntry> = {};
    if (parsed.variants && typeof parsed.variants === 'object') {
      for (const [key, entry] of Object.entries(parsed.variants)) {
        if (
          entry &&
          typeof entry === 'object' &&
          typeof entry.cardId === 'string' &&
          isValidTreatment(entry.frameTreatment) &&
          typeof entry.isGildedFoil === 'boolean' &&
          typeof entry.count === 'number' &&
          Number.isFinite(entry.count) &&
          entry.count > 0
        ) {
          const normalizedKey = makeVariantKey(
            entry.cardId,
            entry.frameTreatment,
            entry.isGildedFoil,
          );
          const now = Date.now();
          safeVariants[normalizedKey] = {
            variantKey: normalizedKey,
            cardId: entry.cardId,
            frameTreatment: entry.frameTreatment,
            isGildedFoil: entry.isGildedFoil,
            count: Math.floor(entry.count),
            firstPulledAt:
              typeof entry.firstPulledAt === 'number' && Number.isFinite(entry.firstPulledAt)
                ? entry.firstPulledAt
                : now,
            lastPulledAt:
              typeof entry.lastPulledAt === 'number' && Number.isFinite(entry.lastPulledAt)
                ? entry.lastPulledAt
                : now,
          };
          void key;
        }
      }
    }

    const unseenCardIds = Array.isArray(parsed.unseenCardIds)
      ? Array.from(new Set(parsed.unseenCardIds.filter((id): id is string => typeof id === 'string')))
      : [];

    const totalCardsPulled =
      typeof parsed.totalCardsPulled === 'number' && Number.isFinite(parsed.totalCardsPulled) && parsed.totalCardsPulled >= 0
        ? Math.floor(parsed.totalCardsPulled)
        : Object.values(safeVariants).reduce((sum, v) => sum + v.count, 0);

    const packsRecorded =
      typeof parsed.packsRecorded === 'number' && Number.isFinite(parsed.packsRecorded) && parsed.packsRecorded >= 0
        ? Math.floor(parsed.packsRecorded)
        : 0;

    return {
      variants: safeVariants,
      unseenCardIds,
      totalCardsPulled,
      packsRecorded,
    };
  } catch {
    return emptyCollectionData();
  }
}

function saveCollectionToStorage(
  data: PersistedCollectionData,
  storage: Storage | null = getSafeStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or restricted storage failures gracefully
  }
}

export interface CollectionStoreState extends PersistedCollectionData {
  recordPulledCard: (
    instance: PackCardInstance,
    timestamp?: number,
  ) => { isNewCard: boolean; isNewVariant: boolean };
  recordPackCompleted: () => void;
  markCardSeen: (cardId: string) => void;
  markAllSeen: () => void;
  unlockSampleCollection: () => void;
  unlockFullCollection: () => void;
  clearCollection: () => void;
  rehydrateFromStorage: () => void;
}

const initialData = loadCollectionFromStorage();

function persistFromState(state: CollectionStoreState): void {
  saveCollectionToStorage({
    variants: state.variants,
    unseenCardIds: state.unseenCardIds,
    totalCardsPulled: state.totalCardsPulled,
    packsRecorded: state.packsRecorded,
  });
}

function makeVariantEntry(
  cardId: string,
  frameTreatment: CardFrameTreatment,
  isGildedFoil: boolean,
  count: number,
  timestamp: number,
): CollectedVariantEntry {
  return {
    variantKey: makeVariantKey(cardId, frameTreatment, isGildedFoil),
    cardId,
    frameTreatment,
    isGildedFoil,
    count,
    firstPulledAt: timestamp,
    lastPulledAt: timestamp,
  };
}

export const useCollectionStore = create<CollectionStoreState>((set, get) => ({
  ...initialData,

  recordPulledCard: (instance, timestamp = Date.now()) => {
    const state = get();
    const cardId = instance.card.id;
    const key = makeVariantKey(cardId, instance.frameTreatment, instance.isGildedFoil);

    const existingCardOwned = Object.values(state.variants).some(
      (v) => v.cardId === cardId && v.count > 0,
    );
    const existingVariant = state.variants[key];
    const isNewCard = !existingCardOwned;
    const isNewVariant = !existingVariant;

    const nextVariant: CollectedVariantEntry = existingVariant
      ? {
          ...existingVariant,
          count: existingVariant.count + 1,
          lastPulledAt: timestamp,
        }
      : {
          variantKey: key,
          cardId,
          frameTreatment: instance.frameTreatment,
          isGildedFoil: instance.isGildedFoil,
          count: 1,
          firstPulledAt: timestamp,
          lastPulledAt: timestamp,
        };

    const nextUnseen =
      (isNewCard || isNewVariant) && !state.unseenCardIds.includes(cardId)
        ? [...state.unseenCardIds, cardId]
        : state.unseenCardIds;

    const nextVariants = {
      ...state.variants,
      [key]: nextVariant,
    };

    const nextData: PersistedCollectionData = {
      variants: nextVariants,
      unseenCardIds: nextUnseen,
      totalCardsPulled: state.totalCardsPulled + 1,
      packsRecorded: state.packsRecorded,
    };

    set(nextData);
    saveCollectionToStorage(nextData);
    return { isNewCard, isNewVariant };
  },

  recordPackCompleted: () => {
    set((state) => {
      const next: PersistedCollectionData = {
        variants: state.variants,
        unseenCardIds: state.unseenCardIds,
        totalCardsPulled: state.totalCardsPulled,
        packsRecorded: state.packsRecorded + 1,
      };
      saveCollectionToStorage(next);
      return next;
    });
  },

  markCardSeen: (cardId) => {
    const state = get();
    if (!state.unseenCardIds.includes(cardId)) return;
    const nextUnseen = state.unseenCardIds.filter((id) => id !== cardId);
    set({ unseenCardIds: nextUnseen });
    persistFromState(get());
  },

  markAllSeen: () => {
    const state = get();
    if (state.unseenCardIds.length === 0) return;
    set({ unseenCardIds: [] });
    persistFromState(get());
  },

  unlockSampleCollection: () => {
    const now = Date.now();
    const specs: Array<[string, CardFrameTreatment, boolean, number]> = [
      ['pip-lantern-runner', 'standard', false, 3],
      ['maren-cliff-herbalist', 'standard', false, 2],
      ['maren-cliff-herbalist', 'borderless', false, 1],
      ['toby-dispatch-page', 'standard', false, 2],
      ['bramble-threshold-sentinel', 'showcase', false, 1],
      ['linnea-glider-courier', 'standard', true, 1],
      ['hearth-moth-guides', 'standard', false, 2],
      ['halima-glasswright', 'standard', false, 1],
      ['halima-glasswright', 'showcase', true, 1],
      ['barnaby-dusk-courier', 'borderless', false, 1],
      ['tomas-hearth-keep', 'standard', false, 1],
      ['sora-sun-ink-cartographer', 'borderless', true, 1],
      ['gideon-sun-orchard', 'standard', false, 1],
      ['vesper-flame-shaper', 'showcase', false, 1],
      ['aurelia-first-scribe', 'borderless', true, 1],
      ['solenne-and-kestrel', 'standard', false, 1],
      ['solenne-and-kestrel', 'showcase', false, 1],
      ['solenne-and-kestrel', 'borderless', false, 1],
      ['solenne-and-kestrel', 'hero', true, 1],
      ['solenne-wind-rider', 'borderless', false, 1],
      ['solenne-wind-rider', 'hero', true, 1],
      ['kestrel-sun-hawk', 'standard', false, 1],
      ['kestrel-sun-hawk', 'hero', false, 1],
      ['kethra-kilnspire-factor', 'borderless', false, 1],
      ['orrin-ash-boughs', 'showcase', false, 1],
      ['saltflat-tidebeast', 'standard', false, 1],
      ['the-pale-cartographer', 'borderless', true, 1],
    ];
    const variants: Record<string, CollectedVariantEntry> = {};
    let totalCardsPulled = 0;
    specs.forEach(([cardId, treatment, foil, count], idx) => {
      if (!CARD_BY_ID.has(cardId)) return;
      const entry = makeVariantEntry(cardId, treatment, foil, count, now - idx * 60000);
      variants[entry.variantKey] = entry;
      totalCardsPulled += count;
    });
    const nextData: PersistedCollectionData = {
      variants,
      unseenCardIds: ['maren-cliff-herbalist', 'aurelia-first-scribe'],
      totalCardsPulled,
      packsRecorded: 3,
    };
    set(nextData);
    saveCollectionToStorage(nextData);
  },

  unlockFullCollection: () => {
    const now = Date.now();
    const variants: Record<string, CollectedVariantEntry> = {};
    let totalCardsPulled = 0;

    MOCK_SET.forEach((card, idx) => {
      const std = makeVariantEntry(card.id, 'standard', false, 2, now - idx * 20000);
      variants[std.variantKey] = std;
      totalCardsPulled += 2;

      if (card.altArtId || card.borderlessArtId || card.heroArtId) {
        const b = makeVariantEntry(card.id, 'borderless', true, 1, now - idx * 15000);
        const s = makeVariantEntry(card.id, 'showcase', false, 1, now - idx * 12000);
        variants[b.variantKey] = b;
        variants[s.variantKey] = s;
        totalCardsPulled += 2;
      } else if (card.rarity === 'uncommon') {
        const foil = makeVariantEntry(card.id, 'standard', true, 1, now - idx * 10000);
        variants[foil.variantKey] = foil;
        totalCardsPulled += 1;
      }

      if (card.heroArtId) {
        const h = makeVariantEntry(card.id, 'hero', true, 1, now - idx * 9000);
        variants[h.variantKey] = h;
        totalCardsPulled += 1;
      }
    });

    const nextData: PersistedCollectionData = {
      variants,
      unseenCardIds: [],
      totalCardsPulled,
      packsRecorded: 18,
    };
    set(nextData);
    saveCollectionToStorage(nextData);
  },

  clearCollection: () => {
    const nextData = emptyCollectionData();
    set(nextData);
    saveCollectionToStorage(nextData);
  },

  rehydrateFromStorage: () => {
    set(loadCollectionFromStorage());
  },
}));
