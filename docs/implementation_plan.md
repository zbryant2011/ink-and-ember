# Ink & Ember — Phased Implementation Plan

> **Working Title:** *Ink & Ember* (`ink-and-ember`)  
> **Source Spec:** `tcg_pack_opener_spec.md` (Google Drive)  
> **Target:** Standalone 3D Tactile Booster Box & Pack Opener Vertical Slice (Phase 1: Greybox Game Feel → Phase 2: Art, Alt-Art Frames & Foley Integration)

---

## 1. Locked Design Summary

| Dimension | Locked Decision |
| :--- | :--- |
| **Scope** | Pure tactile pack-opening feel loop first (zero meta-game/backend), backed by clean extensible JSON card data. |
| **Theme & Tone** | **Cozy Tabletop Alchemy** — sitting down at a fine walnut/oak gaming table, tavern, or library with a flair of magic (*Hearthstone* warmth & weight, leaning slightly less cartoony and more grounded/tactile). |
| **Camera & Stage** | Angled 3D tabletop (`~22°–28°` pitch) with subtle dynamic zoom/dolly on pack tearing and 3D card inspection. |
| **Tech Stack** | TypeScript + Vite + React Three Fiber (Three.js) + `@react-three/drei` + Zustand (FSM) + GSAP (timelines/tweens) + Leva (live tuning & debug overrides) + Web Audio API. |
| **Booster Box & Ergonomics** | **8 sealed packs** in an **inlaid wooden/brass collector's box**. Packs launch along staggered Bezier arcs to a fanned pile in the **upper-right corner**. Emptying all 8 packs reveals a tactile **"New Collector's Box"** button. |
| **Pack Material & Tear** | **Gilded foil-parchment pouch** (matte embossed stock + gold-leaf sheen + crimped seams). **Vertical right-edge side-zip tear strip** with resistance snaps at `t = 0.05` and `t = 0.85`, strip curl, and flick-momentum carry-through to `t >= 0.90`. |
| **Pack Cadence** | **7 cards standard** in backwards MTG order: **3 Common → 2 Uncommon → 1 Rare/Mythic → 1 Guaranteed Bonus Slot** (Gilded Foil or Alt-Art Frame), plus a **~15% surprise 8th "Double-Hit" bonus card** tucked underneath. |
| **Card Flip & Telegraphing** | **Hybrid gesture** from a left-of-center stack: click for rhythmic kerplunk flip, OR press-and-drag a corner to slow-roll/peek (`~45°` commit threshold; early release snaps back). Subtle hover rim glint & low hum on Rare/Mythic/Bonus **escalates progressively** as you hold or pull through the flip. |
| **Tabletop Spread** | **2-row tavern spread**: top arc of 4 (Commons/Uncommons) + hero bottom row of 3–4 (Rare/Mythic/Bonus) closer to the camera. All revealed cards remain hover-tiltable in 3D; clicking the upper-right stack sweeps them off and pulls the next pack immediately. |
| **Card Anatomy & Bonus Treatments** | High-DPI dynamic canvas card face: **Title**, **Essence Cost pip**, **Art Window**, **Type Line**, **Rules/Flavor Text**, **Rarity Gem**. Restrained bonus treatments prioritizing MTG-style alt-art frames over loud foil etching: **Gilded Foil** (subtle masked gold/soft-prismatic filigree sheen), **Full-Bleed Borderless**, and **Grimoire / Ink-Etched Showcase Frame**. |
| **Audio & Art Phasing** | **Phase 1:** Pure procedural Web Audio synthesis behind a swappable `SoundEngine` interface + strict greybox procedural textures/shaders + Leva sliders. **Phase 2:** Manifest-driven drop-in swap for **Nano Banana 3** transparent assets and recorded Foley `.wav`/`.mp3` clips. |

---

## 2. System Architecture & Project Structure

