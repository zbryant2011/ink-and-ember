export type Rarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export type CardFrameTreatment = 'standard' | 'borderless' | 'showcase' | 'hero';

export type SlotRole =
  | 'common'
  | 'uncommon'
  | 'rare_or_mythic'
  | 'bonus'
  | 'double_hit';

export type EscalationTier = 'common' | 'uncommon' | 'rare' | 'mythic_bonus';

export type FrontierDomain =
  | 'Bastion'
  | 'Crucible'
  | 'Folio'
  | 'Horizon'
  | 'Wilds'
  | 'Mistveil'
  | 'Neutral';

export const FRONTIER_DOMAINS: FrontierDomain[] = [
  'Bastion',
  'Crucible',
  'Folio',
  'Horizon',
  'Wilds',
  'Mistveil',
  'Neutral',
];

export const DOMAIN_META: Record<
  FrontierDomain,
  { label: string; paletteAnchor: string; badgeBg: string; badgeBorder: string; philosophy: string }
> = {
  Bastion: {
    label: 'Bastion',
    paletteAnchor: '#C8824B',
    badgeBg: '#4A2F1B',
    badgeBorder: '#E3A76F',
    philosophy: 'Civic architecture, Guards & repair',
  },
  Crucible: {
    label: 'Crucible',
    paletteAnchor: '#D96831',
    badgeBg: '#4F2112',
    badgeBorder: '#F28B54',
    philosophy: 'Kilnspire smelting, Overbuild & siege',
  },
  Folio: {
    label: 'Folio',
    paletteAnchor: '#3E6378',
    badgeBg: '#192D3B',
    badgeBorder: '#7EB1CF',
    philosophy: 'Living Ink [Ink X], scribes & unwriting',
  },
  Horizon: {
    label: 'Horizon',
    paletteAnchor: '#D89A48',
    badgeBg: '#4A3316',
    badgeBorder: '#F5C472',
    philosophy: 'Airborne Wayfarers & Bell initiative',
  },
  Wilds: {
    label: 'Wilds',
    paletteAnchor: '#4A7856',
    badgeBg: '#1B3322',
    badgeBorder: '#82BA90',
    philosophy: 'Botanical mending, Wardens & Tidebeasts',
  },
  Mistveil: {
    label: 'Mistveil',
    paletteAnchor: '#6E7F94',
    badgeBg: '#232C38',
    badgeBorder: '#AABBD1',
    philosophy: 'Face-down [Ward] snares & Threshold spirits',
  },
  Neutral: {
    label: 'Neutral',
    paletteAnchor: '#8B735B',
    badgeBg: '#332920',
    badgeBorder: '#C4AD93',
    philosophy: 'Common Frontier escorts & pragmatism',
  },
};

export type CardCategory =
  | 'Hero'
  | 'Unit'
  | 'Landmark'
  | 'Hearth'
  | 'Relic'
  | 'Moment'
  | 'Event'
  | 'Tactic';

export type CardKeyword = 'Guard' | 'Swift' | 'Airborne' | 'Ranged' | 'Thorns';

export interface CardDefinition {
  id: string;
  setNumber: string; // e.g. "001/052"
  name: string;
  essenceCost: number;
  emberCost?: number; // Alias for essenceCost (read via getEmberCost)
  domain: FrontierDomain;
  category?: CardCategory;
  typeLine: string; // e.g. "Character — Emberwright", "Landmark · Outpost — Freebooter"
  rarity: Rarity;
  power?: number; // Heroes & Units (⚔)
  resolve?: number; // Heroes & Units (♥)
  durability?: number; // Landmarks & Tier-1 Foundations (⛨)
  stability?: number; // Home Hearths (22–25 starting HP)
  prosperity?: number; // Passive Dawn Prosperity pips (✦ 0–3)
  keywords?: CardKeyword[];
  thorns?: number; // Counter-damage dealt when this Landmark is attacked
  isFoundation?: boolean; // True for Turn-0 Tier-1 Foundation Landmarks
  isToken?: boolean; // True for summoned tokens
  havenAbilityText?: string; // Turn-0 Protagonist Haven leadership ability
  battlefieldAbilityText?: string; // Turn-0 Protagonist deployed unit ability
  rulesText?: string; // Canonical gameplay rules text
  flavorText: string; // Italicized tavern/library lore
  artId: string; // Maps to assetManifest (procedural glyph in Phase 1, PNG/WebP in Phase 2)
  altArtId?: string; // Optional dedicated alt-art painting for Borderless / Showcase pulls
  borderlessArtId?: string; // Optional second Living Ink alt-art painting dedicated to Full-Bleed Borderless pulls
  heroArtId?: string; // Optional flagship Stylized Hero Portrait plate (3:4) for Hero Portrait chase pulls
  paletteAccent: string; // Hex accent for greybox emblem & subtle card glow
  supportsShowcase?: boolean;
  supportsBorderless?: boolean;
}

