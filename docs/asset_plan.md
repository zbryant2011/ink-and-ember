# Ink & Ember — Asset Plan, Style Bible & 30-Card Cast Blueprint

> **Vision:** Visceral, cozy, and **bright**—evoking walking up to the *Hearthstone* tavern for the first time, being welcomed by the Innkeeper, and meeting an unforgettable cast of sunlit craft-guild heroes, artisans, and companions through opening packs.  
> **Art Target:** Solarpunk hand-drawn illustration shifted toward classic *Magic: The Gathering* painterly craft and *Hearthstone*'s inviting warmth—grounded, expressive, and deliberately free of standard AI fantasy tropes.

---

## 1. Visual Style Lock & Anti-AI-Slop Guardrails

### Master Style Prefix (Prepend to All Nano Banana 3 & Concept Prompts)
> *"Traditional hand-drawn fantasy illustration in expressive sepia fountain-pen ink linework layered with matte hand-painted gouache and opaque watercolor on textured cold-press watercolor paper. Sunlit solarpunk conservatory meets cozy craft-guild tavern fantasy—warm golden-hour natural daylight, lush botanicals, hand-worked honey oak, linen, ceramic, and brushed brass. Classic Magic: The Gathering narrative brushwork and grounded human anatomy blended with Hearthstone's warm hospitality and bold readable silhouettes (inviting and characterful, not cartoony). Visible brushstroke economy, tactile paper tooth, lived-in clothing and authentic expressive faces. No text, no letters, no watermarks."*

### Explicit Anti-Trope Guardrails (What to Avoid)
- **Never** glossy/airbrushed digital-painting plastic skin or generic symmetrical "AI supermodel" faces.
- **Never** dark smoky voids, harsh teal-and-orange CGI rim lighting, floating neon rune circles, or lens flares.
- **Never** overly spiky video-game armor or sterile 3D-rendered surfaces—every prop should feel handmade, slightly worn, and warm to the touch.
- **Always** ground lighting in real sunlight through timber/glass windows paired with soft warm hearth glow.

### Palette Anchors (*Sunlit Craft-Guild Tavern*)
| Role | Swatch | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Sunlit Honey Oak** | Warm wood | `#B87D4B` | Tabletop frame, rafters, collector's box wood |
| **Sepia Ink** | Deep warm brown | `#2B211B` | Expressive linework, card typography, woodcut showcase border |
| **Aged Parchment** | Warm cream | `#F3EAD8` | Card text boxes, pack stock, sunlight highlights |
| **Botanical Sage** | Living green | `#4A7856` | Woven playmat center, greenhouse foliage, Uncommon accent |
| **Terracotta Ember** | Warm hearth | `#D96831` | Hearth glow, wax seals, Mythic warmth |
| **Burnished Brass** | Matte gold | `#CFA14E` | Collector's box inlay, pack foil sheen, Rare trim, Gilded Foil mask |
| **Morning Cerulean** | Daylight sky | `#6EA6C4` | Skylight shafts, cool shadow bounce so warm golds pop |

---

## 2. Opening Screen Assets (*"Arriving at the Hearth"*)

Goal: The moment the game loads, the player stands at the sunlit threshold of the *Ink & Ember* tavern-conservatory and is warmly welcomed by **Tomas, the Innkeeper**, before smoothly descending onto the gaming table.