```text
ink-and-ember/
├── docs/
│   └── implementation_plan.md       # This phased specification & asset handoff plan
├── public/
│   └── assets/                      # Phase 2 drop-in folder (art, frames, masks, foley)
├── src/
│   ├── main.tsx
│   ├── App.tsx                      # Canvas mount + PackHud + TuningPanel
│   ├── assets/
│   │   └── assetManifest.ts         # Centralized texture/audio registry with procedural fallback
│   ├── state/
│   │   ├── packStore.ts             # Zustand deterministic FSM, box queue, active pack, tuning refs
│   │   └── tuningConfig.ts          # Default physics, timing, shake & debug-override parameters
│   ├── data/
│   │   ├── types.ts                 # CardDefinition, PackCardInstance, Rarity, CardTreatment
│   │   └── mockSet.ts               # 12 Ink & Ember sample cards + backwards pack generator
│   ├── render/
│   │   └── cardCanvasRenderer.ts    # High-DPI (1024x1434) offscreen canvas compositor (Standard, Borderless, Showcase)
│   ├── scene/
│   │   ├── TableStage.tsx           # Camera rig, dynamic zoom controller, warm lighting, walnut/mat table, trauma shake
│   │   ├── BoosterBox.tsx           # Inlaid walnut/brass hinged box + 8-pack Bezier fan-out
│   │   ├── PackStack.tsx            # Upper-right fanned stack + hover lift + drag pickup / click auto-fly
│   │   ├── ActivePack.tsx           # Center-stage gilded parchment pack + vertex-curled vertical side-seam tear
│   │   ├── CardStack.tsx            # Left-of-center face-down stack + hybrid click/slow-roll peek gesture
│   │   ├── CardMesh.tsx             # 3D rounded card with thickness, parabolic kerplunk, progressive aura, 3D inspect tilt
│   │   └── ParticleLayer.tsx        # Instanced dust rings, warm ember sparks, soft gilded burst rays
│   ├── shaders/
│   │   ├── FoilWrapperShader.ts     # Embossed parchment + anisotropic gold-leaf sheen + procedural crinkle normal
│   │   └── GildedFoilShader.ts      # Restrained view-angle gold/prismatic sheen strictly masked to filigree & highlights
│   ├── audio/
│   │   └── soundEngine.ts           # ISoundEngine interface + Web Audio procedural synth + Foley sample override loader
│   └── ui/
│       ├── TuningPanel.tsx          # Leva sliders (feel, timing, camera, shake, debug pack overrides)
│       └── PackHud.tsx              # Minimal pack counter, subtle gesture hint, "New Collector's Box" wax button
└── tests/
    ├── packGenerator.test.ts        # Backwards slot order, rarity weights, surprise 8th card, debug overrides
    └── packStore.test.ts            # Deterministic FSM transitions & invalid-transition guards
```

### Deterministic Finite State Machine (`packStore.ts`)

```mermaid
stateDiagram-v2
    [*] --> BOX_IDLE
    BOX_IDLE --> BOX_OPENING: Click or drag lid up
    BOX_OPENING --> STACK_READY: 8 packs land in upper-right corner
    STACK_READY --> PACK_DRAGGING: Pointer down on top pack
    PACK_DRAGGING --> STACK_READY: Release outside drop zone
    PACK_DRAGGING --> PACK_TEARING: Release inside center zone
    STACK_READY --> PACK_TEARING: Quick click auto-fly
    PACK_TEARING --> CARDS_REVEALING: Tear reaches 90% or flick completes
    CARDS_REVEALING --> PACK_SUMMARY: Final card kerplunks into spread
    PACK_SUMMARY --> PACK_TEARING: Click upper-right stack (packs remaining)
    PACK_SUMMARY --> BOX_EMPTY: Last pack opened & dismissed
    BOX_EMPTY --> BOX_IDLE: Click "New Collector's Box"
```

---

## 3. Card Schema, Treatments & Sample Set (`mockSet.ts`)

### Extensible Card Data Model
Designed so gameplay stats or deckbuilding rules can attach cleanly later without refactoring rendering or pack opening:

