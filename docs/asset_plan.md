# Ink & Ember — Asset Plan, Style Bible & 30-Card Cast Blueprint

> **Vision:** Visceral, cozy, and **bright**—evoking walking up to the *Hearthstone* tavern for the first time, being welcomed by the Innkeeper, and meeting an unforgettable cast of sunlit craft-guild heroes, artisans, and companions through opening packs.  
> **Art Target:** Two-tier sunlit craft-guild fantasy with **subtle solarpunk optimism** woven into the broader worldbuilding (not literal overgrown greenhouses):
> 1. **Card Art & Narrative Scenes:** Loose, impressionistic *alla prima* **oil-on-linen** illustration in the spirit of classic *Magic: The Gathering* oil painters (e.g., Ryan Pancoast's *Thalia, the Survivor*, N.C. Wyeth)—broad confident brushwork, understated facial planes, soft lost-and-found edges, and zero AI-photorealistic gloss.
> 2. **Engine-Rendered Assets (Playmat, Box, Packs, Frames, Props):** **Sharper, crisper, more defined** tactile hand-painted game-engine textures sharing the exact same sunlit honey-oak, sage-linen, parchment, and burnished-brass palette so 3D meshes and UI overlays read cleanly at tabletop scale.

---

## 1. Visual Style Lock & Anti-AI-Slop Guardrails

### Master Style Prefix A — Card Art & Narrative Scenes (*Loose Alla Prima Oil-on-Linen*)
> *"Full-bleed traditional alla prima oil painting on textured linen canvas in the loose, impressionistic painterly style of classic Magic: The Gathering oil artists like Ryan Pancoast and N.C. Wyeth, edge-to-edge painting with zero borders, zero paper margins, and zero vignette. Warm, bright golden-hour craft-guild fantasy with subtle sunlit solarpunk optimism in the architecture and handmade tools (timber beams, warm plaster, mullioned windows, linen, ceramic, and brushed brass—not overgrown greenhouses). Faces, hair, and hands are painted with broad, confident, understated flat-bristle oil brushstrokes and soft lost-and-found edges—features suggested through expressive warm-and-cool planes of light and shadow rather than hyper-defined portrait detail, conveying lively character through posture, gesture, and luminous paint. Visible oil paint texture, subtle linen canvas tooth, zero photorealism, zero hyper-rendered skin pores or eyelashes, zero dark comic ink outlines, zero AI portrait polish, no text, no letters, no watermarks."*

### Master Style Prefix B — Engine-Rendered Tabletop, Packaging & Props (*Crisp Tactile Hand-Painted*)
> *"Full-bleed crisp, sharply defined hand-painted fantasy game-engine texture in rich matte gouache and fine painterly detail, edge-to-edge artwork filling the entire canvas with zero borders, zero paper margins, and zero vignette. Bright, warm, visceral sunlit craft-guild tavern aesthetic—clean wood grain, crisp saddle-leather stitching, sharp burnished brass inlays, taut woven linen, and warm golden afternoon window light. High visual clarity and crisp material edges designed for 3D game-engine rendering and shader overlays, grounded tactile materials that feel handmade and warm to the touch, zero blurry smudges, zero sterile plastic CGI, no greenhouse foliage clutter, no text, no letters, no watermarks."*

### Explicit Anti-Trope Guardrails (What to Avoid)
- **Never** hyper-defined, photorealistic, or glossy/airbrushed "AI portrait" faces (over-rendered eyes, eyelashes, skin pores, or symmetrical stock-model smoothness). Keep character features understated and painterly so expression reads through brushwork, light planes, and posture.
- **Never** add painted outer borders, white paper margins, or soft watercolor vignettes—every plate and texture must be **strictly edge-to-edge full-bleed**.
- **Never** turn every interior into a literal glass-roofed botanical conservatory or jungle of hanging ferns/ivy. Keep solarpunk warmth subtle and atmospheric (sunlight, optimism, handmade brass/wood/ceramic craft) outside dedicated *Botanist* Circle cards.
- **Never** dark smoky voids, harsh teal-and-orange CGI rim lighting, floating neon rune circles, lens flares, or overly spiky video-game armor.
- **Always** ground lighting in real golden-hour sunlight through timber/mullioned windows paired with soft warm hearth glow.

### Palette Anchors (*Sunlit Craft-Guild Tavern*)
| Role | Swatch | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Sunlit Honey Oak** | Warm wood | `#B87D4B` | Tabletop frame, rafters, collector's box wood |
| **Sepia Ink** | Deep warm brown | `#2B211B` | Card typography, woodcut showcase border, crisp prop accents |
| **Aged Parchment** | Warm cream | `#F3EAD8` | Card text boxes, pack stock, sunlight highlights |
| **Botanical Sage** | Living green | `#4A7856` | Woven playmat center, subtle herb accents, Uncommon trim |
| **Terracotta Ember** | Warm hearth | `#D96831` | Hearth glow, wax seals, Mythic warmth |
| **Burnished Brass** | Matte gold | `#CFA14E` | Collector's box inlay, pack foil sheen, Rare trim, Gilded Foil mask |
| **Morning Cerulean** | Daylight sky | `#6EA6C4` | Window skylight bounce, cool shadow balance so warm golds pop |

---

## 2. Opening Screen Assets (*"Arriving at the Hearth"*)

Goal: The moment the game loads, the player stands at the sunlit threshold of the *Ink & Ember* craft-guild tavern and is warmly welcomed by **Tomas, the Innkeeper**, before smoothly descending onto the gaming table. Narrative background & character layers use **Prefix A (Loose Alla Prima Oil-on-Linen)**; crisp UI/emblem overlays use **Prefix B (Crisp Tactile Hand-Painted)**.

| Asset ID | Drop-In Path (`public/assets/opening/...`) | Style Tier | Aspect / Size | Format | Purpose & Composition Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `opening_tavern_bg` | `opening/opening_tavern_bg.png` | **Prefix A** | `16:9` (2K) | Opaque PNG | Edge-to-edge full-bleed golden-hour view looking through an open carved-oak doorway into a cozy timber-and-plaster guild tavern with mullioned windows pouring afternoon sunbeams, a glowing stone hearth, bookshelves, hanging brass lanterns, a single small potted herb on the sill, and an inviting oak card table in the midground. |
| `innkeeper_welcome` | `opening/innkeeper_welcome.png` | **Prefix A** | `3:4` (1536×2048) | Transparent PNG | Native alpha cutout of **Tomas** painted in loose *alla prima* oil brushwork with understated, warm painterly facial planes (brass spectacles, tousled grey hair and beard, rolled cream linen sleeves, worn sage apron, steaming dented copper kettle in one hand, gesturing warmly toward the table with the other). Layered separately for subtle idle parallax/breathing. |
| `opening_title_crest` | `opening/opening_title_crest.png` | **Prefix B** | `16:9` (2048×1024) | Transparent PNG | Crisp, sharply defined woodcut & burnished-brass emblem framing the **Ink & Ember** title banner (quill nib, subtle leaf sprig, and small warm hearth flame). |
| `opening_door_vignette` | `opening/opening_door_vignette.png` | **Prefix B** | `16:9` (2K) | Transparent PNG | Optional foreground parallax framing layer of carved honey-oak timber arch edge, wrought-iron hinge detail, and hanging brass bell (minimal subtle greenery, no overgrown ivy) for gentle 3D depth parallax as the pointer moves. |

---

## 3. Main Card-Opening Stage & Packaging Assets (*Sharp, Bright & Visceral Tabletop*)

Goal: Clicking *"Pull Up a Chair"* transitions directly down onto a **sun-warmed tavern gaming table** where packs, cards, and shadows feel sharp, tactile, and bright—while keeping the center playmat calm and low-contrast so the oil-painted card illustrations dominate. **All Section 3 engine-rendered assets use Master Style Prefix B (Sharper / Crisp Tactile Hand-Painted) with strict edge-to-edge full-bleed framing.**

| Asset ID | Drop-In Path (`public/assets/...`) | Aspect / Size | Format | Purpose & Composition Notes |
| :--- | :--- | :--- | :--- | :--- |
| `table_playmat` | `stage/table_playmat.png` | `16:9` (2048×1152) | Opaque PNG | Sharp, crisply rendered top-down sunlit honey-oak gaming table with soft warm diagonal afternoon window light shafts; recessed calm, low-contrast woven muted sage-linen & crisply stitched saddle-leather center playmat (keep sunlight contrast gentle across the mat center for card legibility) with sharp matte brass corner inlays and clean far-edge props (rim of stoneware mug, glass inkwell with wooden dip pen, brass wax seal) well clear of card zones. Strictly full-bleed, zero outer border, no foliage clutter. |
| `box_wood_lid` / `box_wood_front` / `box_wood_side` | `box/box_{lid,front,side}.png` | 2K panels | Opaque PNG | Crisp, finely detailed hand-painted sunlit honey-oak & carved cedar collector's box panels with sharp matte burnished brass corner brackets and recessed quill-and-ember lid emblem. |
| `pack_body` | `pack/pack_body.png` | `1024×1792` | Transparent PNG | Sharply defined sealed warm-cream & terracotta gilded foil-parchment booster pouch with crisp crimped top/bottom seams, clean botanical astrolabe crest in gold leaf, clean alpha edges, zero text. |
| `pack_tear_strip` | `pack/pack_tear_strip.png` | `256×1792` | Transparent PNG | Isolated vertical right-edge gilded pull-tab strip matching `pack_body` with sharp top tear notch and crisp torn-paper/foil edge mask. |
| `pack_crinkle_normal` | `pack/pack_crinkle_normal.png` | `1024×1024` | Tileable PNG | Clean, crisp heavy parchment-foil crease bump/normal map so sunlight glides realistically across the pouch as you drag it. |
| `card_back` | `cards/card_back.png` | `1024×1434` | Transparent PNG | Crisp rounded-corner card back in warm stitched ochre leather & sharply inlaid brass *Ink & Ember* crest (stylized quill, subtle botanical wreath, hearth spark), symmetrical, no text. |
| `card_frame_[rarity]` | `cards/frames/frame_{common,uncommon,rare,mythic}.png` | `1024×1434` | Transparent PNG (art cutout) | Sharply defined hand-painted wood, parchment, and brass card frame with clean transparent art window: **Common** (warm cedar & wrought iron), **Uncommon** (botanical sage & brushed silver), **Rare** (sunlit burnished gold), **Mythic** (terracotta ember & inlaid brass). |
| `card_frame_showcase` | `cards/frames/frame_showcase.png` | `1024×1434` | Transparent PNG (art cutout) | **MTG-Inspired Alt-Art Frame**: Crisp illuminated herbalist-grimoire woodcut border with clean sepia ink scrollwork, pressed-flower corners, and sharp parchment edges. |
| `card_foil_mask` | `cards/masks/foil_mask_{standard,showcase}.png` | `1024×1434` | Grayscale PNG | Sharp white-on-black mask isolating **only** brass filigree, corner clasps, and rarity gem bezel so `GildedFoilShader` stays warm and restrained without muddying text or artwork. |
| `vfx_primitives` | `vfx/{dust_puff,ember_spark,sun_ray}.png` | `512×512` | Transparent PNG | Clean painterly dust puff (kerplunk impact), crisp warm golden ember spark, and soft diagonal sunbeam glow for Rare/Mythic reveals. |

---

## 4. First Set of 30 Cards — *Set 01: First Pour* (Character-First Cast)

### Set Distribution (Tuned for 8-Pack Collector's Box ≈ 57 Pulls)
- **Rarity Spread:** `12 Common` · `9 Uncommon` · `6 Rare` · `3 Mythic` (**30 Total**)
- **Narrative Balance:** **22 Named Characters & Companions** + **8 Character-Tied Story Moments/Relics**
- **Five Sunlit Craft Circles:** *Hearth & Emberwrights* · *Ink & Folio Scribes* · *Glasshouse Botanists* · *Sun-Brass Tinkers* · *Road & Roof Couriers*
- **Alt-Art / Bonus Treatments:** 9 standout heroes & landmarks receive dedicated **Full-Bleed Borderless** (`1024×1434`) or **Grimoire Showcase** (`1024×1024` inside `frame_showcase`) treatments.

### Complete 30-Card Roster & Illustration Briefs

#### Commons (12 Cards — 9 Characters/Companions, 3 Moments/Relics)
| # | Card Name | Category / Circle | Essence | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- |
| `001` | **Pip, Apprentice Lamp-Lighter** | Character · Emberwright | 1 | Freckled teen balanced on a wooden ladder lighting a warm stained-glass tavern lantern with a long brass taper, afternoon sunbeams behind them. |
| `002` | **Maren, Greenhouse Pruner** | Character · Botanist | 1 | Straw-hatted young gardener snipping glowing golden chamomile under glass panes, linen apron pockets stuffed with twine and shears. |
| `003` | **Toby, Margin-Ink Runner** | Character · Scribe | 1 | Ink-smudged courier lad hustling past bookshelves balancing a tilting tower of ribbon-tied folios and sealed letters. |
| `004` | **Bramble, Hearthside Tortoiseshell** | Companion · Hearth | 1 | Plump tortoiseshell tavern cat curled happily on a sunlit oak sill beside a steaming copper mug, one ear twitching toward floating dust motes. |
| `005` | **Oren, Copper-Wire Peddler** | Character · Tinker | 2 | Cheerful bearded peddler with a wooden frame pack clinking with brass coils, magnifying lenses, and tiny musical wind-chimes. |
| `006` | **Linnea, Rooftop Glider-Post** | Character · Courier | 2 | Wind-tousled courier strapping canvas-and-bamboo glide-wings atop sunlit terracotta roofs with distant wind-vanes and sunlit valleys. |
| `007` | **Cinder-Moth Flurry** | Companion · Emberwright | 1 | Gentle swarm of warm paper-winged moths glowing like tiny sunlit sparks as they dance around dried hanging herbs. |
| `008` | **Davos, Stone-Oven Baker** | Character · Hearth | 2 | Flour-dusted, smiling tavern baker pulling blistered rosemary loaves from a tiled hearth oven with a long wooden peel. |
| `009` | **Fenn, Rain-Barrel Brewer** | Character · Botanist | 2 | Quiet artisan corking sunlit glass bottles of mint-and-ginger tonic at an outdoor timber workbench shaded by grapevines. |
| `010` | **The Morning Kettle** | Moment · Hearth | 1 | Intimate sunlit vignette of Tomas's dented copper kettle steaming in a window beam beside two chipped stoneware mugs. |
| `011` | **Fresh-Ground Indigo** | Relic · Scribe | 1 | Ceramic mortar, glass dropper, and luminous midnight-blue ink swirling across deckled cream parchment beside a brass fountain nib. |
| `012` | **Pressed Sunleaf Clippings** | Relic · Botanist | 1 | Open linen-bound field journal showcasing hand-painted leaf studies and dried golden blossoms pinned with tiny brass tacks. |

#### Uncommons (9 Cards — 6 Characters/Companions, 3 Moments/Relics)
| # | Card Name | Category / Circle | Essence | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- |
| `013` | **Halima, Prism-Glass Blower** | Character · Emberwright | 3 | Focused craftswoman twirling a glowing amber orb on a blowpipe inside a bright, open-windowed glassworks filled with hanging prisms. |
| `014` | **Bram, Clockwork Tea-Master** | Character · Tinker | 2 | Warm-eyed elder tinker tuning a whistling brass-and-porcelain tea contraption while steam curls up into afternoon sunlight. |
| `015` | **Nori, Canopy Seed-Scout** | Character · Courier | 2 | Nimble scout perched high in sunlit timber rafters, brass spyglass at their eye and a satchel overflowing with winged maple seeds. |
| `016` | **Elowen, Illuminated Bookbinder** | Character · Scribe | 3 | Patient archivist stitching gold thread into a sunlit leather spine surrounded by hanging dyed ribbons and brass bookbinding stamps. |
| `017` | **Barnaby, Rafter Lantern-Owl** | Companion · Hearth | 2 | Expressive tawny owl perched on a hanging brass chandelier in warm sunbeams, clutching a terracotta wax-sealed invitation in one talon. |
| `018` | **Rook, Spice-Road Wayfarer** | Character · Courier | 3 | Weathered traveler in a patched ochre cloak unfolding a sun-faded cloth map across a tavern bench, spice jars clinking on their pack. |
| `019` | **First Pour at Sundown** | Moment · Hearth | 2 | Joyful tavern table scene—raised stoneware mugs catching golden-hour light as artisans laugh over scattered cards and sketches. |
| `020` | **The Brass Orrery Lamp** | Relic · Tinker | 3 | Hand-forged celestial brass chandelier gently rotating under a sunlit wooden ceiling, scattering warm dappled light across timber beams. |
| `021` | **Letter Unsealed** | Moment · Scribe | 2 | Expressive ink-stained hands cracking a warm terracotta wax seal as delicate golden ink script rises like fragrant steam. |

#### Rares (6 Cards — 4 Iconic Heroes, 2 Landmarks/Relics · Alt-Art Eligible)
| # | Card Name | Category / Circle | Essence | Alt-Art Treatment | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `022` | **Tomas, Hearth-Keep Innkeeper** | Hero · Hearth | 4 | Grimoire Showcase | Our welcoming Opening Screen host in full glory—pouring golden hearth-tea with a warm crinkled smile as sunlight floods the tavern bar. |
| `023` | **Sora, Sun-Ink Cartographer** | Hero · Scribe | 3 | Full-Bleed Borderless & Showcase | Spirited woman in an indigo-dyed linen coat charting luminous golden trade routes across a sprawling parchment map on an oak drafting table in a sunlit timber-and-plaster guild loft, brass compass and dividers at hand. |
| `024` | **Gideon, Keeper of the Glasshouse** | Hero · Botanist | 4 | Full-Bleed Borderless | Silver-bearded master botanist tending a towering citrus-and-luminous-moss tree beneath soaring sunlit conservatory glass. |
| `025` | **Vesper, Ember-Kiln Sculptor** | Hero · Emberwright | 4 | Grimoire Showcase | Dynamic ceramicist coaxing a gentle ribbon of living golden hearthfire between stitched leather gloves to glaze a painted amphora. |
| `026` | **The Conservatory Skylight** | Landmark · Botanist | 3 | Full-Bleed Borderless | Sweeping architectural vista of the guild's glass-domed botanical loft bathed in noon sunbeams, hanging brass planters, and gliding paper cranes. |
| `027` | **Tomas's Ledger of Guests** | Relic · Scribe | 3 | Grimoire Showcase | Overstuffed leather guestbook open on oak wood, bursting with pressed flowers, character sketches, wax stamps, and softly glowing signatures. |

#### Mythics (3 Cards — Iconic World Legends · Full-Bleed Borderless + Showcase + Gilded Foil)
| # | Card Name | Category / Circle | Essence | Alt-Art Treatment | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `028` | **Aurelia, Weaver of Living Ink** | Mythic Hero · Scribe | 5 | Borderless + Showcase + Foil | Iconic storyteller standing in a sun-flooded timber-and-stone atrium as ink from her sable brush lifts smoothly off the page into golden paper cranes and luminous script. |
| `029` | **Calder, the Hearth-Heart Smith** | Mythic Hero · Emberwright | 5 | Borderless + Showcase + Foil | Warm-hearted master smith cradling a bright, gentle heart-ember inside an open brass lantern-forge while sunlit stained glass showers mosaic colors over his bench. |
| `030` | **Solenne & Kestrel, Horizon Couriers** | Mythic Hero · Courier | 5 | Borderless + Showcase + Foil | Adventurous wind-rider and her crested sun-hawk perched high on a sunlit bell-tower overlooking terraced warm rooftops and sunlit valleys, carrying a gleaming brass dispatch cylinder. |

---

## 5. Production Workflow & Style Calibration

1. **Step 1 — Style Calibration (Completed):** Tested and dialed in the 3 benchmark plates (`Opening Screen / Tomas`, `Tabletop & Playmat`, and `Hero Card / Sora`).
2. **Step 2 — Style Lock (Locked):**
   - **Card Art & Narrative Scenes (`Prefix A`):** Loose *alla prima* oil-on-linen MTG craft (benchmarked to Ryan Pancoast's *Thalia, the Survivor*)—understated painterly facial planes, visible flat-bristle brushwork, subtle solarpunk warmth, zero outer borders/vignettes.
   - **Engine-Rendered Assets (`Prefix B`):** Sharper, crisper, more defined tactile hand-painted textures for the playmat, collector's box, packs, frames, and 3D props—strictly edge-to-edge full-bleed with zero foliage clutter.
3. **Step 3 — Batch Asset Generation & Google Drive Handoff:** Produce the Opening Screen layers, Stage/Packaging textures, Card Frames, and the 30-Card Set in small thematic batches (by Craft Circle), anchoring card batches to the locked oil-on-linen hero reference plates and staging approved raw assets in Google Drive (`Ink & Ember`) for downstream repo integration.

---

## 6. Locked Style Calibration Prompts (Nano Banana 3 Ready)

Use **Plate 1** and **Plate 3** as the visual style anchors for **Prefix A** (loose *alla prima* oil-on-linen card art & narrative scenes), and **Plate 2** as the sharpness/tactility anchor for **Prefix B** (engine-rendered tabletop, packaging, frames, and props).

### Plate 1 — Opening Screen: Arriving at the Hearth (`16:9` · Prefix A)
> Full-bleed traditional alla prima oil painting on textured linen canvas in the loose, impressionistic painterly style of classic Magic: The Gathering oil artists like Ryan Pancoast and N.C. Wyeth, edge-to-edge painting with zero borders or vignettes. Warm golden-hour welcome scene looking through the open carved-oak doorway of a cozy sunlit craft-guild tavern. Slightly pulled-back medium shot of an older, kind-hearted tavern innkeeper in rolled cream linen sleeves and a worn sage apron holding a steaming copper kettle and gesturing warmly toward a sunlit oak card table inside. His face, spectacles, beard, and hands are painted with broad, confident, understated oil brushstrokes and soft lost-and-found edges—features suggested through warm planes of light and cool shadow rather than hyper-defined portrait detail, capturing lively warmth through posture and impressionistic paint rather than crisp lines. Warm timber beams, glowing stone hearth in the depth, mullioned windows pouring golden afternoon sunbeams and dust motes across the room, shelves of books, and one small potted herb on the sill. Rich visible flat-bristle oil brushwork, subtle linen canvas weave, soft atmospheric edge transitions, warm honey-ochre and sunlit cream palette, zero photorealism, zero hyper-rendered skin or individual hairs, zero ink outlines, zero AI portrait polish, no greenhouse roof, no text, no watermarks.

### Plate 2 — Main Card-Opening Tabletop & Mat (`16:9` · Prefix B — Sharp Engine Asset)
> Full-bleed crisp, sharply defined hand-painted fantasy game-engine illustration in rich matte gouache and fine tactile brushwork, edge-to-edge artwork filling the entire canvas with zero borders, zero paper margins, and zero vignette. Top-down view of a bright, warm, sunlit honey-oak tavern gaming table. Centered on the oak planks rests a large calm, low-contrast woven muted sage-linen and crisply stitched warm saddle-leather tabletop playmat with sharp matte burnished brass corner inlays, leaving a clean open center surface where cards will be placed. Soft, gentle diagonal shafts of warm golden afternoon window light fall across the honey-oak wood grain without high-contrast grid shadows muddying the mat center. Along the far outer wooden edges only (well clear of the center playmat) sit the partial rim of a handmade stoneware tea mug, a small glass inkwell with a wooden dip pen, and a brass wax seal stamp. Crisp material definition, clean edges, tactile warmth evoking Hearthstone's cozy hospitality with hand-painted craft ready for 3D game-engine rendering, zero blurry impasto, zero 3D CGI plastic sheen, no greenhouse plants or ferns, no cards on the mat, no text, no watermarks.

### Plate 3 — Hero Card Benchmark: *Sora, Sun-Ink Cartographer* (`3:4` · Prefix A)
> Full-bleed traditional alla prima oil painting on textured linen canvas in the loose, impressionistic painterly style of classic Magic: The Gathering oil artists like Ryan Pancoast and N.C. Wyeth, edge-to-edge painting with zero borders or vignettes. Medium-shot vertical narrative painting of Sora, a spirited young woman cartographer and sun-ink scribe in a practical indigo linen coat with rolled sleeves and brass compass, leaning over a sprawling sunlit parchment map on a heavy oak drafting table inside a warm timber-and-plaster guild loft. Her face, hair, and hands are painted with broad, confident, understated oil brushstrokes and soft lost-and-found edges—features suggested through expressive warm-and-cool planes of light and shadow rather than overly defined portrait details, conveying focus and energy through gesture and loose painterly craft. Bright golden afternoon sunlight streams through a tall mullioned window behind her, illuminating dust motes, rolled scrolls, and brass dividers while luminous golden-amber sun-ink lines glow warmly off the parchment beneath her brush. Visible flat-bristle oil paint texture, subtle linen canvas tooth, soft atmospheric transitions where hair and coat melt into light, rich warm ochre, indigo, and sunlit cream palette, zero photorealism, zero hyper-rendered eyelashes or skin pores, zero ink outlines, zero AI beauty-portrait polish, no greenhouse roof or hanging ferns, no card border, no text, no watermarks.

### Batch Prompt Formula for Set 01 (Cards `001`–`030` · Prefix A)
```text
[Master Style Prefix A from Section 1]
Subject: [Card Name] — [Illustration & Narrative Hook from Section 4].
Circle Palette Accent: [Hearth: copper/terracotta | Scribe: indigo/cream | Botanist: sage/marigold | Tinker: brass/cerulean | Courier: ochre/cedar].
Framing: [1:1 medium-shot narrative composition with clear readable silhouette for Standard Frame | 3:4 full-bleed vertical plate with calm lower third for Borderless Alt-Art].
Strict Guardrails: loose flat-bristle oil brushwork on linen canvas, understated painterly facial planes with soft lost-and-found edges, subtle sunlit warmth (no greenhouse clutter outside Botanist cards), strictly edge-to-edge full-bleed with zero borders/vignettes, no dark comic ink outlines, no photorealistic AI portrait sheen, no card frame, no text, no letters.
```
