import type {
  CardDefinition,
  CardFrameTreatment,
  DebugPackOverride,
  PackCardInstance,
  Rarity,
} from './types';

/**
 * Ink & Ember — Unified Initial Card Set (50 Cards: 001–050)
 * 17 Common · 14 Uncommon · 13 Rare · 6 Mythic
 * 25 Living Ink / Alt-Art plates (including 6 primary Living Ink showcase plates).
 * setNumber denominators are derived dynamically from RAW_CARDS.length.
 */
const RAW_CARDS: Array<Omit<CardDefinition, 'setNumber'>> = [
  // ── Commons (12) ──────────────────────────────────────────────────────────
  {
    id: 'pip-lantern-runner',
    name: 'Pip, Dusk-Watch Lantern-Runner',
    essenceCost: 1,
    typeLine: 'Character — Emberwright',
    rarity: 'common',
    rulesText: 'Kindle a ridge-ward lantern with a live ember coal to keep evening mist at bay.',
    flavorText: 'First up the ladder, last down off the ridge—Pip never lets the valley go dark.',
    artId: 'card_art_001',
    paletteAccent: '#D96831',
  },
  {
    id: 'maren-cliff-herbalist',
    name: 'Maren, Cliff-Terrace Herbalist',
    essenceCost: 1,
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    rulesText: 'Gather Sun-Dew Blossoms at first thaw to brew one clarifying fever-tonic.',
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
    typeLine: 'Character — Scribe',
    rarity: 'common',
    rulesText: 'Carry a wax-warded charter past any frontier gate without breaking its oath-seal.',
    flavorText: 'One sharp note on his brass whistle cuts clean through stray ridge charms.',
    artId: 'card_art_003',
    paletteAccent: '#4B6382',
  },
  {
    id: 'bramble-threshold-sentinel',
    name: 'Bramble, Threshold Sentinel',
    essenceCost: 1,
    typeLine: 'Companion — Hearth',
    rarity: 'common',
    rulesText: 'Stand guard at the oak doorway; reveal stray ash-sprites or counterfeit ink on arrival.',
    flavorText: 'Tomas trusts three bells, two locks, and the notched ear of a very stubborn cat.',
    artId: 'card_art_004',
    altArtId: 'card_alt_004',
    paletteAccent: '#C87A42',
    supportsBorderless: true,
    supportsShowcase: true,
  },
  {
    id: 'oren-tinker-smith',
    name: 'Oren, Ridge-Road Tinker-Smith',
    essenceCost: 2,
    typeLine: 'Character — Artificer',
    rarity: 'common',
    rulesText: 'Mend a cracked expedition compass or ward-lantern on the trail with sun-brass solder.',
    flavorText: 'A broken bezel three days from town is just a short walk to Oren’s repair cart.',
    artId: 'card_art_005',
    paletteAccent: '#CFA14E',
  },
  {
    id: 'linnea-glider-courier',
    name: 'Linnea, High-Gale Glider-Courier',
    essenceCost: 2,
    typeLine: 'Character — Wayfarer',
    rarity: 'common',
    rulesText: 'Ride thermal gusts across chasm passes to deliver storm warnings ahead of the squall.',
    flavorText: 'When valley bridges wash out, every town watches the terracotta spires for canvas wings.',
    artId: 'card_art_006',
    paletteAccent: '#B87D4B',
  },
  {
    id: 'hearth-moth-guides',
    name: 'Hearth-Moth Guides',
    essenceCost: 1,
    typeLine: 'Companion — Emberwright',
    rarity: 'common',
    rulesText: 'Release a warm drift of paper-winged guides that pull lost scouts toward lit shelter.',
    flavorText: 'Even inside whiteout fog, they always turn their ember glow back toward the inn.',
    artId: 'card_art_007',
    paletteAccent: '#E07B39',
  },
  {
    id: 'davos-provisioner',
    name: "Davos, Wayfarer's Provisioner",
    essenceCost: 2,
    typeLine: 'Character — Hearth',
    rarity: 'common',
    rulesText: 'Bake Ember-Crust trail loaves infused with hearth warmth to sustain a winter crossing.',
    flavorText: 'Three days into the blizzard pass, break the crust and smell the inn oven again.',
    artId: 'card_art_008',
    paletteAccent: '#C46F38',
  },
  {
    id: 'fenn-storm-alchemist',
    name: 'Fenn, Storm-Catch Alchemist',
    essenceCost: 2,
    typeLine: 'Character — Herbalist',
    rarity: 'common',
    rulesText: 'Distill first-thunder rainwater with alpine roots into flasks that clear mist-sickness.',
    flavorText: 'Everyone closes their shutters at the first rumble. Fenn sets out the copper pans.',
    artId: 'card_art_009',
    paletteAccent: '#588B65',
  },
  {
    id: 'first-ember-of-the-hearth',
    name: 'First Ember of the Hearth',
    essenceCost: 1,
    typeLine: 'Moment — Hearth',
    rarity: 'common',
    rulesText: 'Wake the day’s hearthfire from the Solstice Coal, restoring gentle warmth to the room.',
    flavorText: 'Before the kettle whistles or the ledger opens, old hands bless the morning spark.',
    artId: 'card_art_010',
    paletteAccent: '#D96831',
  },
  {
    id: 'oath-ground-indigo',
    name: 'Oath-Ground Indigo',
    essenceCost: 1,
    typeLine: 'Relic — Scribe',
    rarity: 'common',
    rulesText: 'Bind a map or sworn compact in sun-mica pigment so neither rain nor fire fades it.',
    flavorText: 'Cheap ink forgets a promise by autumn. Guild indigo remembers a century.',
    artId: 'card_art_011',
    paletteAccent: '#3E5678',
  },
  {
    id: 'field-book-outer-reaches',
    name: 'Field-Book of the Outer Reaches',
    essenceCost: 1,
    typeLine: 'Relic — Herbalist',
    rarity: 'common',
    rulesText: 'Consult pressed alpine flora and margin warnings to tell true roots from mist-lures.',
    flavorText: 'Mud-stained corners mark every lesson learned far beyond the lantern posts.',
    artId: 'card_art_012',
    paletteAccent: '#547D5B',
  },

  // ── Uncommons (9) ─────────────────────────────────────────────────────────
  {
    id: 'halima-glasswright',
    name: 'Halima, Sun-Lens Glasswright',
    essenceCost: 3,
    typeLine: 'Character — Emberwright',
    rarity: 'uncommon',
    rulesText: 'Shape molten amber optics that throw daylight signal beams twenty leagues across the mist.',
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
    typeLine: 'Character — Artificer',
    rarity: 'uncommon',
    rulesText: 'Calibrate a Sun-Brass pocket chronometer so navigators hold true north through drift zones.',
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
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    rulesText: 'Scan the outer rim from the bell-tower rafters; signal incoming squalls or caravans early.',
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
    typeLine: 'Character — Scribe',
    rarity: 'uncommon',
    rulesText: 'Seal restless Living Ink manuscripts with braided gold-and-linen binding stitches.',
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
    typeLine: 'Companion — Hearth',
    rarity: 'uncommon',
    rulesText: 'Carry an urgent wax-sealed dispatch straight through mountain squalls no glider dares cross.',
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
    typeLine: 'Character — Wayfarer',
    rarity: 'uncommon',
    rulesText: 'Chart the dry-season crossing of the Ashen Saltflats and guide your crew safely ahead.',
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
    typeLine: 'Moment — Hearth',
    rarity: 'uncommon',
    rulesText: 'Raise a golden-hour toast and keep one lantern-lit chair open for returning wayfarers.',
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
    typeLine: 'Relic — Artificer',
    rarity: 'uncommon',
    rulesText: 'Align precision brass rings to forecast safe trade windows and mist-tides weeks ahead.',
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
    typeLine: 'Moment — Scribe',
    rarity: 'uncommon',
    rulesText: 'Crack a terracotta wax seal so golden script rises to commission a new expedition.',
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
    typeLine: 'Hero — Hearth',
    rarity: 'rare',
    rulesText: 'Pour amber solstice-tea for every arriving traveler, rallying the guild table with renewed resolve.',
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
    typeLine: 'Hero — Scribe',
    rarity: 'rare',
    rulesText: 'Trace living golden trade lines that redraw themselves as mountain passes open or shift.',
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
    typeLine: 'Hero — Herbalist',
    rarity: 'rare',
    rulesText: 'Harvest living solstice sap from the Mother-Citron to shield the valleys against the Long Frost.',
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
    typeLine: 'Hero — Emberwright',
    rarity: 'rare',
    rulesText: 'Coax living Hearth-Ember bare-gloved into ceramic lantern wards that never gutter in gale winds.',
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
    typeLine: 'Landmark — Wayfarer',
    rarity: 'rare',
    rulesText: 'Ring the welcome bell whenever a caravan returns, granting every circle open passage.',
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
    typeLine: 'Relic — Scribe',
    rarity: 'rare',
    rulesText: 'Sign your name in sympathetic ink; whenever a signer faces peril, their script flares molten gold.',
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
    typeLine: 'Mythic Hero — Scribe',
    rarity: 'mythic',
    rulesText: 'Lift Sovereign Living Ink from the founding folio into golden cranes and remembered bridges.',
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
    typeLine: 'Mythic Hero — Emberwright',
    rarity: 'mythic',
    rulesText: 'Relight every cold winter hearth across a whole valley from one struck heart-forge coal.',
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
    typeLine: 'Mythic Hero — Wayfarer',
    rarity: 'mythic',
    rulesText: 'Cross the Mist-Wall with hawk-bond windcraft and return bearing seals of a lost sister city.',
    flavorText: '“The world didn’t end at the fog line. It was just waiting for someone to glide across.”',
    artId: 'card_art_030',
    altArtId: 'card_alt_030',
    paletteAccent: '#D89A48',
    supportsBorderless: true,
    supportsShowcase: true,
  },

  // ── Expanded Frontier Roster (031–050) ────────────────────────────────────
  {
    id: 'vessil-salt-glass-broker',
    name: 'Vessil, Salt-Glass Broker',
    essenceCost: 3,
    typeLine: 'Hero · Shellfolk — Artificer',
    rarity: 'rare',
    rulesText: 'Anchor a persistent Ember beacon; trade spent Ink for cross-faction passage and utility.',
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
    typeLine: 'Hero · Barkfolk — Herbalist',
    rarity: 'rare',
    rulesText: 'Turn spent Ink into lasting Ember district growth and shield landmarks from frost or sabotage.',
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
    typeLine: 'Hero · Cinderkin — Kilnspire',
    rarity: 'rare',
    rulesText: 'Overclock Ember extraction for rapid district expansion, risking swift Wild retaliation.',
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
    typeLine: 'Hero · Crowfolk — Freebooter',
    rarity: 'rare',
    rulesText: 'Chart shifting Mist thresholds early and redirect rival raids through frontier subterfuge.',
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
    typeLine: 'Hero · Silkmothfolk — Scribe',
    rarity: 'rare',
    rulesText: 'Amplify ephemeral Living Ink spells and unwrite a rival’s active charter, ward, or buff.',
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
    typeLine: 'Creature · Tidebeast — Wild',
    rarity: 'uncommon',
    rulesText: 'Breach through cracked salt-crust whenever a Mist Tide shifts, crushing unguarded outposts.',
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
    typeLine: 'Creature · Driftkin — Wild',
    rarity: 'common',
    rulesText: 'Bank silently off canyon thermals to ambush airborne scouts or raid lightly guarded caravans.',
    flavorText: 'They do not flap so much as lean into the Mist’s breath—silent until their claws rake the canvas of your glider.',
    artId: 'card_art_037',
    paletteAccent: '#B4693E',
  },
  {
    id: 'lanternjaw-mistlure',
    name: 'Lanternjaw Mistlure',
    essenceCost: 2,
    typeLine: 'Creature · Mistlure — Wild',
    rarity: 'common',
    rulesText: 'Lift a glowing amber throat-bulb like a guild hearth-lantern to lure overextended foes off the road.',
    flavorText: 'Count the lanterns along the Rim-road. If there is one more tonight than there was at sunset, do not step off the cobbles.',
    artId: 'card_art_038',
    paletteAccent: '#D4943A',
  },
  {
    id: 'unbound-inkwrought',
    name: 'Unbound Inkwrought',
    essenceCost: 3,
    typeLine: 'Creature · Inkwrought — Wild',
    rarity: 'uncommon',
    rulesText: 'Leap from an unsealed folio to strike hard, then dissipate unless fed fresh parchment.',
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
    typeLine: 'Creature · Emberbound — Wild',
    rarity: 'uncommon',
    rulesText: 'Radiate kiln-bright heat that warps rival wards and shatters brittle ink-constructs on contact.',
    flavorText: 'Leave a glass-kiln unbanked past midnight and the molten amber forgets the mold—stepping down off the blowpipe on three slender, glowing legs.',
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
    typeLine: 'Creature · Ashsprite — Wild',
    rarity: 'common',
    rulesText: 'Nest in warm flues to pilfer stray Ink reserves and chip away at unguarded hearth-wards.',
    flavorText: 'Leave a pinch of dried sage on the mantle and they will keep your flue clean all winter. Forget twice, and they will eat your ledgers.',
    artId: 'card_art_041',
    paletteAccent: '#DE6F2C',
  },
  {
    id: 'the-pale-cartographer',
    name: 'The Pale Cartographer',
    essenceCost: 5,
    typeLine: 'Mythic Spirit · Threshold — Wild',
    rarity: 'mythic',
    rulesText: 'Stride across raw grass in silver Mist to relocate frontier landmarks and open unblockable crossings.',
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
    essenceCost: 5,
    typeLine: 'Mythic Spirit · Remnant — Wild',
    rarity: 'mythic',
    rulesText: 'Toll frosted bronze bells across the ridge, locking over-extracted Ember engines in a local Long Frost.',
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
    essenceCost: 5,
    typeLine: 'Mythic Spirit · Warden — Wild',
    rarity: 'mythic',
    rulesText: 'Cradle pale jade Mist to shield unspoiled valleys and punish anyone who strips a landmark bare.',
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
    typeLine: 'Landmark · Industrial — Kilnspire',
    rarity: 'uncommon',
    rulesText: 'Generate high-yield persistent Ember to fuel rapid expansion while stirring Wild hostility.',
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
    typeLine: 'Landmark · Outpost — Freebooter',
    rarity: 'uncommon',
    rulesText: 'Exchange Ink and Ember across factions, striking camp to relocate whenever a Mist Tide turns.',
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
    typeLine: 'Tactic · Removal — Subterfuge',
    rarity: 'common',
    rulesText: 'Fling brine-soaked ash into a rival hearth-vent to quench and shatter their persistent Ember district.',
    flavorText: 'You do not need an army to topple a watchtower. One pouch of kiln-brine in the hearth-vent turns a fortress into an icebox by dawn.',
    artId: 'card_art_047',
    paletteAccent: '#8B6A52',
  },
  {
    id: 'counterfeit-wax-and-mistlure',
    name: 'Counterfeit Wax & Mistlure',
    essenceCost: 2,
    typeLine: 'Tactic · Sabotage — Subterfuge',
    rarity: 'common',
    rulesText: 'Plant a forged guild seal and jarred mistlure frond to turn the nearest frontier beast onto a rival hold.',
    flavorText: 'A forged Wayfarer seal points the caravan left; a jarred mistlure frond calls the canyon-pack right. Neither side ever sees the hand that lit the fuse.',
    artId: 'card_art_048',
    paletteAccent: '#B84B35',
  },
  {
    id: 'brass-chronicle-of-kilnspire',
    name: 'The Brass Chronicle of Kilnspire',
    essenceCost: 4,
    typeLine: 'Relic · Chronicle — Kilnspire',
    rarity: 'rare',
    rulesText: 'Unspool Solenne’s frost-sealed cylinder to uncover hidden thresholds and spark a race for new passes.',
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
    typeLine: 'Event · Crisis — Hearth',
    rarity: 'rare',
    rulesText: 'Answer a burning signature by summoning an allied Hero directly onto a contested threshold.',
    flavorText: 'Tomas never locked the front door, because a signature in the Guest Ledger is a promise—and tonight, three pages are burning gold.',
    artId: 'card_alt_050',
    altArtId: 'card_alt_050',
    paletteAccent: '#E0782F',
    supportsBorderless: true,
    supportsShowcase: true,
  },
];

const TOTAL_CARDS_STR = String(RAW_CARDS.length).padStart(3, '0');

export const MOCK_SET: CardDefinition[] = RAW_CARDS.map((card, index) => ({
  ...card,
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
  if (bonusTreatment === 'borderless') {
    const supported = bonusPool.filter((c) => c.supportsBorderless);
    if (supported.length > 0) bonusPool = supported;
  } else if (bonusTreatment === 'showcase') {
    const supported = bonusPool.filter((c) => c.supportsShowcase);
    if (supported.length > 0) bonusPool = supported;
  }

  const bonusCard = pickExcluding(bonusPool, heroIds, rng);
  if (
    override === 'none' &&
    bonusFoil &&
    bonusTreatment === 'standard' &&
    bonusCard.supportsBorderless &&
    bonusCard.supportsShowcase &&
    (bonusRarity === 'rare' || bonusRarity === 'mythic' || Boolean(bonusCard.altArtId)) &&
    rng() < 0.35
  ) {
    bonusTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
  }

  // Guarantee alt-art frames only land on cards supporting them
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
    const doubleTreatment: CardFrameTreatment = rng() < 0.5 ? 'borderless' : 'showcase';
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