```ts
export type Rarity = 'common' | 'uncommon' | 'rare' | 'mythic';
export type CardFrameTreatment = 'standard' | 'borderless' | 'showcase';

export interface CardDefinition {
  id: string;
  setNumber: string;            // e.g. "001/012"
  name: string;
  essenceCost: number;
  typeLine: string;             // e.g. "Reagent — Botanical", "Relic — Brass", "Catalyst — Ember"
  rarity: Rarity;
  rulesText: string;            // Short 1–2 line evocative effect
  flavorText: string;           // Italicized tavern/library lore
  artId: string;                // Maps to assetManifest (procedural glyph in Phase 1, PNG in Phase 2)
  paletteAccent: string;        // Hex accent for greybox emblem & subtle card glow
  supportsShowcase?: boolean;
  supportsBorderless?: boolean;
}

export interface PackCardInstance {
  instanceId: string;
  card: CardDefinition;
  slotIndex: number;            // 0 = top of face-down stack ... last = bottom climax
  slotRole: 'common' | 'uncommon' | 'rare_or_mythic' | 'bonus' | 'double_hit';
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
}
```

### Backwards-Order Pack Generator
- **Slots 0–2 (Top 3):** Common (`standard`, non-foil)
- **Slots 3–4:** Uncommon (`standard`, non-foil)
- **Slot 5:** Rare (`80%`) or Mythic (`20%`)
- **Slot 6 (Guaranteed Bonus):** Weighted roll across:
  - `40%` **Full-Bleed Borderless** (Uncommon / Rare / Mythic)
  - `35%` **Grimoire Showcase Alt-Art Frame** (Uncommon / Rare / Mythic)
  - `25%` **Gilded Foil** (any rarity, can also pair cleanly with Showcase/Borderless on rare rolls)
- **Slot 7 (Surprise ~15% Double-Hit):** Extra shimmering card tucked beneath Slot 6—guaranteed Rare/Mythic in **Borderless** or **Grimoire Showcase** + **Gilded Foil**.
- **Leva Debug Overrides:** Dropdown/toggles to force `Standard`, `Mythic Climax`, `Borderless Bonus`, `Grimoire Showcase`, `Gilded Foil`, or `8-Card Double-Hit` on the next opened pack.

### Sample *Ink & Ember* Card Pool (12 Cards)
- **Commons (4):** *Dried Nightbloom* (Reagent), *Tallow Study Candle* (Relic), *Copper Weighing Tongs* (Tool), *Pressed Fern Monograph* (Script)
- **Uncommons (4):** *Mothwing Tincture* (Draught), *Brass Astrolabe* (Relic), *Soot-Glass Lantern* (Vessel), *Marginalia of Sparks* (Script)
- **Rares (2):** *Alembic of First Dawn* (Apparatus), *Codex of Living Ink* (Tome)
- **Mythics (2):** *Emberheart Crucible* (Mythic Artifact), *The Alchemist's Sovereign Flame* (Mythic Catalyst)

---

## 4. Phase 1: Greybox Game Feel (Detailed Build Steps)

> [!IMPORTANT]
> Phase 1 prioritizes **60fps tactile responsiveness, physics timing, progressive tension, and audio-visual sync** using crisp procedural textures, canvas typography, and synthesized Web Audio. No external image or audio files are required to validate the complete loop.

### Step 1.1 — Project Scaffold, Store & Automated Test Harness
- Initialize Vite + React + TypeScript project (`ink-and-ember`) with `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `gsap`, `leva`, and `vitest`.
- Implement `packStore.ts`, `tuningConfig.ts`, and `mockSet.ts`.
- Add unit tests verifying every FSM transition, backwards slot order, ~15% double-hit distribution, and debug override guarantees.

### Step 1.2 — Tabletop Stage, Dynamic Camera & Lighting (`TableStage.tsx`)
- Build the **Cozy Tabletop Alchemy** greybox stage:
  - Warm dark walnut table perimeter + recessed dark woven leather/neoprene center playmat (procedural weave canvas bump texture in Phase 1).
  - Warm sunlit/candlelit key directional light (`#FFE6C4`) casting soft PCF shadows + cool library-window fill (`#9BB6C9`) + subtle warm rim highlight so metallic brass and gilded foil read clearly.
