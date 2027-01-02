import type {
  CardDefinition,
  CardFrameTreatment,
  DebugPackOverride,
  PackCardInstance,
  Rarity,
} from './types';

/**
 * Ink & Ember — Unified Initial Card Set (52 Cards: 001–052)
 * 17 Common · 14 Uncommon · 13 Rare · 8 Mythic
 * 27 dedicated alt-art / hero-portrait chase cards (27 Living Ink plates + 3 Stylized Hero Portrait plates).
 * setNumber denominators are derived dynamically from RAW_CARDS.length.
 */
const RAW_CARDS: Array<Omit<CardDefinition, 'setNumber'>> = [
  // ── Commons (12) ──────────────────────────────────────────────────────────
  {
    id: 'pip-lantern-runner',
    name: 'Pip, Dusk-Watch Lantern-Runner',
    essenceCost: 1,
    domain: 'Crucible',
    typeLine: 'Character — Emberwright',
    rarity: 'common',
    power: 2,
    resolve: 1,
    prosperity: 0,
    keywords: ['Swift'],
    rulesText: 'Swift. When Pip enters, deal 1 damage to target enemy Landmark OR Repair 1 on one of yours.',
    flavorText: 'First up the ladder, last down off the ridge—Pip never lets the valley go dark.',
    artId: 'card_art_001',
    paletteAccent: '#D96831',
  },
  {
    id: 'maren-cliff-herbalist',
    name: 'Maren, Cliff-Terrace Herbalist',
    essenceCost: 1,
    domain: 'Wilds',
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    power: 1,
    resolve: 3,
    prosperity: 0,
    rulesText: 'When Maren enters, Mend 2 on a friendly Unit OR Repair 2 on a Wilds Landmark.',
    flavorText: 'Ten minutes after frost breaks, the whole cliffside turns gold for those quick enough to climb.',
    artId: 'card_art_002',
    altArtId: 'card_alt_002',
    paletteAccent: '#4A7856',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'toby-dispatch-page',
    name: 'Toby, Sealed-Dispatch Page',
    essenceCost: 1,
    domain: 'Folio',
    typeLine: 'Character — Scribe',
    rarity: 'common',
    power: 1,
    resolve: 2,
    prosperity: 0,
    rulesText: 'When Toby enters, put 1 Ink counter on target permanent you control and scry 1.',
    flavorText: 'One sharp note on his brass whistle cuts clean through stray ridge charms.',
    artId: 'card_art_003',
    paletteAccent: '#4B6382',
  },
  {
    id: 'bramble-threshold-sentinel',
    name: 'Bramble, Threshold Sentinel',
    essenceCost: 1,
    domain: 'Bastion',
    typeLine: 'Companion — Hearth',
    rarity: 'common',
    power: 1,
    resolve: 3,
    prosperity: 0,
    keywords: ['Guard'],
    rulesText: 'Guard. Gets +1 Power while you control at least one undamaged Landmark.',
    flavorText: 'Tomas trusts three bells, two locks, and the notched ear of a very stubborn cat.',
    artId: 'card_art_004',
    altArtId: 'card_alt_004',
    paletteAccent: '#C87A42',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'oren-tinker-smith',
    name: 'Kellen, Ridge Road Tinker',
    essenceCost: 2,
    domain: 'Crucible',
    typeLine: 'Character — Artificer',
    rarity: 'common',
    power: 2,
    resolve: 3,
    prosperity: 0,
    rulesText: 'Your first Relic or Overbuild each round costs 1 less Ember (min 1).',
    flavorText: 'A broken bezel three days from town is just a short walk to Kellen’s repair cart.',
    artId: 'card_art_005',
    paletteAccent: '#CFA14E',
  },
  {
    id: 'linnea-glider-courier',
    name: 'Linnea, High-Gale Glider-Courier',
    essenceCost: 2,
    domain: 'Horizon',
    typeLine: 'Character — Wayfarer',
    rarity: 'common',
    power: 2,
    resolve: 2,
    prosperity: 0,
    keywords: ['Airborne'],
    rulesText: 'Airborne. Enters with Swift if you currently hold the Bell-Court Initiative.',
    flavorText: 'When valley bridges wash out, every town watches the terracotta spires for canvas wings.',
    artId: 'card_art_006',
    paletteAccent: '#B87D4B',
  },
  {
    id: 'hearth-moth-guides',
    name: 'Hearth-Moth Guides',
    essenceCost: 1,
    domain: 'Crucible',
    typeLine: 'Companion — Emberwright',
    rarity: 'common',
    power: 1,
    resolve: 2,
    prosperity: 0,
    keywords: ['Airborne'],
    rulesText: 'Airborne. When defeated, put a +1/+1 Ember counter on another friendly Unit.',
    flavorText: 'Even inside whiteout fog, they always turn their ember glow back toward the inn.',
    artId: 'card_art_007',
    paletteAccent: '#E07B39',
  },
  {
    id: 'davos-provisioner',
    name: "Davos, Wayfarer's Provisioner",
    essenceCost: 2,
    domain: 'Bastion',
    typeLine: 'Character — Hearth',
    rarity: 'common',
    power: 2,
    resolve: 3,
    prosperity: 0,
    rulesText: 'When Davos enters, Mend 2 on target friendly Unit or Repair 2 on target Landmark.',
    flavorText: 'Three days into the blizzard pass, break the crust and smell the inn oven again.',
    artId: 'card_art_008',
    paletteAccent: '#C46F38',
  },
  {
    id: 'fenn-storm-alchemist',
    name: 'Fenn, Storm-Catch Alchemist',
    essenceCost: 2,
    domain: 'Wilds',
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    power: 2,
    resolve: 3,
    prosperity: 0,
    rulesText: 'Whenever a Landmark you control takes damage and survives, put a +1/+1 counter on Fenn (max once per round).',
    flavorText: 'Everyone closes their shutters at the first rumble. Fenn sets out the copper pans.',
    artId: 'card_art_009',
    paletteAccent: '#588B65',
  },
  {
    id: 'first-ember-of-the-hearth',
    name: 'First Ember of the Hearth',
    essenceCost: 1,
    domain: 'Neutral',
    typeLine: 'Moment — Hearth',
    rarity: 'common',
    rulesText: 'Repair 2 on your Hearth or a friendly Landmark, and draw 1 card at the start of next Dawn.',
    flavorText: 'Before the kettle whistles or the ledger opens, old hands bless the morning spark.',
    artId: 'card_art_010',
    paletteAccent: '#D96831',
  },
  {
    id: 'oath-ground-indigo',
    name: 'Oath-Ground Indigo',
    essenceCost: 1,
    domain: 'Folio',
    typeLine: 'Relic — Scribe',
    rarity: 'common',
    rulesText: 'Attach to a friendly Unit or Landmark. Host gains: "At Dawn, put 1 Ink counter here. [Ink 2]: Draw 1 card."',
    flavorText: 'Cheap ink forgets a promise by autumn. Guild indigo remembers a century.',
    artId: 'card_art_011',
    paletteAccent: '#3E5678',
  },
  {
    id: 'field-book-outer-reaches',
    name: 'Field-Book of the Outer Reaches',
    essenceCost: 1,
    domain: 'Wilds',
    typeLine: 'Relic — Herbalist',
    rarity: 'common',
    rulesText: 'Attach to a friendly Unit (+1/+2). Whenever host intercepts an attack, draw 1 card (max once per round).',
    flavorText: 'Mud-stained corners mark every lesson learned far beyond the lantern posts.',
    artId: 'card_art_012',
    paletteAccent: '#547D5B',
  },

  // ── Uncommons (9) ─────────────────────────────────────────────────────────
  {
    id: 'halima-glasswright',
    name: 'Halima, Sun-Lens Glasswright',
    essenceCost: 3,
    domain: 'Crucible',
    typeLine: 'Character — Emberwright',
    rarity: 'uncommon',
    power: 2,
    resolve: 4,
    prosperity: 0,
    keywords: ['Ranged'],
    rulesText: 'Ranged. [Action, Exhaust]: Deal 1 damage to target Unit or Landmark (2 damage if one of your Landmarks took damage this round).',
    flavorText: 'Catch the noon sun in a steady wrist and no caravan walks blind at dusk.',
    artId: 'card_art_013',
    altArtId: 'card_alt_013',
    paletteAccent: '#DF7C34',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'bram-horologist',
    name: 'Bram, Meridian Horologist',
    essenceCost: 2,
    domain: 'Folio',
    typeLine: 'Character — Artificer',
    rarity: 'uncommon',
    power: 2,
    resolve: 3,
    prosperity: 0,
    rulesText: 'Whenever you spend [Ink X] on any permanent, ready Bram and give him +1 Power until Dusk (max twice per round).',
    flavorText: 'When valley fog bends every star in the sky, listen for Bram’s brass ticking.',
    artId: 'card_art_014',
    paletteAccent: '#CFA14E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'nori-horizon-scout',
    name: 'Nori, Belfry Horizon-Scout',
    essenceCost: 2,
    domain: 'Horizon',
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    power: 2,
    resolve: 3,
    prosperity: 0,
    keywords: ['Ranged'],
    rulesText: 'Ranged (may intercept Airborne). Whenever you Claim the Bell (pass first), draw 1 card.',
    flavorText: 'Crimson pennant for a storm, ochre for travelers—and two chimes when supper is ready.',
    artId: 'card_art_015',
    paletteAccent: '#B87D4B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'elowen-ward-binder',
    name: 'Elowen, Ward-Stitch Binder',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Character — Scribe',
    rarity: 'uncommon',
    power: 2,
    resolve: 4,
    prosperity: 0,
    keywords: ['Guard'],
    rulesText: 'Guard. Enters with 1 Ink counter. [Ink 1] (anytime Elowen or a friendly Landmark takes damage): Prevent 2 of that damage.',
    flavorText: 'Older ledgers want to finish writing themselves. Elowen teaches them patience.',
    artId: 'card_art_016',
    paletteAccent: '#4F6A8C',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'barnaby-dusk-courier',
    name: 'Barnaby, Dusk-Winged Courier',
    essenceCost: 2,
    domain: 'Neutral',
    typeLine: 'Companion — Hearth',
    rarity: 'uncommon',
    power: 1,
    resolve: 2,
    prosperity: 0,
    keywords: ['Airborne'],
    rulesText: 'Airborne. When Barnaby enters, draw 1 card, then discard 1 card (skip the discard if you control 3+ Landmarks).',
    flavorText: 'Hear one tiny brass bell in the rafters and clear the corner window.',
    artId: 'card_art_017',
    altArtId: 'card_alt_017',
    paletteAccent: '#C8824B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'rook-sunken-pass',
    name: 'Rook, Sunken-Pass Trailblazer',
    essenceCost: 3,
    domain: 'Horizon',
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    power: 3,
    resolve: 3,
    prosperity: 0,
    keywords: ['Swift'],
    rulesText: "Swift. Rook's attacks against Landmarks cannot be intercepted by Units with Power less than Rook's.",
    flavorText: 'Only three scouts know the sunken road. Rook is the only one who still buys a round first.',
    artId: 'card_art_018',
    paletteAccent: '#A97142',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'to-those-still-on-the-road',
    name: 'To Those Still on the Road',
    essenceCost: 2,
    domain: 'Neutral',
    typeLine: 'Moment — Hearth',
    rarity: 'uncommon',
    rulesText: 'Mend 2 on up to two target friendly Units and ready one of them (it cannot attack Hearths this round).',
    flavorText: 'No storm lasts forever when the Hearth-Keep remembers your seat.',
    artId: 'card_art_019',
    paletteAccent: '#D67D3E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'guildhall-sun-orrery',
    name: 'The Guildhall Sun-Orrery',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Relic — Artificer',
    rarity: 'uncommon',
    rulesText: 'Attach to a friendly Landmark (+1 Durability). At Dawn, put 1 Ink counter on host. Host gains: "[Action, Exhaust, Ink 3]: Gain +2 Prosperity."',
    flavorText: 'When its slowest arc kisses the honey-oak beam, the passes open wide.',
    artId: 'card_art_020',
    paletteAccent: '#D4A54B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'charter-of-the-open-road',
    name: 'Charter of the Open Road',
    essenceCost: 2,
    domain: 'Folio',
    typeLine: 'Moment — Scribe',
    rarity: 'uncommon',
    rulesText: 'Draw 2 cards, then discard 1 card (skip the discard if you remove [Ink 1] from any permanent you control).',
    flavorText: 'Every great journey begins with warm parchment and a fresh signature.',
    artId: 'card_art_021',
    paletteAccent: '#587699',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Rares (6 · Dedicated Alt-Art Plates) ──────────────────────────────────
  {
    id: 'tomas-hearth-keep',
    name: 'Tomas, Keeper of the Hearth-Keep',
    essenceCost: 4,
    domain: 'Bastion',
    typeLine: 'Hero — Hearth',
    rarity: 'rare',
    power: 2,
    resolve: 6,
    prosperity: 1,
    keywords: ['Guard'],
    havenAbilityText: '[Action, Exhaust]: Mend 1 on target friendly Unit, or Repair 1 on your Hearth if you control a Guard permanent.',
    battlefieldAbilityText: 'Guard. Friendly Landmarks take 1 less combat damage from each attack. At Dawn, Mend 1 on each other friendly Character and Companion.',
    rulesText: 'Haven [Action, Exhaust]: Mend 1 on a friendly Unit, or Repair 1 on your Hearth if you control Guard.\nBattlefield: Guard. Friendly Landmarks take -1 combat damage. At Dawn, Mend 1 on each other friendly Character and Companion.',
    flavorText: '“Pull up a chair, friend. The kettle’s warm and the stories are just beginning.”',
    artId: 'card_art_022',
    altArtId: 'card_alt_022',
    paletteAccent: '#D87A3A',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'sora-sun-ink-cartographer',
    name: 'Sora, Sun-Ink Cartographer',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Hero — Scribe',
    rarity: 'rare',
    power: 2,
    resolve: 4,
    prosperity: 1,
    rulesText: 'Whenever you build or Overbuild a Landmark, put 1 Ink counter on up to two permanents you control. [Action, Ink 2]: Grant target friendly Unit Airborne and +2 Power until Dusk.',
    flavorText: 'Somewhere past the clouds lies Sun-Spire Crossing—and Sora’s brush already knows the way.',
    artId: 'card_art_023',
    altArtId: 'card_alt_023',
    paletteAccent: '#4A6B94',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'gideon-sun-orchard',
    name: 'Gideon, Warden of the Sun-Orchard',
    essenceCost: 4,
    domain: 'Wilds',
    typeLine: 'Hero — Herbalist',
    rarity: 'rare',
    power: 3,
    resolve: 5,
    prosperity: 1,
    keywords: ['Guard'],
    rulesText: 'Guard. At Dawn, Repair 1 on your Hearth for each undamaged Wilds Landmark you control (and draw 1 card if all 4 of your District Plots are filled).',
    flavorText: 'One bright glass house keeps the memory of every summer alive beneath the snow.',
    artId: 'card_art_024',
    altArtId: 'card_alt_024',
    paletteAccent: '#4E825A',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'vesper-flame-shaper',
    name: 'Vesper, Crucible Flame-Shaper',
    essenceCost: 4,
    domain: 'Crucible',
    typeLine: 'Hero — Emberwright',
    rarity: 'rare',
    power: 4,
    resolve: 4,
    prosperity: 0,
    rulesText: 'When Vesper enters and whenever you Overbuild a Landmark, deal 2 damage to target enemy Unit, Landmark, or Hearth.',
    flavorText: 'Most fear the kiln’s roar. Vesper hums along until the fire settles into glass.',
    artId: 'card_art_025',
    altArtId: 'card_alt_025',
    paletteAccent: '#DF6E2E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'crossroads-bell-court',
    name: 'The Crossroads Bell-Court',
    essenceCost: 3,
    domain: 'Bastion',
    typeLine: 'Landmark — Wayfarer',
    rarity: 'rare',
    durability: 5,
    prosperity: 1,
    rulesText: 'Overbuild Bonus: Draw 1 card. Whenever you Claim the Bell (pass first in a round), gain +1 Prosperity.',
    flavorText: 'Where glider-posts lift toward the ridge and oak doors stand wide to the road.',
    artId: 'card_art_026',
    altArtId: 'card_alt_026',
    paletteAccent: '#C48B4B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'hearth-keep-guest-ledger',
    name: 'The Hearth-Keep Guest Ledger',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Relic — Scribe',
    rarity: 'rare',
    rulesText: 'Attach to your Hearth or a Landmark (enters with 2 Ink counters). Whenever a friendly Character/Hero is defeated, put 1 Ink counter here. [Action, Exhaust, Ink 2]: Return a Unit costing 3 or less from your discard pile to your hand.',
    flavorText: 'Not a single page has ever been torn out, and every ember-lit warning was answered.',
    artId: 'card_art_027',
    altArtId: 'card_alt_027',
    paletteAccent: '#627B9C',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Mythics (3 · Dedicated Alt-Art Plates + Gilded Foil) ──────────────────
  {
    id: 'aurelia-first-scribe',
    name: 'Aurelia, First Scribe of the Living Word',
    essenceCost: 5,
    domain: 'Folio',
    typeLine: 'Mythic Hero — Scribe',
    rarity: 'mythic',
    power: 3,
    resolve: 6,
    prosperity: 2,
    rulesText: 'Enters with 2 Ink counters. Whenever you play a non-Unit card, put 1 Ink counter on Aurelia. [Action, Ink 3]: Gain +2 Prosperity, draw 1 card, and Repair 2 on target Landmark.',
    flavorText: 'When she raises the sable brush, even forgotten roads recall how to carry travelers home.',
    artId: 'card_art_028',
    altArtId: 'card_alt_028',
    paletteAccent: '#CFA14E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'calder-unbroken-ember',
    name: 'Calder, Bearer of the Unbroken Ember',
    essenceCost: 5,
    domain: 'Crucible',
    typeLine: 'Mythic Hero — Emberwright',
    rarity: 'mythic',
    power: 5,
    resolve: 6,
    prosperity: 1,
    keywords: ['Guard'],
    rulesText: 'Guard. Your Landmarks and Hearth take 0 self-inflicted damage from your own cards. When Calder attacks, deal 2 damage to each enemy Guard permanent.',
    flavorText: 'Glass-bright sunlight floods his workshop; the frost stops politely at his door.',
    artId: 'card_art_029',
    altArtId: 'card_alt_029',
    paletteAccent: '#E06A2B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'solenne-and-kestrel',
    name: 'Solenne & Kestrel, First Beyond the Rim',
    essenceCost: 5,
    domain: 'Horizon',
    typeLine: 'Mythic Hero — Wayfarer',
    rarity: 'mythic',
    power: 4,
    resolve: 5,
    prosperity: 2,
    keywords: ['Airborne', 'Swift'],
    rulesText: 'Airborne, Swift. Whenever Solenne & Kestrel enter or attack an enemy Landmark or Hearth, draw 1 card (and gain +1 Prosperity if you hold the Bell-Court Initiative).',
    flavorText: '“The world didn’t end at the fog line. It was just waiting for someone to glide across.”',
    artId: 'card_art_030',
    altArtId: 'card_alt_030',
    borderlessArtId: 'card_alt_030_2',
    heroArtId: 'card_hero_030',
    paletteAccent: '#D89A48',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Expanded Frontier Roster (031–050) ────────────────────────────────────
  {
    id: 'vessil-salt-glass-broker',
    name: 'Vessil, Salt-Glass Broker',
    essenceCost: 3,
    domain: 'Neutral',
    typeLine: 'Hero · Shellfolk — Artificer',
    rarity: 'rare',
    power: 2,
    resolve: 4,
    prosperity: 1,
    rulesText: 'When Vessil enters, move up to 1 damage or 1 Ink counter between any two permanents. [Action, Exhaust, 1 Ember]: If an opponent has more Prosperity than you, draw 1 card.',
    flavorText: 'A Mist tide does not care whose banner flies over the crossing. Pay in clean brass, and I will tell you which hour the road holds.',
    artId: 'card_art_031',
    paletteAccent: '#CFA14E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'orrin-ash-boughs',
    name: 'Orrin of the Ash-Boughs',
    essenceCost: 4,
    domain: 'Wilds',
    typeLine: 'Hero · Barkfolk — Herbalist',
    rarity: 'rare',
    power: 3,
    resolve: 5,
    prosperity: 1,
    keywords: ['Guard'],
    havenAbilityText: '[Action, Exhaust, 1 Ember]: Repair 1 on target Landmark you control and put a +0/+1 Root counter on target friendly Unit (max 1 Root counter per Unit).',
    battlefieldAbilityText: 'Guard. At Dawn, if you control 3+ undamaged Landmarks, gain +1 Prosperity and Mend 2 on a friendly Unit.',
    rulesText: 'Haven [Action, Exhaust, 1 Ember]: Repair 1 on a friendly Landmark and put a +0/+1 Root counter on a friendly Unit (max 1).\nBattlefield: Guard. At Dawn, if you control 3+ undamaged Landmarks, gain +1 Prosperity and Mend 2 on a friendly Unit.',
    flavorText: 'Humans plant stakes and call it a border. I plant winter-clover and ask the mountain if we may stay.',
    artId: 'card_alt_032',
    altArtId: 'card_alt_032',
    paletteAccent: '#4A7856',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'kethra-kilnspire-factor',
    name: 'Kethra, Kilnspire Factor',
    essenceCost: 4,
    domain: 'Crucible',
    typeLine: 'Hero · Cinderkin — Kilnspire',
    rarity: 'rare',
    power: 4,
    resolve: 5,
    prosperity: 0,
    keywords: ['Guard'],
    havenAbilityText: '[Action, Exhaust]: Deal 1 damage to one of your Landmarks; your next Landmark, Relic, or Overbuild this round costs 1 less Ember (min 1).',
    battlefieldAbilityText: 'Guard. Whenever you Overbuild a Landmark, Kethra deals 2 damage to target enemy Unit, Landmark, or Hearth.',
    rulesText: 'Haven [Action, Exhaust]: Deal 1 damage to a friendly Landmark; your next Landmark, Relic, or Overbuild this round costs 1 less Ember (min 1).\nBattlefield: Guard. Whenever you Overbuild a Landmark, Kethra deals 2 damage to target enemy Unit, Landmark, or Hearth.',
    flavorText: 'Keep your polite little hearth-songs. When the Long Frost returns, only the cities that dared to dig deep will still be breathing.',
    artId: 'card_art_033',
    altArtId: 'card_alt_033',
    paletteAccent: '#D96831',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'sable-wing-yaro',
    name: 'Sable-Wing Yaro',
    essenceCost: 3,
    domain: 'Horizon',
    typeLine: 'Hero · Plumefolk — Freebooter',
    rarity: 'rare',
    power: 3,
    resolve: 3,
    prosperity: 0,
    keywords: ['Airborne', 'Swift'],
    rulesText: 'Airborne, Swift. When Yaro enters, exhaust target enemy Guard Unit or non-Mythic Guard Landmark until Dusk (disabling its Guard until readied).',
    flavorText: 'Guild scouts wait for a clean map. By the time their ink dries, my crew has already crossed, traded, and vanished.',
    artId: 'card_art_034',
    altArtId: 'card_alt_034',
    paletteAccent: '#B87D4B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'nimu-moth-singer',
    name: 'Nimu, Ink-Touched Moth-Singer',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Hero · Silkmothfolk — Scribe',
    rarity: 'rare',
    power: 2,
    resolve: 4,
    prosperity: 1,
    keywords: ['Airborne'],
    havenAbilityText: '[Action, Exhaust]: Put 1 Ink counter on target permanent you control.',
    battlefieldAbilityText: 'Airborne. Enters with 1 Ink counter. [Action, Ink 2] (from any permanents you control): Exhaust target non-Mythic Unit or Landmark and strip its temporary buffs until Dusk.',
    rulesText: 'Haven [Action, Exhaust]: Put 1 Ink counter on target permanent you control.\nBattlefield: Airborne. Enters with 1 Ink counter. [Action, Ink 2]: Exhaust target non-Mythic Unit or Landmark and strip its temporary buffs until Dusk.',
    flavorText: 'Nothing written in Living Ink is meant to stay still. Speak the margin-note aloud, and even a stone oath remembers how to fly.',
    artId: 'card_alt_035',
    altArtId: 'card_alt_035',
    paletteAccent: '#3E6378',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'saltflat-tidebeast',
    name: 'Saltflat Tidebeast',
    essenceCost: 4,
    domain: 'Wilds',
    typeLine: 'Creature · Tidebeast — Wild',
    rarity: 'uncommon',
    power: 5,
    resolve: 5,
    prosperity: 0,
    rulesText: 'Deals +2 bonus damage to Landmarks. Enters with Swift if any Landmark (yours or a rival’s) was destroyed this round.',
    flavorText: 'If the salt-crust begins to hum under your boots, drop the lantern and run uphill—something older than the road is swimming beneath you.',
    artId: 'card_art_036',
    paletteAccent: '#6A8A94',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'gorge-driftkin',
    name: 'Gorge Driftkin',
    essenceCost: 2,
    domain: 'Horizon',
    typeLine: 'Creature · Driftkin — Wild',
    rarity: 'common',
    power: 3,
    resolve: 1,
    prosperity: 0,
    keywords: ['Airborne'],
    rulesText: 'Airborne. Deals +1 damage when fighting Units with Airborne or Ranged.',
    flavorText: 'They do not flap so much as lean into the Mist’s breath—silent until their claws rake the canvas of your glider.',
    artId: 'card_art_037',
    paletteAccent: '#B4693E',
  },
  {
    id: 'lanternjaw-mistlure',
    name: 'Lanternjaw Mistlure',
    essenceCost: 2,
    domain: 'Mistveil',
    typeLine: 'Creature · Mistlure — Wild',
    rarity: 'common',
    power: 3,
    resolve: 2,
    prosperity: 0,
    rulesText: 'Whenever one of your face-down [Ward] Tactics triggers, ready Lanternjaw Mistlure and give it +2 Power until next Dusk.',
    flavorText: 'Count the lanterns along the Rim-road. If there is one more tonight than there was at sunset, do not step off the cobbles.',
    artId: 'card_art_038',
    paletteAccent: '#D4943A',
  },
  {
    id: 'unbound-inkwrought',
    name: 'Unbound Inkwrought',
    essenceCost: 3,
    domain: 'Folio',
    typeLine: 'Creature · Inkwrought — Wild',
    rarity: 'uncommon',
    power: 5,
    resolve: 3,
    prosperity: 0,
    keywords: ['Swift'],
    rulesText: 'Swift. Enters with 1 Ink counter. At Dusk: Remove 1 Ink counter from any permanent you control; if you don’t, sacrifice Unbound Inkwrought.',
    flavorText: 'The apprentice forgot the salt-ring around the drying desk. By midnight, the border treaty had grown antlers and kicked the door off its hinges.',
    artId: 'card_alt_039',
    altArtId: 'card_alt_039',
    paletteAccent: '#3C5278',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'glasskiln-emberbound',
    name: 'Glasskiln Emberbound',
    essenceCost: 3,
    domain: 'Crucible',
    typeLine: 'Creature · Emberbound — Wild',
    rarity: 'uncommon',
    power: 4,
    resolve: 3,
    prosperity: 0,
    rulesText: 'Whenever Glasskiln Emberbound attacks, destroy any Relic attached to the target (or deal 1 splash damage to that player’s Hearth if none).',
    flavorText: 'Leave a glass-kiln unbanked past midnight and the molten amber forgets the mold—stepping down off the blowpipe on two slender, glowing legs.',
    artId: 'card_art_040',
    altArtId: 'card_alt_040',
    paletteAccent: '#E08635',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'chimney-ashsprites',
    name: 'Chimney Ashsprites',
    essenceCost: 1,
    domain: 'Mistveil',
    typeLine: 'Creature · Ashsprite — Wild',
    rarity: 'common',
    power: 2,
    resolve: 1,
    prosperity: 0,
    rulesText: 'Cannot be intercepted by non-Guard Units with 3+ Power. Deals +1 damage to Landmarks (and removes 1 Ink counter from them on hit).',
    flavorText: 'Leave a pinch of dried sage on the mantle and they will keep your flue clean all winter. Forget twice, and they will eat your ledgers.',
    artId: 'card_art_041',
    paletteAccent: '#DE6F2C',
  },
  {
    id: 'the-pale-cartographer',
    name: 'The Pale Cartographer',
    essenceCost: 5,
    domain: 'Mistveil',
    typeLine: 'Mythic Spirit · Threshold — Wild',
    rarity: 'mythic',
    power: 3,
    resolve: 6,
    prosperity: 1,
    havenAbilityText: '[Action, Exhaust]: Peek at any face-down [Ward] Tactic at the table, OR your next face-down [Ward] Tactic this round costs 1 less Ember (min 1).',
    battlefieldAbilityText: 'Cannot be intercepted except by Guard Units. When The Pale Cartographer attacks, you may swap damage markers (up to 2) between two Landmarks controlled by the same player.',
    rulesText: 'Haven [Action, Exhaust]: Peek at a face-down [Ward] Tactic, OR your next [Ward] Tactic this round costs 1 less Ember (min 1).\nBattlefield: Cannot be intercepted except by Guard Units. On attack, swap up to 2 damage between two Landmarks of the same player.',
    flavorText: 'Where its hem brushes raw grass, cobblestones from a vanished century rise for ten heartbeats—and then sink back beneath the dew.',
    artId: 'card_art_042',
    altArtId: 'card_alt_042',
    paletteAccent: '#9AB6C9',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'vaelor-frost-bell-remnant',
    name: 'Vaelor, Frost-Bell Remnant',
    essenceCost: 6,
    domain: 'Mistveil',
    typeLine: 'Mythic Spirit · Remnant — Wild',
    rarity: 'mythic',
    power: 5,
    resolve: 7,
    prosperity: 1,
    rulesText: 'When Vaelor enters, freeze all enemy Landmarks with ✦ 2+ (they score 0 Prosperity and cannot [Exhaust] next round). When Vaelor attacks, exhaust 1 defending Ready Unit so it cannot intercept.',
    flavorText: 'The miners laughed when the first bell tolled in the fog. By the third ring, the smelter-rivers had frozen mid-pour.',
    artId: 'card_alt_043',
    altArtId: 'card_alt_043',
    paletteAccent: '#5B96B0',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'hearthroot-warden',
    name: 'Hearthroot Warden',
    essenceCost: 6,
    domain: 'Wilds',
    typeLine: 'Mythic Spirit · Warden — Wild',
    rarity: 'mythic',
    power: 6,
    resolve: 7,
    prosperity: 2,
    keywords: ['Guard'],
    rulesText: 'Guard. Costs 1 less Ember for each undamaged Landmark you control (min 3). Whenever an enemy attacks one of your Landmarks, Hearthroot Warden deals 2 damage to that attacker.',
    flavorText: 'It bore no malice toward the timber-cutters, any more than a landslide bears malice toward a fence.',
    artId: 'card_art_044',
    altArtId: 'card_alt_044',
    paletteAccent: '#4E8A6E',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'kilnspire-smelter-terrace',
    name: 'Kilnspire Smelter-Terrace',
    essenceCost: 3,
    domain: 'Crucible',
    typeLine: 'Landmark · Industrial — Kilnspire',
    rarity: 'uncommon',
    durability: 5,
    prosperity: 2,
    rulesText: 'Overbuild Bonus: Put a +1/+1 counter on up to two friendly Units. At Dawn: Deal 1 damage to your own Hearth.',
    flavorText: 'Hearth-Keep warms a tavern. Kilnspire warms a hundred thousand souls—and asks the mountain to pay the difference.',
    artId: 'card_art_045',
    paletteAccent: '#C9622B',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'salt-rim-drift-market',
    name: 'Salt-Rim Drift Market',
    essenceCost: 3,
    domain: 'Horizon',
    typeLine: 'Landmark · Outpost — Freebooter',
    rarity: 'uncommon',
    durability: 4,
    prosperity: 1,
    rulesText: '[Action, Exhaust]: Move 1 damage from a Landmark you control to an enemy Landmark, OR discount your next Overbuild this round by 1 extra Ember.',
    flavorText: 'Everything is lashed to iron stakes so the whole town can be packed onto pack-beasts in twenty minutes flat.',
    artId: 'card_art_046',
    altArtId: 'card_alt_046',
    paletteAccent: '#C88F42',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'salt-the-ember-core',
    name: 'Salt the Ember Core',
    essenceCost: 2,
    domain: 'Neutral',
    typeLine: 'Tactic · Removal — Subterfuge',
    rarity: 'common',
    rulesText: 'Action: Deal 3 damage to target Landmark.\n[Ward] When an enemy Overbuilds a Landmark: Deal 3 damage to that new Landmark and exhaust it.',
    flavorText: 'You do not need an army to topple a watchtower. One pouch of kiln-brine in the hearth-vent turns a fortress into an icebox by dawn.',
    artId: 'card_art_047',
    paletteAccent: '#8B6A52',
  },
  {
    id: 'counterfeit-wax-and-mistlure',
    name: 'Counterfeit Wax & Mistlure',
    essenceCost: 2,
    domain: 'Neutral',
    typeLine: 'Tactic · Sabotage — Subterfuge',
    rarity: 'common',
    rulesText: 'Action: Exhaust target non-Hero Unit.\n[Ward] When an enemy Unit attacks one of your Landmarks or Hearth: Redirect that attack to another valid Unit or Landmark at the table.',
    flavorText: 'A forged Wayfarer seal points the caravan left; a bottled mistlure organ pulls the canyon pack right. Neither side ever sees the hand that lit the fuse.',
    artId: 'card_art_048',
    paletteAccent: '#B84B35',
  },
  {
    id: 'brass-chronicle-of-kilnspire',
    name: 'The Brass Chronicle of Kilnspire',
    essenceCost: 4,
    domain: 'Neutral',
    typeLine: 'Relic · Chronicle — Kilnspire',
    rarity: 'rare',
    rulesText: 'Attach to a friendly Landmark (+2 Durability, +✦ 1). [Action, Exhaust]: Look at the top 3 cards of your deck; put 1 into your hand and the rest on the bottom.',
    flavorText: 'When the frost-sealed cylinder finally cracked open on the Bell-Court table, the silence was louder than any warning bell.',
    artId: 'card_alt_049',
    altArtId: 'card_alt_049',
    paletteAccent: '#C89B46',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'flare-of-the-molten-ledger',
    name: 'Flare of the Molten Ledger',
    essenceCost: 4,
    domain: 'Neutral',
    typeLine: 'Event · Crisis — Hearth',
    rarity: 'rare',
    rulesText: 'Look at the top 5 cards of your deck; deploy a Unit costing 4 or less from among them Ready (if its cost is 4, deal 2 damage to your own Hearth). Put the rest on the bottom.',
    flavorText: 'Tomas never locked the front door, because a signature in the Guest Ledger is a promise—and tonight, three pages are burning gold.',
    artId: 'card_alt_050',
    altArtId: 'card_alt_050',
    paletteAccent: '#E0782F',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Set 01 Lead Protagonists — Standalone Mythics (051–052) ──────────────
  {
    id: 'solenne-wind-rider',
    name: 'Solenne, Wind-Rider of the Mist-Wall',
    essenceCost: 4,
    domain: 'Horizon',
    typeLine: 'Mythic Hero — Wayfarer',
    rarity: 'mythic',
    power: 3,
    resolve: 4,
    prosperity: 1,
    keywords: ['Airborne'],
    havenAbilityText: '[Action, Exhaust]: Give target friendly Unit +1 Power until Dusk (or Airborne until Dusk if you hold the Bell-Court Initiative).',
    battlefieldAbilityText: 'Airborne. Whenever Solenne attacks an enemy Landmark or Hearth, draw 1 card, then discard 1 card (skip the discard if you hold the Bell).',
    rulesText: 'Haven [Action, Exhaust]: Give a friendly Unit +1 Power until Dusk (or Airborne if you hold the Bell).\nBattlefield: Airborne. Whenever Solenne attacks an enemy Landmark or Hearth, draw 1, discard 1 (skip discard if you hold the Bell).',
    flavorText: 'A map only tells you where yesterday’s tide stood. Step into the updraft, and the horizon writes itself.',
    artId: 'card_art_051',
    altArtId: 'card_alt_051',
    heroArtId: 'card_hero_051',
    paletteAccent: '#D89A48',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'kestrel-sun-hawk',
    name: 'Kestrel, Sun-Hawk of the Rim',
    essenceCost: 3,
    domain: 'Horizon',
    typeLine: 'Mythic Companion — Wayfarer',
    rarity: 'mythic',
    power: 3,
    resolve: 3,
    prosperity: 0,
    keywords: ['Airborne', 'Swift'],
    rulesText: 'Airborne, Swift. Whenever Kestrel attacks, peek at the defending player’s face-down Ward Slot; you may pay 1 Ember to disarm and discard that Tactic.',
    flavorText: 'Compass needles spin madly in a Mist Tide. Kestrel simply banks into the sun-break and expects you to keep up.',
    artId: 'card_art_052',
    altArtId: 'card_hero_052',
    heroArtId: 'card_hero_052',
    paletteAccent: '#C97A32',
    supportsBorderless: true,
    supportsShowcase: true,
  },
];

const TOTAL_CARDS_STR = String(RAW_CARDS.length).padStart(3, '0');

export const MOCK_SET: CardDefinition[] = RAW_CARDS.map((card, index) => ({
  ...card,
  emberCost: card.emberCost ?? card.essenceCost,
  setNumber: `${String(index + 1).padStart(3, '0')}/${TOTAL_CARDS_STR}`,
}));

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
 * Generates an Ink & Ember booster pack with randomized pull order:
 * - Composition: 3 Common, 2 Uncommon, 1 Rare (80%) or Mythic (20%),
 *   1 Guaranteed Bonus (40% Borderless, 35% Grimoire Showcase, 25% Gilded Foil),
 *   and ~15% optional Double-Hit (Rare/Mythic in Borderless/Showcase + Gilded Foil).
 * - Cards are Fisher-Yates shuffled and assigned sequential slotIndex and
 *   spreadIndex (0..7) so every card lands on the table in exact pulled order
 *   (pulls 1–4 across the top arc left-to-right, pulls 5–7/8 across the bottom row).
 */
export function generatePack(options: GeneratePackOptions = {}): PackCardInstance[] {
  const packId = options.packId ?? `pack-${Date.now()}`;
  const override = options.override ?? 'none';
  const rng = options.rng ?? Math.random;
  const doubleHitChance = options.doubleHitChance ?? 0.15;

  const instances: PackCardInstance[] = [];

  // 3 distinct Commons -> top arc spread slots 0..2
  const commons = pickDistinct(BY_RARITY.common, 3, rng);
  commons.forEach((card, idx) => {
    instances.push({
      instanceId: `${packId}-s${idx}-${card.id}`,
      card,
      slotIndex: idx,
      spreadIndex: idx,
      slotRole: 'common',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // 2 distinct Uncommons -> spread slots 3..4
  const uncommons = pickDistinct(BY_RARITY.uncommon, 2, rng);
  uncommons.forEach((card, idx) => {
    const spreadIndex = 3 + idx;
    instances.push({
      instanceId: `${packId}-s${spreadIndex}-${card.id}`,
      card,
      slotIndex: spreadIndex,
      spreadIndex,
      slotRole: 'uncommon',
      frameTreatment: 'standard',
      isGildedFoil: false,
    });
  });

  // Rare (80%) or Mythic (20%) -> hero bottom-center spread slot 5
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
    spreadIndex: 5,
    slotRole: 'rare_or_mythic',
    frameTreatment: 'standard',
    isGildedFoil: false,
  });

  const heroIds = new Set<string>([slot5Card.id]);

  // Guaranteed Bonus Slot -> hero bottom-right spread slot 6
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
  } else if (override === 'hero_portrait') {
    bonusTreatment = 'hero';
    bonusFoil = rng() < 0.5;
    bonusRarity = 'mythic';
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
      // 40% Full-Bleed Borderless (Common alt-art / Uncommon / Rare / Mythic)
      bonusTreatment = 'borderless';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'common', weight: 16 },
          { rarity: 'uncommon', weight: 38 },
          { rarity: 'rare', weight: 32 },
          { rarity: 'mythic', weight: 14 },
        ],
        rng,
      );
    } else if (roll < 0.75) {
      // 35% Grimoire Showcase Alt-Art Frame (Common alt-art / Uncommon / Rare / Mythic)
      bonusTreatment = 'showcase';
      bonusFoil = false;
      bonusRarity = pickWeightedRarity(
        [
          { rarity: 'common', weight: 16 },
          { rarity: 'uncommon', weight: 38 },
          { rarity: 'rare', weight: 32 },
          { rarity: 'mythic', weight: 14 },
        ],
        rng,
      );
    } else {
      // 25% Gilded Foil (any rarity; eligible cards can also pair cleanly with alt-art)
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
      bonusTreatment = 'standard';
    }
  }

  let bonusPool = BY_RARITY[bonusRarity];
  if (bonusTreatment === 'hero') {
    const supported = bonusPool.filter((c) => Boolean(c.heroArtId));
    if (supported.length > 0) bonusPool = supported;
  } else if (bonusTreatment === 'borderless') {
    const supported = bonusPool.filter((c) => c.supportsBorderless);
    if (supported.length > 0) bonusPool = supported;
  } else if (bonusTreatment === 'showcase') {
    const supported = bonusPool.filter((c) => c.supportsShowcase);
    if (supported.length > 0) bonusPool = supported;
  }

  const bonusCard = pickExcluding(bonusPool, heroIds, rng);
  if (
    override === 'none' &&
    bonusTreatment === 'borderless' &&
    bonusCard.heroArtId &&
    rng() < 0.5
  ) {
    bonusTreatment = 'hero';
  } else if (
    override === 'mythic_climax' &&
    bonusCard.heroArtId &&
    rng() < 0.5
  ) {
    bonusTreatment = 'hero';
  } else if (
    override === 'none' &&
    bonusFoil &&
    bonusTreatment === 'standard' &&
    bonusCard.supportsBorderless &&
    bonusCard.supportsShowcase &&
    (bonusRarity === 'rare' || bonusRarity === 'mythic' || Boolean(bonusCard.altArtId)) &&
    rng() < 0.35
  ) {
    if (bonusCard.heroArtId) {
      const r = rng();
      bonusTreatment = r < 1 / 3 ? 'borderless' : r < 2 / 3 ? 'showcase' : 'hero';
    } else {
      bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
    }
  }

  // Guarantee alt-art frames only land on cards supporting them
  if (bonusTreatment === 'hero' && !bonusCard.heroArtId) {
    bonusTreatment = bonusCard.supportsBorderless ? 'borderless' : 'standard';
  }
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
    spreadIndex: 6,
    slotRole: 'bonus',
    frameTreatment: bonusTreatment,
    isGildedFoil: bonusFoil,
  });

  // Optional ~15% surprise Double-Hit bonus card -> hero bottom far-right spread slot 7
  const spawnDoubleHit =
    override === 'double_hit' ||
    (override !== 'standard' && rng() < doubleHitChance);

  if (spawnDoubleHit) {
    const doubleRarity: Rarity = rng() < 0.4 ? 'mythic' : 'rare';
    const doubleCard = pickExcluding(BY_RARITY[doubleRarity], heroIds, rng);
    const doubleTreatment: CardFrameTreatment = doubleCard.heroArtId
      ? (() => {
          const r = rng();
          return r < 1 / 3 ? 'borderless' : r < 2 / 3 ? 'showcase' : 'hero';
        })()
      : rng() < 0.5
        ? 'borderless'
        : 'showcase';
    instances.push({
      instanceId: `${packId}-s7-${doubleCard.id}`,
      card: doubleCard,
      slotIndex: 7,
      spreadIndex: 7,
      slotRole: 'double_hit',
      frameTreatment: doubleTreatment,
      isGildedFoil: true,
    });
  }

  // Unbiased Fisher-Yates shuffle so every flip can surprise with a Rare/Mythic/Bonus
  for (let i = instances.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)) % (i + 1);
    const tmp = instances[i];
    instances[i] = instances[j];
    instances[j] = tmp;
  }
  instances.forEach((inst, idx) => {
    inst.slotIndex = idx;
    inst.spreadIndex = idx;
  });

  return instances;
}