| Asset ID | Drop-In Path (`public/assets/opening/...`) | Aspect / Size | Format | Purpose & Composition Notes |
| :--- | :--- | :--- | :--- | :--- |
| `opening_tavern_bg` | `opening/opening_tavern_bg.png` | `16:9` (2K) | Opaque PNG | Sun-drenched golden-hour view looking through an open carved-oak conservatory tavern doorway into a cozy, plant-filled interior with warm hearthlight, hanging glass lanterns, bookshelves, and an inviting oak card table waiting in the midground. |
| `innkeeper_welcome` | `opening/innkeeper_welcome.png` | `3:4` (1536×2048) | Transparent PNG | Native alpha cutout of **Tomas** (older, weathered tavern-apothecary with kind crow's-feet smile, brass spectacles, rolled linen sleeves, ink-stained apron, steaming copper kettle in one hand, gesturing warmly toward the table with the other). Layered separately for subtle idle parallax/breathing. |
| `opening_title_crest` | `opening/opening_title_crest.png` | `16:9` (2048×1024) | Transparent PNG | Hand-inked woodcut & burnished-brass emblem framing the **Ink & Ember** title banner (quill nib, botanical leaf sprig, and small warm hearth flame). |
| `opening_door_vignette` | `opening/opening_door_vignette.png` | `16:9` (2K) | Transparent PNG | Optional foreground framing layer of climbing conservatory ivy, carved timber arch edge, and hanging brass bell to create gentle 3D depth parallax as the pointer moves. |

---

## 3. Main Card-Opening Stage & Packaging Assets (*Bright & Visceral Tabletop*)

Goal: Clicking *"Pull Up a Chair"* transitions directly down onto a **sun-warmed tavern gaming table** where packs, cards, and shadows feel tactile and bright—while keeping the center playmat calm and low-contrast so character illustrations dominate.

| Asset ID | Drop-In Path (`public/assets/...`) | Aspect / Size | Format | Purpose & Composition Notes |
| :--- | :--- | :--- | :--- | :--- |
| `table_playmat` | `stage/table_playmat.png` | `16:9` (2048×1152) | Opaque PNG | Top-down sunlit honey-oak gaming table with warm diagonal afternoon window light shafts; recessed muted sage-linen & stitched warm-leather center playmat (calm low-contrast center for card legibility) with subtle brass corner leaf-inlays and cozy far-edge props (rim of stoneware teacup, brass inkwell, dried rosemary sprig) well clear of card zones. |
| `box_wood_lid` / `box_wood_front` / `box_wood_side` | `box/box_{lid,front,side}.png` | 2K panels | Opaque PNG | Hand-painted sunlit honey-oak & carved cedar collector's box panels with matte burnished brass corner brackets and recessed quill-and-ember lid emblem. |
| `pack_body` | `pack/pack_body.png` | `1024×1792` | Transparent PNG | Sealed warm-cream & terracotta gilded foil-parchment booster pouch with crimped top/bottom seams, hand-drawn botanical astrolabe crest in gold leaf, clean alpha edges, zero text. |
| `pack_tear_strip` | `pack/pack_tear_strip.png` | `256×1792` | Transparent PNG | Isolated vertical right-edge gilded pull-tab strip matching `pack_body` with subtle top tear notch and crisp torn-paper/foil edge mask. |
| `pack_crinkle_normal` | `pack/pack_crinkle_normal.png` | `1024×1024` | Tileable PNG | Subtle heavy parchment-foil crease bump/normal map so sunlight glides realistically across the pouch as you drag it. |
| `card_back` | `cards/card_back.png` | `1024×1434` | Transparent PNG | Rounded-corner card back in warm stitched ochre leather & inlaid brass *Ink & Ember* crest (stylized quill, sunlit botanical wreath, hearth spark), symmetrical, no text. |
| `card_frame_[rarity]` | `cards/frames/frame_{common,uncommon,rare,mythic}.png` | `1024×1434` | Transparent PNG (art cutout) | Hand-inked watercolor-and-brass card frame with transparent art window: **Common** (warm cedar & wrought iron), **Uncommon** (botanical sage & brushed silver), **Rare** (sunlit burnished gold), **Mythic** (terracotta ember & inlaid brass). |
| `card_frame_showcase` | `cards/frames/frame_showcase.png` | `1024×1434` | Transparent PNG (art cutout) | **MTG-Inspired Alt-Art Frame**: Illuminated herbalist-grimoire woodcut border with sepia ink botanical scrollwork, pressed-flower corners, and warm deckled parchment edges. |
| `card_foil_mask` | `cards/masks/foil_mask_{standard,showcase}.png` | `1024×1434` | Grayscale PNG | Selective white-on-black mask isolating **only** brass filigree, corner clasps, and rarity gem bezel so `GildedFoilShader` stays warm and restrained without muddying text or artwork. |
| `vfx_primitives` | `vfx/{dust_puff,ember_spark,sun_ray}.png` | `512×512` | Transparent PNG | Hand-painted watercolor dust puff (kerplunk impact), warm golden ember spark, and soft diagonal sunbeam glow for Rare/Mythic reveals. |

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
| `001` | **Pip, Apprentice Lamp-Lighter** | Character · Emberwright | 1 | Freckled teen balanced on a wooden ladder lighting a stained-glass conservatory lantern with a long brass taper, warm afternoon sun behind them. |
| `002` | **Maren, Greenhouse Pruner** | Character · Botanist | 1 | Straw-hatted young gardener snipping glowing golden chamomile under glass panes, linen apron pockets stuffed with twine and shears. |
| `003` | **Toby, Margin-Ink Runner** | Character · Scribe | 1 | Ink-smudged courier lad hustling past bookshelves balancing a tilting tower of ribbon-tied folios and sealed letters. |
| `004` | **Bramble, Hearthside Tortoiseshell** | Companion · Hearth | 1 | Plump tortoiseshell tavern cat curled happily on a sunlit oak sill beside a steaming copper mug, one ear twitching toward floating dust motes. |
| `005` | **Oren, Copper-Wire Peddler** | Character · Tinker | 2 | Cheerful bearded peddler with a wooden frame pack clinking with brass coils, magnifying lenses, and tiny musical wind-chimes. |
| `006` | **Linnea, Rooftop Glider-Post** | Character · Courier | 2 | Wind-tousled courier strapping canvas-and-bamboo glide-wings atop sunlit terracotta roofs draped with hanging gardens. |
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
| `015` | **Nori, Canopy Seed-Scout** | Character · Courier | 2 | Nimble scout perched high in glasshouse timber rafters, brass spyglass at their eye and a satchel overflowing with winged maple seeds. |
| `016` | **Elowen, Illuminated Bookbinder** | Character · Scribe | 3 | Patient archivist stitching gold thread into a sunlit leather spine surrounded by hanging dyed ribbons and botanical stamps. |
| `017` | **Barnaby, Rafter Lantern-Owl** | Companion · Hearth | 2 | Expressive tawny owl perched on a hanging brass chandelier in warm sunbeams, clutching a terracotta wax-sealed invitation in one talon. |
| `018` | **Rook, Spice-Road Wayfarer** | Character · Courier | 3 | Weathered traveler in a patched ochre cloak unfolding a sun-faded cloth map across a tavern bench, spice jars clinking on their pack. |
| `019` | **First Pour at Sundown** | Moment · Hearth | 2 | Joyful tavern table scene—raised stoneware mugs catching golden-hour light as artisans laugh over scattered cards and sketches. |
| `020` | **The Brass Orrery Lamp** | Relic · Tinker | 3 | Hand-forged celestial brass chandelier gently rotating under the skylight, scattering warm dappled light across ferns and timber beams. |
| `021` | **Letter Unsealed** | Moment · Scribe | 2 | Expressive ink-stained hands cracking a warm terracotta wax seal as delicate golden ink script rises like fragrant steam. |

#### Rares (6 Cards — 4 Iconic Heroes, 2 Landmarks/Relics · Alt-Art Eligible)
| # | Card Name | Category / Circle | Essence | Alt-Art Treatment | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `022` | **Tomas, Hearth-Keep Innkeeper** | Hero · Hearth | 4 | Grimoire Showcase | Our welcoming Opening Screen host in full glory—pouring golden hearth-tea with a warm crinkled smile as sunlight floods the tavern bar. |
| `023` | **Sora, Sun-Ink Cartographer** | Hero · Scribe | 3 | Full-Bleed Borderless & Showcase | Spirited woman in an indigo-dyed linen coat charting luminous golden trade routes across a sprawling table map, brass compass and brushes at her belt. |
| `024` | **Gideon, Keeper of the Glasshouse** | Hero · Botanist | 4 | Full-Bleed Borderless | Silver-bearded master botanist tending a towering citrus-and-luminous-moss tree beneath soaring sunlit conservatory glass. |
| `025` | **Vesper, Ember-Kiln Sculptor** | Hero · Emberwright | 4 | Grimoire Showcase | Dynamic ceramicist coaxing a gentle ribbon of living golden hearthfire between stitched leather gloves to glaze a painted amphora. |
| `026` | **The Conservatory Skylight** | Landmark · Botanist | 3 | Full-Bleed Borderless | Sweeping architectural vista of the tavern's glass-domed botanical loft bathed in noon sunbeams, hanging brass planters, and gliding paper cranes. |
| `027` | **Tomas's Ledger of Guests** | Relic · Scribe | 3 | Grimoire Showcase | Overstuffed leather guestbook open on oak wood, bursting with pressed flowers, character sketches, wax stamps, and softly glowing signatures. |

#### Mythics (3 Cards — Iconic World Legends · Full-Bleed Borderless + Showcase + Gilded Foil)
| # | Card Name | Category / Circle | Essence | Alt-Art Treatment | Brief Illustration & Narrative Hook |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `028` | **Aurelia, Weaver of Living Ink** | Mythic Hero · Scribe | 5 | Borderless + Showcase + Foil | Iconic storyteller standing in a sun-flooded atrium as ink from her sable brush lifts smoothly off the page into golden paper cranes and blooming botanical vines. |
| `029` | **Calder, the Hearth-Heart Smith** | Mythic Hero · Emberwright | 5 | Borderless + Showcase + Foil | Warm-hearted master smith cradling a bright, gentle heart-ember inside an open brass lantern-forge while sunlit stained glass showers mosaic colors over his bench. |
| `030` | **Solenne & Kestrel, Horizon Couriers** | Mythic Hero · Courier | 5 | Borderless + Showcase + Foil | Adventurous wind-rider and her crested sun-hawk perched high on a lush solarpunk bell-tower overlooking terraced green rooftops and sunlit valleys, carrying a gleaming brass dispatch cylinder. |

---

## 5. Production Workflow & Style Calibration

1. **Step 1 — Style Calibration (3 Test Plates):** Generate 3 calibration pieces first:
   - Opening Screen / Innkeeper welcome (`16:9`)
   - Sunlit Tavern Gaming Table & Playmat (`16:9`)
   - Hero Card Art (`Sora, Sun-Ink Cartographer`, `3:4` vertical plate)
2. **Step 2 — Style Feedback & Lock:** Tune ink line weight, gouache saturation, character proportions, and lighting brightness until the style hits the exact *Solarpunk × Hand-Drawn MTG × Warm Hearthstone* sweet spot.
3. **Step 3 — Batch Asset Generation:** Produce the Opening Screen layers, Stage/Packaging textures, Card Frames, and the 30-Card Set in small thematic batches (by Craft Circle) using the locked style reference images for rock-solid visual consistency.

---

## 6. Copy-Paste Style Calibration Prompts (Nano Banana 3 Ready)

Run these three calibration plates first before generating the full 30-card set, then attach the winning hero plate as a **style reference** when batch-generating the rest of Set 01.

### Plate 1 — Opening Screen: Arriving at the Hearth (`16:9`)
> Traditional hand-drawn fantasy illustration in expressive sepia fountain-pen ink linework layered with matte hand-painted gouache and opaque watercolor on textured cold-press watercolor paper. Warm, bright golden-hour welcome scene at the open wooden doorway of a sunlit solarpunk conservatory tavern. An older, weathered, kind-eyed tavern-apothecary innkeeper with crow's-feet smile lines, round brass spectacles, rolled cream linen sleeves, and an ink-stained sage apron stands warmly greeting the viewer, holding a steaming dented copper kettle in one hand and gesturing invitingly toward a sunlit oak card table inside. Lush climbing ivy, glass skylights pouring warm afternoon daylight, hanging ceramic lanterns, bookshelves, and herb bundles fill the cozy interior. Classic Magic: The Gathering hand-drawn narrative illustration craft shifted slightly toward Hearthstone's inviting warmth and bold readable silhouettes, grounded human proportions, not cartoony, visible brushwork and paper grain, zero glossy CGI or airbrushed plastic skin, no floating neon runes, no text, no letters, no watermarks.

### Plate 2 — Main Card-Opening Tabletop & Mat (`16:9`)
> Traditional hand-drawn illustration in sepia ink linework and matte hand-painted gouache and opaque watercolor on textured cold-press paper. Top-down slightly angled view of a bright, cozy sunlit honey-oak tavern gaming table inside a solarpunk botanical conservatory. In the center rests a large calm, low-contrast woven muted sage-linen and stitched warm saddle-leather tabletop playmat with delicate matte brass leaf inlays at the four corners, leaving a clean open center surface where cards will be placed. Warm golden afternoon window light shafts and soft dappled leaf shadows fall diagonally across the wood grain. Along the far outer wooden edges only (well clear of the center playmat) sit the partial rim of a handmade stoneware tea mug, a small glass inkwell with a wooden nib pen, and a sprig of dried rosemary. Grounded tactile tabletop warmth evoking Hearthstone's cozy hospitality with classic Magic: The Gathering painterly craft, bright and inviting, visible brushwork and paper texture, not 3D CGI render, no cards on the mat, no text, no watermarks.

### Plate 3 — Hero Card Benchmark: *Sora, Sun-Ink Cartographer* (`3:4`)
> Traditional hand-drawn collectible card game character illustration in expressive sepia fountain-pen ink linework layered with matte hand-painted gouache and opaque watercolor on textured cold-press watercolor paper. Portrait-oriented narrative illustration of Sora, a spirited young woman cartographer and sun-ink scribe in a practical indigo-dyed linen coat with rolled sleeves, stitched pockets, brass compass, and ink-stained fingers, leaning forward over a sprawling sunlit parchment map in a bright glass-roofed botanical workshop. Delicate golden-amber ink lines glimmer softly off the map as she sketches with a sable brush, sunlit hanging ferns and glass bottles behind her. Classic Magic: The Gathering hand-drawn character illustration craft shifted slightly toward Hearthstone's bold focal readability and vibrant warm sunlit palette (ochre, indigo, sage green, warm amber, cream parchment), expressive authentic lived-in face, grounded anatomy, not cartoony, zero airbrushed CGI sheen, no glowing neon rings, full-bleed illustration with no card border, no text, no letters, no watermarks.

### Batch Prompt Formula for Set 01 (Cards `001`–`030`)
```text
[Master Style Prefix from Section 1]
Subject: [Card Name] — [Illustration & Narrative Hook from Section 4].
Circle Palette Accent: [Hearth: copper/terracotta | Scribe: indigo/cream | Botanist: sage/marigold | Tinker: brass/cerulean | Courier: ochre/cedar].
Framing: [1:1 centered narrative composition with clear silhouette for Standard Frame | 3:4 full-bleed vertical plate with calm lower third for Borderless Alt-Art].
Strict Guardrails: visible ink linework and gouache paper tooth, authentic expressive human/creature features, grounded proportions, bright sunlit daylight, no card frame, no text, no letters, no glossy 3D CGI rendering.
```