- Camera rig at `~25°` pitch with damped interpolation targets for:
  - `STAGE_DEFAULT` (full box/stack/mat overview)
  - `STAGE_TEAR` (gentle dolly-in + slight pitch shift so the vertical tear seam fills focal attention)
  - `STAGE_INSPECT` (subtle micro-zoom when inspecting a landed card)
- Trauma-based damped camera shake controller (`shake(trauma)` with rotational + translational noise decay).

### Step 1.3 — Hinged Collector's Box & Corner Pack Fan-Out (`BoosterBox.tsx`, `PackStack.tsx`)
- Procedural inlaid walnut/brass collector's box with separate hinged lid pivot mesh and embossed *Ink & Ember* top plate.
- Click or upward drag on lid → GSAP spring overshoot (`108°`–`114°`) → `120ms` beat → 8 gilded packs launch on `45ms`-staggered 3D Bezier arcs into a fanned pile in the **upper-right corner**, each triggering a pitch-varied leather/parchment landing slap.
- Box smoothly slides/fades off the left edge once emptied.
- `PackStack.tsx`: pointer hover raises the top pack slightly with a golden specular glint; pointer down enters `PACK_DRAGGING` (`+Z` lift, softened shadow, velocity-driven pitch/roll sway); releasing inside center mat snaps into `PACK_TEARING`; quick click (<180ms, <6px move) auto-flies the pack cleanly to center.

### Step 1.4 — Gilded Foil-Parchment Pack & Side-Seam Tear (`ActivePack.tsx`, `FoilWrapperShader.ts`)
- Custom subdivided pack body mesh + detachable right-edge vertical tear strip mesh with subtle top pull-notch and crimped top/bottom ridges.
- `FoilWrapperShader.ts`: matte embossed parchment base blended with a procedural crinkle normal map and a pointer-reactive warm gold-leaf anisotropic reflection band.
- **Tear Mechanics (`t ∈ [0, 1]`):**
  - Pointer grabs the highlighted right-edge tab and drags downward along the seam vector.
  - Non-linear resistance shaping at `t = 0.05` (initial puncture snap + micro haptic shake) and `t = 0.85` (final break-through resistance).
  - Vertex deformation curls/peels the separated strip outward along `t`, exposing a dark sleeve interior and stacked card edges inside.
  - Tracks drag velocity (`dt / dTime`): modulates continuous procedural crinkle audio volume/pitch AND feeds flick-momentum physics so a brisk downward flick carries cleanly past `t >= 0.90`.
  - Crossing `t >= 0.90` triggers a crisp parchment-foil pop, flings the torn strip & pouch off-screen, and smoothly slides the 7 (or 8) face-down cards to the **left-of-center stack**.

### Step 1.5 — High-DPI Card Compositor & Gilded Foil Shader (`cardCanvasRenderer.ts`, `GildedFoilShader.ts`)
- Offscreen `1024×1434` canvas renderer generating cached `THREE.CanvasTexture` fronts (with proper anisotropy & sRGB color space) for all three layout templates:
  1. **Standard Alchemy Frame:** Ornate border tinted by rarity (Iron/Slate Common, Silver/Teal Uncommon, Burnished Gold Rare, Ember/Crimson-Gold Mythic), Title, top-right Wax/Gem Essence Cost, crisp framed Art Window, Type Line, Rules & Flavor box, Rarity Gem.
  2. **Full-Bleed Borderless (Alt-Art):** Art fills the entire card edge-to-edge; crisp translucent dark-parchment scrim at bottom holds legible title/type/rules; thin gilded hairline border.
  3. **Grimoire Showcase (Alt-Art Frame):** Illuminated manuscript / woodcut-inspired frame with botanical ink scrollwork, brass corner astrolabe filigree, and archival serif typography.
