import { getAnyCardById, HOME_HEARTHS, TIER1_FOUNDATIONS } from './coreBoxCards';
import type { CardDefinition, FrontierDomain } from './types';

export const PROTAGONIST_IDS = [
  'solenne-wind-rider',
  'kethra-kilnspire-factor',
  'orrin-ash-boughs',
  'nimu-moth-singer',
  'tomas-hearth-keep',
  'the-pale-cartographer',
] as const;

export const PROTAGONIST_CARDS: CardDefinition[] = PROTAGONIST_IDS.map((id) => getAnyCardById(id));

export interface DeckCardEntry {
  cardId: string;
  qty: 1 | 2;
}

export interface StarterDeckSpec {
  id: string;
  name: string;
  subtitle: string;
  shortLabel: string;
  protagonistId: string;
  hearthId: string;
  foundationIds: [string, string];
  primaryDomain: FrontierDomain;
  secondaryDomain: FrontierDomain;
  victoryProfile: string;
  entries: DeckCardEntry[];
}

export const STARTER_DECKS: StarterDeckSpec[] = [
  {
    id: 'deck-1-skyward-charter',
    name: "Solenne's Skyward Charter",
    subtitle: 'Horizon + Bastion · Tempo Hybrid',
    shortLabel: 'Skyward Charter',
    protagonistId: 'solenne-wind-rider',
    hearthId: 'hearth-the-hearth-keep',
    foundationIds: ['fdn-cliffside-glider-spar', 'fdn-terraced-masonry-watch'],
    primaryDomain: 'Horizon',
    secondaryDomain: 'Bastion',
    victoryProfile: '50/50 Tempo Hybrid — Airborne raids, Bell-Court initiative & Bastion watchtowers',
    entries: [
      // Primary: Horizon (16 cards · 12 titles)
      { cardId: 'linnea-glider-courier', qty: 2 },
      { cardId: 'gorge-driftkin', qty: 2 },
      { cardId: 'cb-thermal-updraft', qty: 2 },
      { cardId: 'cb-ridge-signal-beacon', qty: 2 },
      { cardId: 'nori-horizon-scout', qty: 1 },
      { cardId: 'rook-sunken-pass', qty: 1 },
      { cardId: 'salt-rim-drift-market', qty: 1 },
      { cardId: 'cb-gale-canvas-wings', qty: 1 },
      { cardId: 'sable-wing-yaro', qty: 1 },
      { cardId: 'cb-sky-pier-glider-dock', qty: 1 },
      { cardId: 'cb-break-the-fog-line', qty: 1 },
      { cardId: 'kestrel-sun-hawk', qty: 1 },
      // Secondary: Bastion (14 cards · 11 titles)
      { cardId: 'bramble-threshold-sentinel', qty: 2 },
      { cardId: 'davos-provisioner', qty: 2 },
      { cardId: 'cb-chartered-cobble-post', qty: 2 },
      { cardId: 'cb-bell-tower-mason', qty: 1 },
      { cardId: 'cb-sunlit-garrison-plaza', qty: 1 },
      { cardId: 'cb-beacon-arch-watchtower', qty: 1 },
      { cardId: 'cb-surveyors-brass-plumb', qty: 1 },
      { cardId: 'crossroads-bell-court', qty: 1 },
      { cardId: 'cb-corin-rim-gate-marshal', qty: 1 },
      { cardId: 'cb-ring-the-dawn-chimes', qty: 1 },
      { cardId: 'cb-grand-citadel-of-the-bell', qty: 1 },
      // Neutral (10 cards · 7 titles)
      { cardId: 'salt-the-ember-core', qty: 2 },
      { cardId: 'cb-rim-road-caravan-guard', qty: 2 },
      { cardId: 'cb-salt-flat-pack-runner', qty: 2 },
      { cardId: 'to-those-still-on-the-road', qty: 1 },
      { cardId: 'barnaby-dusk-courier', qty: 1 },
      { cardId: 'vessil-salt-glass-broker', qty: 1 },
      { cardId: 'flare-of-the-molten-ledger', qty: 1 },
    ],
  },
  {
    id: 'deck-2-smelter-cinder-veil',
    name: "Kethra's Smelter & Soot",
    subtitle: 'Crucible + Mistveil · Siege & Sabotage',
    shortLabel: 'Smelter & Soot',
    protagonistId: 'kethra-kilnspire-factor',
    hearthId: 'hearth-shrouded-lantern-sanctum',
    foundationIds: ['fdn-open-pit-slag-kiln', 'fdn-fog-bell-waypost'],
    primaryDomain: 'Crucible',
    secondaryDomain: 'Mistveil',
    victoryProfile: '75% Hearth Siege / 25% Raze Spoils — Overbuild blasts & sabotage Wards',
    entries: [
      // Primary: Crucible (16 cards · 12 titles)
      { cardId: 'pip-lantern-runner', qty: 2 },
      { cardId: 'oren-tinker-smith', qty: 2 },
      { cardId: 'hearth-moth-guides', qty: 2 },
      { cardId: 'cb-stoke-the-blast-flue', qty: 2 },
      { cardId: 'halima-glasswright', qty: 1 },
      { cardId: 'glasskiln-emberbound', qty: 1 },
      { cardId: 'kilnspire-smelter-terrace', qty: 1 },
      { cardId: 'cb-crucible-slag-hammer', qty: 1 },
      { cardId: 'vesper-flame-shaper', qty: 1 },
      { cardId: 'cb-towering-brass-blast-kiln', qty: 1 },
      { cardId: 'cb-molten-pour', qty: 1 },
      { cardId: 'calder-unbroken-ember', qty: 1 },
      // Secondary: Mistveil (14 cards · 11 titles)
      { cardId: 'chimney-ashsprites', qty: 2 },
      { cardId: 'cb-soot-cloak-saboteur', qty: 2 },
      { cardId: 'cb-rigged-cinder-charge', qty: 2 },
      { cardId: 'cb-veiled-border-broker', qty: 1 },
      { cardId: 'cb-false-beacon-flare', qty: 1 },
      { cardId: 'cb-smugglers-hidden-flue', qty: 1 },
      { cardId: 'cb-jarred-mistlure-bait', qty: 1 },
      { cardId: 'cb-rift-salvage-wreckers', qty: 1 },
      { cardId: 'cb-black-glass-smuggling-den', qty: 1 },
      { cardId: 'cb-sabotage-the-supply-train', qty: 1 },
      { cardId: 'cb-cinder-veil-wraith', qty: 1 },
      // Neutral (10 cards · 7 titles)
      { cardId: 'salt-the-ember-core', qty: 2 },
      { cardId: 'cb-salt-flat-pack-runner', qty: 2 },
      { cardId: 'cb-canyon-scavenger-hound', qty: 2 },
      { cardId: 'cb-waystation-trading-post', qty: 1 },
      { cardId: 'cb-ridge-pass-barricade', qty: 1 },
      { cardId: 'flare-of-the-molten-ledger', qty: 1 },
      { cardId: 'cb-ironclad-siege-ram', qty: 1 },
    ],
  },
  {
    id: 'deck-3-bough-fog-wilds',
    name: "Orrin's Bough & Fog-Bound Wilds",
    subtitle: 'Wilds + Mistveil · Grove Builder & Frost Control',
    shortLabel: 'Bough & Fog-Bound Wilds',
    protagonistId: 'orrin-ash-boughs',
    hearthId: 'hearth-shrouded-lantern-sanctum',
    foundationIds: ['fdn-winter-clover-terrace', 'fdn-fog-bell-waypost'],
    primaryDomain: 'Wilds',
    secondaryDomain: 'Mistveil',
    victoryProfile: '80% Resilient Prosperity Builder + Tidebeast/Warden Counter-Punch',
    entries: [
      // Primary: Wilds (16 cards · 12 titles)
      { cardId: 'maren-cliff-herbalist', qty: 2 },
      { cardId: 'fenn-storm-alchemist', qty: 2 },
      { cardId: 'field-book-outer-reaches', qty: 2 },
      { cardId: 'cb-ridge-stag-grazer', qty: 2 },
      { cardId: 'saltflat-tidebeast', qty: 1 },
      { cardId: 'cb-barkfolk-root-weaver', qty: 1 },
      { cardId: 'cb-sun-sap-greenhouse', qty: 1 },
      { cardId: 'cb-reclaim-the-overgrowth', qty: 1 },
      { cardId: 'gideon-sun-orchard', qty: 1 },
      { cardId: 'cb-ancient-seed-vault-grove', qty: 1 },
      { cardId: 'cb-awakening-of-the-rim-pack', qty: 1 },
      { cardId: 'hearthroot-warden', qty: 1 },
      // Secondary: Mistveil (14 cards · 11 titles)
      { cardId: 'lanternjaw-mistlure', qty: 2 },
      { cardId: 'cb-bog-wisp-decoy', qty: 2 },
      { cardId: 'cb-snare-of-the-shifting-bog', qty: 2 },
      { cardId: 'cb-veiled-border-broker', qty: 1 },
      { cardId: 'cb-false-beacon-flare', qty: 1 },
      { cardId: 'cb-mire-lantern-shrine', qty: 1 },
      { cardId: 'cb-rime-thread-shroud', qty: 1 },
      { cardId: 'cb-seamstalker-pack-alpha', qty: 1 },
      { cardId: 'cb-sunken-threshold-stones', qty: 1 },
      { cardId: 'cb-whiteout-mist-surge', qty: 1 },
      { cardId: 'vaelor-frost-bell-remnant', qty: 1 },
      // Neutral (10 cards · 7 titles)
      { cardId: 'counterfeit-wax-and-mistlure', qty: 2 },
      { cardId: 'first-ember-of-the-hearth', qty: 2 },
      { cardId: 'cb-canyon-scavenger-hound', qty: 2 },
      { cardId: 'to-those-still-on-the-road', qty: 1 },
      { cardId: 'cb-ridge-pass-barricade', qty: 1 },
      { cardId: 'brass-chronicle-of-kilnspire', qty: 1 },
      { cardId: 'cb-ironclad-siege-ram', qty: 1 },
    ],
  },
  {
    id: 'deck-4-living-folio-sanctuary',
    name: "Nimu's Living Folio & Sanctuary Archive",
    subtitle: 'Folio + Bastion · Ink Engine & Wards',
    shortLabel: 'Living Folio Archive',
    protagonistId: 'nimu-moth-singer',
    hearthId: 'hearth-the-hearth-keep',
    foundationIds: ['fdn-bell-court-scriptorium', 'fdn-terraced-masonry-watch'],
    primaryDomain: 'Folio',
    secondaryDomain: 'Bastion',
    victoryProfile: '65% Prosperity/Control via [Ink X] Engines + Inkwrought Finishers',
    entries: [
      // Primary: Folio (16 cards · 12 titles)
      { cardId: 'toby-dispatch-page', qty: 2 },
      { cardId: 'oath-ground-indigo', qty: 2 },
      { cardId: 'charter-of-the-open-road', qty: 2 },
      { cardId: 'cb-margin-note-unwriting', qty: 2 },
      { cardId: 'bram-horologist', qty: 1 },
      { cardId: 'elowen-ward-binder', qty: 1 },
      { cardId: 'guildhall-sun-orrery', qty: 1 },
      { cardId: 'unbound-inkwrought', qty: 1 },
      { cardId: 'sora-sun-ink-cartographer', qty: 1 },
      { cardId: 'hearth-keep-guest-ledger', qty: 1 },
      { cardId: 'cb-illuminated-script-vault', qty: 1 },
      { cardId: 'aurelia-first-scribe', qty: 1 },
      // Secondary: Bastion (14 cards · 11 titles)
      { cardId: 'bramble-threshold-sentinel', qty: 2 },
      { cardId: 'cb-vault-stone-archivist', qty: 2 },
      { cardId: 'cb-seal-of-sanctuary-stone', qty: 2 },
      { cardId: 'cb-sunlit-garrison-plaza', qty: 1 },
      { cardId: 'cb-cloister-seal-guardian', qty: 1 },
      { cardId: 'cb-terraced-study-colonnade', qty: 1 },
      { cardId: 'cb-masons-oath-chisel', qty: 1 },
      { cardId: 'cb-maeve-bell-ward-prelate', qty: 1 },
      { cardId: 'cb-hall-of-unbroken-charters', qty: 1 },
      { cardId: 'cb-sanctuary-bell-truce', qty: 1 },
      { cardId: 'cb-living-monument-of-the-founders', qty: 1 },
      // Neutral (10 cards · 7 titles)
      { cardId: 'counterfeit-wax-and-mistlure', qty: 2 },
      { cardId: 'first-ember-of-the-hearth', qty: 2 },
      { cardId: 'cb-rim-road-caravan-guard', qty: 2 },
      { cardId: 'barnaby-dusk-courier', qty: 1 },
      { cardId: 'cb-waystation-trading-post', qty: 1 },
      { cardId: 'vessil-salt-glass-broker', qty: 1 },
      { cardId: 'brass-chronicle-of-kilnspire', qty: 1 },
    ],
  },
];