export function getEmberCost(card: CardDefinition): number {
  return card.emberCost ?? card.essenceCost;
}

export function getCardCategory(card: CardDefinition): CardCategory {
  if (card.category) return card.category;
  const lead = (card.typeLine.split('—')[0] ?? '').split('·')[0].trim().toLowerCase();
  if (lead === 'hearth' || lead.includes('home hearth')) return 'Hearth';
  if (lead.includes('hero')) return 'Hero';
  if (lead.includes('landmark') || lead.includes('foundation')) return 'Landmark';
  if (lead.includes('relic')) return 'Relic';
  if (lead.includes('moment')) return 'Moment';
  if (lead.includes('event')) return 'Event';
  if (lead.includes('tactic')) return 'Tactic';
  return 'Unit';
}

export function hasCardKeyword(card: CardDefinition, kw: CardKeyword): boolean {
  return Boolean(card.keywords?.includes(kw));
}

export interface PackCardInstance {
  instanceId: string;
  card: CardDefinition;
  slotIndex: number; // 0 = top of face-down stack (shuffled flip order) ... last = bottom
  spreadIndex: number; // Pulled-order 0..7 slot in the 2-row tavern spread (left-to-right, top then bottom)
  slotRole: SlotRole;
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
}

export type DebugPackOverride =
  | 'none'
  | 'standard'
  | 'mythic_climax'
  | 'borderless_bonus'
  | 'grimoire_showcase'
  | 'hero_portrait'
  | 'gilded_foil'
  | 'double_hit';

export type GuildCircle =
  | 'Hearth'
  | 'Emberwright'
  | 'Scribe'
  | 'Herbalist'
  | 'Artificer'
  | 'Wayfarer'
  | 'Kilnspire'
  | 'Freebooter'
  | 'Wild'
  | 'Subterfuge';

export const GUILD_CIRCLES: GuildCircle[] = [
  'Hearth',
  'Emberwright',
  'Scribe',
  'Herbalist',
  'Artificer',
  'Wayfarer',
  'Kilnspire',
  'Freebooter',
  'Wild',
  'Subterfuge',
];

export function getCardGuildCircle(card: CardDefinition): GuildCircle {
  const parts = card.typeLine.split('—');
  const raw = (parts[parts.length - 1] ?? '').trim();
  if ((GUILD_CIRCLES as string[]).includes(raw)) {
    return raw as GuildCircle;
  }
  return 'Hearth';
}

export function getCardEscalationTier(instance: PackCardInstance): EscalationTier {
  const { card, slotRole, frameTreatment, isGildedFoil } = instance;
  const hasAltFrame = frameTreatment !== 'standard';

  if (
    card.rarity === 'mythic' ||
    frameTreatment === 'hero' ||
    slotRole === 'double_hit' ||
    (card.rarity === 'rare' && (hasAltFrame || isGildedFoil))
  ) {
    return 'mythic_bonus';
  }

  if (
    card.rarity === 'rare' ||
    (card.rarity === 'uncommon' && (hasAltFrame || isGildedFoil)) ||
    (card.rarity === 'common' && hasAltFrame && isGildedFoil)
  ) {
    return 'rare';
  }

  if (card.rarity === 'uncommon' || isGildedFoil || hasAltFrame) {
    return 'uncommon';
  }

  return 'common';
}

export function isSpecialtyPull(instance: PackCardInstance): boolean {
  return (
    instance.card.rarity === 'rare' ||
    instance.card.rarity === 'mythic' ||
    instance.isGildedFoil ||
    instance.frameTreatment !== 'standard' ||
    instance.slotRole === 'double_hit'
  );
}

export function formatFlavorQuote(flavorText: string): string {
  const trimmed = flavorText.trim();
  const unwrapped = trimmed.replace(/^[“"]+|[”"]+$/g, '');
  return `“${unwrapped}”`;
}