- Phase 1 draws sharp geometric alchemical illustrations/sigils inside the art region so visual hierarchy and alt-art distinction are unmistakable even before Phase 2 art arrives.
- `GildedFoilShader.ts`: restrained view-angle gold + subtle warm prismatic reflection (`dot(viewDir, normal)`) multiplied by a grayscale `foilMask` isolating frame filigree, corner clasps, rarity gem, and subtle emblem highlights—keeping rules text crisp and avoiding harsh full-card rainbow etching.

### Step 1.6 — Hybrid Card Flip, Progressive Telegraphing & 2-Row Spread (`CardStack.tsx`, `CardMesh.tsx`, `ParticleLayer.tsx`)
- **Face-Down Stack:** Left-of-center with accurate card thickness, subtle hand-stacked yaw jitter, and warm back-crest texture.
- **Hybrid Flip Gesture:**
  - **Quick Click:** Immediately launches the parabolic 180° flip arc to its assigned 2-row tavern spread slot.
  - **Slow-Roll / Corner Peek (Press + Drag):** Grabbing and dragging peels/tilts the card along the drag vector (up to `~65°` live preview), exposing the card's border color, alt-art frame edge, and gilded glint. Releasing below `~45°` (without flick velocity) springs it softly back face-down; crossing `~45°` or flicking commits the full slam into its spread slot.
- **Progressive Escalation Matrix:**

| Rarity / Treatment | Hover Hint (Subtle) | Hold / Slow-Roll Escalation (Grows Bolder) | Flip Duration | Apex Hang | Shake Trauma | Kerplunk Payoff |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Common** | None | None (crisp tactile bend only) | `260ms` | `0ms` | `0.12` | Woody tabletop thud + faint dust puff |
| **Uncommon** | Faint silver rim glint | Gentle shimmer + soft glass overtone | `320ms` | `35ms` | `0.25` | Deeper thud + soft brass/glass chime |
| **Rare** | Warm gold rim pulse + low hum | Glow widens, amber sparks rise, hum swells in pitch/warmth | `430ms` | `115ms` | `0.50` | Heavy kerplunk + warm gold dust ring + resonant triad |
| **Mythic / Alt-Art Bonus** | Ember-gold aura + low resonant drone | Intense ember rim glow, curling dust motes, rising harmonic chord swell | `560ms` | `210ms` | `0.82` | Dramatic slam + ember spark burst + soft gilded rays + celebratory alchemy sting |

- **2-Row Tavern Spread Coordinates:**
  - **Top Arc (Slots 0–3):** 4 Commons/Uncommons gently arced across the upper-center mat.
  - **Hero Bottom Row (Slots 4–6, dynamically re-spacing to 4 slots if Slot 7 Double-Hit triggers):** Positioned slightly closer to the angled camera so the Rare/Mythic and Bonus Alt-Art/Foil cards feel big and centerpiece-worthy.
- **Summary & Instant Next Pack:**
  - Hovering any landed card tilts it smoothly in 3D toward the pointer (showcasing gilded foil shimmer); clicking a landed card briefly lifts it into hero inspect focus (click again or Esc to return).
  - Clicking the upper-right pack stack sweeps the current spread cleanly off the left edge and launches the next pack straight to center.