export function getStarterDeckById(deckId: string): StarterDeckSpec {
  const found = STARTER_DECKS.find((d) => d.id === deckId);
  if (!found) {
    throw new Error(`Unknown starter deck id: ${deckId}`);
  }
  return found;
}

export function expandDeckList(entries: DeckCardEntry[]): CardDefinition[] {
  const cards: CardDefinition[] = [];
  for (const entry of entries) {
    const def = getAnyCardById(entry.cardId);
    for (let i = 0; i < entry.qty; i++) {
      cards.push(def);
    }
  }
  return cards;
}

export interface DeckValidationResult {
  valid: boolean;
  errors: string[];
  totalCards: number;
  uniqueTitles: number;
  domainCounts: Record<FrontierDomain, number>;
  rarityCounts: { common: number; uncommon: number; rare: number; mythic: number };
}

export function validateStarterDeck(deck: StarterDeckSpec): DeckValidationResult {
  const errors: string[] = [];
  const protagonist = getAnyCardById(deck.protagonistId);
  const hearth = getAnyCardById(deck.hearthId);
  const allowedDomains = new Set<FrontierDomain>([protagonist.domain, hearth.domain, 'Neutral']);

  if (protagonist.domain !== deck.primaryDomain) {
    errors.push(`Protagonist domain ${protagonist.domain} does not match primaryDomain ${deck.primaryDomain}`);
  }
  if (hearth.domain !== deck.secondaryDomain) {
    errors.push(`Hearth domain ${hearth.domain} does not match secondaryDomain ${deck.secondaryDomain}`);
  }

  for (const fdnId of deck.foundationIds) {
    const fdn = getAnyCardById(fdnId);
    if (!fdn.isFoundation) {
      errors.push(`${fdn.name} is not a Tier-1 Foundation`);
    }
    if (!allowedDomains.has(fdn.domain)) {
      errors.push(`Foundation ${fdn.name} (${fdn.domain}) outside allowed domains`);
    }
  }

  const domainCounts: Record<FrontierDomain, number> = {
    Bastion: 0,
    Crucible: 0,
    Folio: 0,
    Horizon: 0,
    Wilds: 0,
    Mistveil: 0,
    Neutral: 0,
  };
  const rarityCounts = { common: 0, uncommon: 0, rare: 0, mythic: 0 };
  const seenIds = new Map<string, number>();

  let totalCards = 0;
  for (const entry of deck.entries) {
    const card = getAnyCardById(entry.cardId);
    if (!allowedDomains.has(card.domain)) {
      errors.push(`Card ${card.name} (${card.domain}) outside allowed domains ${Array.from(allowedDomains).join(', ')}`);
    }
    if (card.id === deck.protagonistId) {
      errors.push(`Protagonist ${card.name} may not appear in main deck`);
    }
    const prev = seenIds.get(card.id) ?? 0;
    const next = prev + entry.qty;
    seenIds.set(card.id, next);
    if (card.rarity === 'mythic' && next > 1) {
      errors.push(`Mythic ${card.name} exceeds 1 copy limit (${next})`);
    } else if (next > 2) {
      errors.push(`Card ${card.name} exceeds 2 copy limit (${next})`);
    }

    domainCounts[card.domain] += entry.qty;
    rarityCounts[card.rarity] += entry.qty;
    totalCards += entry.qty;
  }

  if (totalCards !== 40) {
    errors.push(`Expected 40 main-deck cards, got ${totalCards}`);
  }
  if (seenIds.size !== 30) {
    errors.push(`Expected 30 unique card titles, got ${seenIds.size}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    totalCards,
    uniqueTitles: seenIds.size,
    domainCounts,
    rarityCounts,
  };
}

export { HOME_HEARTHS, TIER1_FOUNDATIONS };
