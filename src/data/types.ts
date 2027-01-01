export type Rarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export type CardFrameTreatment = 'standard' | 'borderless' | 'showcase' | 'hero';

export type SlotRole =
  | 'common'
  | 'uncommon'
  | 'rare_or_mythic'
  | 'bonus'
  | 'double_hit';

export type EscalationTier = 'common' | 'uncommon' | 'rare' | 'mythic_bonus';

export interface CardDefinition {
  id: string;
  setNumber: string; // e.g. "001/012"
  name: string;
  essenceCost: number;
  typeLine: string; // e.g. "Reagent — Botanical", "Relic — Brass"
  rarity: Rarity;
  rulesText?: string; // Optional gameplay utility text (omitted until actual mechanics ship)
  flavorText: string; // Italicized tavern/library lore
  artId: string; // Maps to assetManifest (procedural glyph in Phase 1, PNG/WebP in Phase 2)
  altArtId?: string; // Optional dedicated alt-art painting for Borderless / Showcase pulls
  borderlessArtId?: string; // Optional second Living Ink alt-art painting dedicated to Full-Bleed Borderless pulls
  heroArtId?: string; // Optional flagship Stylized Hero Portrait plate (3:4) for Hero Portrait chase pulls
  paletteAccent: string; // Hex accent for greybox emblem & subtle card glow
  supportsShowcase?: boolean;
  supportsBorderless?: boolean;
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