### Step 1.7 — Procedural Web Audio Engine (`soundEngine.ts`) & Leva Tuning (`TuningPanel.tsx`)
- `ISoundEngine` interface with procedural Web Audio synthesis in Phase 1:
  - **Box Lid:** Creaky walnut hinge + brass latch click.
  - **Pack Fan-Out Slaps:** Pitch-randomized filtered noise transient + low body thump.
  - **Tear Crinkle:** Bandpass-filtered noise + rapid micro-crackles whose gain & center frequency track drag velocity, plus distinct snap transients at `t = 0.05`, `t = 0.85`, and `t = 0.90` pop.
  - **Progressive Hold/Peek Swell:** Continuous harmonic oscillator/filter bank driven directly by `escalation ∈ [0, 1]`.
  - **Kerplunk Thud & Rarity Stings:** Pitch-enveloped low sine (`130Hz → 42Hz`) + woody transient noise + alchemy bell/harp arpeggio stings scaled by rarity.
- Every sound slot checks `assetManifest.audioOverrides[id]` first so Phase 2 recorded Foley `.wav`/`.mp3` files drop right in with zero code changes.
- `TuningPanel.tsx`: Collapsible Leva panel (hidden/compact toggle via keyboard shortcut `T`) exposing camera pitch, tear resistance, flip timing, apex hang, kerplunk squash, shake intensity, audio volume, and pack debug overrides.

---

## 5. Phase 2: Art, Alt-Art Frames & Foley Integration

### Locked *Ink & Ember* Art Direction Prefix (for Nano Banana 3)
Use this exact prefix across every Nano Banana 3 generation so lighting, brushwork, and palette remain 100% cohesive:

> **Style Lock Prefix:** *"Cozy tabletop alchemy illustration, grounded painterly oil-and-ink craft with crisp silhouettes and tactile physical materials, warm candlelit library studio lighting, rich palette of dark walnut (`#2A1E17`), sepia ink (`#1A1614`), aged parchment (`#EDE3CF`), burnished brass (`#C89B54`), hearth ember (`#E06D2B`), and botanical emerald (`#2E6B52`), inspired by classic fantasy tabletop art, refined and non-cartoony, zero baked text or letters."*

### Nano Banana 3 Asset Manifest & Prompt Kit

| Asset ID | Drop-In Path (`public/assets/...`) | Resolution | Format | Nano Banana 3 Technique & Prompt Direction |
| :--- | :--- | :--- | :--- | :--- |
| `box_wood_panels` | `box/box_front.png`, `box_lid.png`, `box_side.png` | 2K | Opaque PNG | Flat orthographic panels of an inlaid dark walnut collector's box with recessed burnished brass filigree corner clasps and a central embossed quill-and-ember emblem. Use **layer splitting** to separate the brass crest for metallic roughness mapping. |
| `pack_body` | `pack/pack_body.png` | `1024×1792` | Transparent PNG | Native **alpha transparency**. Front-facing sealed gilded foil-parchment booster pouch, crimped top and bottom seams, subtle embossed alchemical astrolabe crest in gold leaf on dark warm parchment stock, clean silhouette, no text. |
| `pack_tear_strip` | `pack/pack_tear_strip.png` | `256×1792` | Transparent PNG | **Object isolation / local edit** on `pack_body` isolating the vertical right-edge gilded pull-tab strip with top tear notch and crisp matching torn-edge mask. |
| `pack_crinkle_normal` | `pack/pack_crinkle_normal.png` | `1024×1024` | Tileable PNG | Seamless subtle creased heavy parchment-foil height/bump texture (auto-converted to tangent-space normal map or loaded as bumpMap). |
| `card_back` | `cards/card_back.png` | `1024×1434` | Transparent PNG | Native **alpha transparency** with rounded corners. Symmetrical dark leather & embossed brass *Ink & Ember* crest (stylized quill nib + glowing hearth ember), fine engraved filigree border, no text. |
| `card_frame_[rarity]` | `cards/frames/frame_{common,uncommon,rare,mythic}.png` | `1024×1434` | Transparent PNG (art cutout) | Generate one master ornate alchemy card frame with transparent center art window; use **multi-turn local edit + hex control** for Iron/Slate (Common), Silver/Teal (Uncommon), Burnished Gold (Rare), and Ember-Gold (Mythic). |
| `card_frame_showcase` | `cards/frames/frame_showcase.png` | `1024×1434` | Transparent PNG (art cutout) | **MTG-style Alt-Art Showcase Frame**: illuminated alchemical grimoire manuscript border with sepia ink botanical scrollwork, brass astrolabe corners, and warm deckled parchment margins. |
| `card_foil_mask` | `cards/masks/foil_mask_standard.png`, `foil_mask_showcase.png` | `1024×1434` | Grayscale PNG | High-contrast white-on-black mask isolating **only** the brass filigree, corner clasps, and rarity gem bezel so `GildedFoilShader` shimmers tastefully without muddying rules text. |
| `card_art_01..12` | `cards/art/{artId}.png` | `1024×1024` (Standard) & `1024×1434` (Borderless Alt-Art) | Opaque PNG | Generate 12 cohesive illustrations with the Style Lock Prefix—escalating from grounded study tools/herbs (Commons) to luminous brass apparatus and sovereign flame (Mythics), plus 3–4 vertical full-bleed variants for Borderless pulls. |
| `table_playmat` | `stage/table_playmat.png` | `2048×1152` | Opaque PNG | Top-down dark woven leather-and-linen tabletop mat framed by warm oiled walnut wood edges, subtle matte vignette and faint stitched brass corner compass watermark; low-contrast center so lit cards pop. |
| `vfx_primitives` | `vfx/dust_puff.png`, `ember_spark.png`, `gilded_ray.png` | `512×512` | Transparent PNG | Native **alpha transparency**: soft warm parchment dust cloud, crisp ember spark flare, and soft candlelit volumetric ray. |

### Phase 2 Foley Audio Drop-In Slots (`public/assets/audio/`)
Optional `.wav`/`.mp3` overrides read automatically by `soundEngine.ts`:
- `box_latch_open.wav`, `pack_slap_01..03.wav`, `pack_tear_loop.wav`, `pack_tear_pop.wav`
- `card_slide.wav`, `card_kerplunk_light.wav`, `card_kerplunk_heavy.wav`
- `sting_uncommon.wav`, `sting_rare.wav`, `sting_mythic.wav`

---

## 6. Verification & Acceptance Criteria

### Phase 1 Acceptance (Greybox Game Feel)
- **Automated:** `npm run build` (`tsc` + `vite build`) passes cleanly; `vitest` suite passes for FSM state guards, 7-card backwards order, ~15% 8th-card double-hit logic, and Leva debug overrides.
- **Interactive 60fps Feel Check (verified in headless/live browser):**
  1. Open the walnut/brass collector's box → 8 packs arc smoothly to the upper-right corner stack.
  2. Drag a pack (with tilt sway + dynamic shadow) into the center mat, or quick-click to auto-fly.
  3. Pull the right-edge tear strip downward: verify puncture snap (`5%`), continuous velocity-reactive crinkle audio, curled strip geometry, break-through (`85%`), flick momentum completion, and wrapper pop (`90%`).
  4. Flip cards using both **quick click** and **slow-roll corner peek** (confirm releasing <45° snaps back face-down, and Rare/Mythic/Bonus hover hints grow noticeably bolder while holding/peeking).
  5. Confirm 2-row tavern spread layout (4 top arc + 3–4 hero bottom row), distinct Common vs. Mythic kerplunk weight & camera shake, hover-tilt inspection, and zero-friction next-pack sweep from the upper-right stack.
  6. Confirm Leva panel tunes physics live and forces Borderless, Grimoire Showcase, Gilded Foil, and 8-Card Double-Hit packs on demand.

### Phase 2 Acceptance (Art & Shader Drop-In)
- All Nano Banana 3 assets load via `assetManifest.ts` with zero alpha haloing or aspect distortion.
- Dynamic canvas card typography remains razor-sharp at all zoom levels across Standard, Full-Bleed Borderless, and Grimoire Showcase frames.
- Gilded Foil shimmer reacts smoothly to pointer tilt strictly within masked filigree/highlights without washing out card readability.
