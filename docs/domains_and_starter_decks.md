# Ink & Ember — Frontier Domains, Neutral Pool & 4-Protagonist Core Box Decks (v0.1)

> **Status:** Canonical v0.1 Domain & Starter Deck Specification  
> **Companion Specs:** [`docs/core_mechanics_spec.md`](./core_mechanics_spec.md) · [`docs/lore_bible.md`](./lore_bible.md) · [`src/data/mockSet.ts`](../src/data/mockSet.ts)  
> **Scope:** Replaces placeholder 10-guild restrictions with the **6 Frontier Domains + Common Frontier (Neutral)** system, defines all **6 Domain Protagonists**, **6 Domain Home Hearths**, and **8 Tier-1 Foundations** (`36` mix-and-match Core Box combinations), and delivers **4 Complete 40-Card Starter Decks** (`30` unique titles per deck).

---

## 1. The Six Frontier Domains & Neutral Architecture

In *Ink & Ember*, a card's **Domain** defines its philosophical and mechanical role in deckbuilding. **Guilds and Circles** (`Emberwright`, `Scribe`, `Wayfarer`, etc.) exist to flesh out **societal narrative roles and craft traditions** for world-building texture rather than hard card types or mechanics, while **Species and Creature Lineages** (`Shellfolk`, `Barkfolk`, `Cinderkin`, `Plumefolk`, `Silkmothfolk`, `Hornfolk`, `Tidebeast`, `Mistlure`, `Seamstalker`, `Inkwrought`, `Emberbound`, `Remnant`, `Threshold`) remain rich narrative and synergy traits.

### 1.1 Domain Identity Rules
- **Your Turn-0 Deck Identity (`Protagonist + Home Hearth`):**
  - Every **Protagonist** belongs to **1 Primary Domain**.
  - Every **Home Hearth** belongs to **1 Secondary Domain** *(pairing a Protagonist with their matching Domain Hearth for a Mono-Domain build is also legal)*.
  - Your **2 Turn-0 Tier-1 Foundations** and all **40 cards** in your main deck must match **your Protagonist's Domain, your Home Hearth's Domain, or Neutral**.
- **Single-Domain Purity in the Core Box:** All Core Box cards are strictly **Single-Domain or Neutral** (reserving Dual-Domain "Gold" build-arounds for *Beyond-the-Rim* Boosters), ensuring every Domain package mixes and matches cleanly across all **`6 Protagonists × 6 Hearths = 36` legal combinations** with zero dead cards.

### 1.2 The Six Frontier Domains + Neutral Matrix

| Domain | Palette Anchor | Frontier Philosophy | Primary Mechanical Identity |
| :--- | :--- | :--- | :--- |
| **Bastion** | Sandstone & Bronze (`#C8824B`) | Intentional civics, masonry, communal wards, terraced plazas & enduring urban architecture | **`Guard`** garrisons & watchtowers, **`Repair` / `Mend`**, `3–4 Landmark` city-scale bonuses, **`Thorns`** fortifications, steady `✦` Prosperity |
| **Crucible** | Terracotta & Iron (`#D96831`) | Mastery through heat, Kilnspire smelting, precision brassworks & relentless industrial drive | **`Overbuild`** payoffs & discounts, straining own Landmarks (`1 dmg`) for burst Ember/power, **`Relic`** forging, `Emberbound`, direct Landmark/Hearth siege |
| **Folio** | Guild Indigo & Gold (`#3E6378`) | Knowledge made manifest—Living Ink oaths, chronometers, celestial optics & fate-rewriting margin notes | Accumulating & spending **`[Ink X]`** charge counters, card draw & scrying, **"unwriting"** enemy buffs/spells, high-tempo **`Inkwrought`** bursts |
| **Horizon** | Sunlit Ochre & Sky (`#D89A48`) | Discovery beyond the fog line—thermal windcraft, trailblazers, freebooter trade & raid tempo | **`Airborne`** & **`Swift`** tempo, **`Ranged`** lookouts, **Claiming the Bell** (Initiative payoffs), hit-and-run Landmark/Hearth raid triggers |
| **Wilds** | Alpine Sage & Cedar (`#4A7856`) | Living reciprocity with root, frost, beast & mountain—patient growth backed by territorial teeth | Botanical **`Mend`** & max-Durability growth, colossal **`Tidebeasts`** & Old-World **`Wardens`**, retaliation when Landmarks are damaged/razed |
| **Mistveil** | Silver Fog & Lure-Gold (`#6E7F94`) | Moving unseen within the Mist—face-down snares, deceptive lures, smuggling flues & threshold mysteries | Face-down **`[Ward]`** Tactic mastery, attack redirection, **`Mistlures`** & **`Ashsprites`**, frost/exhaustion locks, relocating **`Threshold Spirits`** |
| **Neutral** *("Common Frontier")* | Saddle-Leather & Slate (`#8B735B`) | Everyday crossroads survival, roaming rim fauna, caravan escorts & *Pragmatic Subterfuge* | **`~25%` of each deck (`10/40` cards)**: universal landmark removal/redirection (`Salt the Ember Core`, `Counterfeit Wax`), trade posts, basic escorts |

---

## 2. Core Box Turn-0 Roster (6 Protagonists · 6 Hearths · 8 Foundations)

> [!TIP]
> The Core Box ships with **2 physical copies** of each of the 6 Home Hearths and 8 Tier-1 Foundations so multiple players at a 4-player table can share a secondary Domain (`Bastion` or `Mistveil` in the 4 out-of-the-box decks) without component contention.

### 2.1 The Six Domain Protagonists (`Haven → Battlefield`)
*Reminder: Protagonists start Turn 0 untargetable in your **Hearth Haven**. Pay their printed Ember Cost as `1 Action` to deploy them to the Battlefield (entering Exhausted unless `Swift`). If defeated, they return to Haven with a **1-Round Recovery Lock** and a cumulative **`+2 Ember` Redeploy Tax**.*

| Domain | Card Ref | Protagonist Name & Lineage | Cost | Stats & `✦` | Haven Leadership Ability | Battlefield Unit Abilities |
| :--- | :---: | :--- | :---: | :---: | :--- | :--- |
| **Horizon** *(Deck 1)* | `051` | **Solenne, Wind-Rider of the Mist-Wall** *(Human Wayfarer)* | `4` | `⚔ 3` / `♥ 4` · `✦ 1` | **`[Action, Exhaust]`:** Give target friendly Unit `+1 Power` until Dusk (or **Airborne** until Dusk if you hold the Bell-Court Initiative). | **Airborne**. Whenever Solenne attacks an enemy Landmark or Hearth, draw 1 card, then discard 1 card *(skip the discard if you hold the Bell)*. |
| **Crucible** *(Deck 2)* | `033` | **Kethra, Kilnspire Factor** *(Cinderkin Reclaimer)* | `4` | `⚔ 4` / `♥ 5` · `✦ 0` | **`[Action, Exhaust]`:** Deal `1` damage to one of your Landmarks; your next Landmark, Relic, or **Overbuild** this round costs `1` less Ember *(min 1)*. | **Guard**. Whenever you **Overbuild** a Landmark, Kethra deals `2` damage to target enemy Unit, Landmark, or Hearth. |
| **Wilds** *(Deck 3)* | `032` | **Orrin of the Ash-Boughs** *(Barkfolk Herbalist)* | `4` | `⚔ 3` / `♥ 5` · `✦ 1` | **`[Action, Exhaust, 1 Ember]`:** Repair `1` on target Landmark you control and put a `+0/+1` Root counter on target friendly Unit (max 1 Root counter per Unit). | **Guard**. At Dawn, if you control 3+ undamaged Landmarks, gain `+1 Prosperity` and Mend `2` on a friendly Unit. |
| **Folio** *(Deck 4)* | `035` | **Nimu, Ink-Touched Moth-Singer** *(Silkmothfolk Scribe)* | `3` | `⚔ 2` / `♥ 4` · `✦ 1` | **`[Action, Exhaust]`:** Put `1 Ink counter` on target permanent you control. | **Airborne**. Enters with `1 Ink counter`. **`[Action, Ink 2]`** *(from any permanents you control)*: Exhaust target non-Mythic Unit or Landmark and strip its temporary buffs until Dusk. |
| **Bastion** *(Core Remix)* | `022` | **Tomas, Keeper of the Hearth-Keep** *(Human Hearth-Keeper)* | `4` | `⚔ 2` / `♥ 6` · `✦ 1` | **`[Action, Exhaust]`:** Mend `1` on target friendly Unit, or Repair `1` on your Hearth if you control a `Guard` permanent. | **Guard**. Friendly Landmarks take `1` less combat damage from each attack. At Dawn, Mend `1` on each other friendly Character and Companion. |
| **Mistveil** *(Core Remix)* | `042` | **The Pale Cartographer** *(Old-World Threshold Spirit)* | `5` | `⚔ 3` / `♥ 6` · `✦ 1` | **`[Action, Exhaust]`:** Peek at any face-down `[Ward]` Tactic at the table, OR your next face-down `[Ward]` Tactic this round costs `1` less Ember *(min 1)*. | Cannot be intercepted except by `Guard` Units. When The Pale Cartographer attacks, you may swap damage markers (up to `2`) between two Landmarks controlled by the same player. |

---

### 2.2 The Six Domain Home Hearths *(Turn 0 · 2x Copies Each in Core Box)*

| Domain | Home Hearth Name | Base Stability | Settlement Passive Trait |
| :--- | :--- | :---: | :--- |
| **Bastion** *(Decks 1 & 4)* | **The Hearth-Keep** | `24 HP` | **At Dawn:** If you control at least one undamaged Landmark, Mend `1` on target friendly Unit (or Repair `1` on a damaged Landmark if you control no hurt Units). |
| **Mistveil** *(Decks 2 & 3)* | **Shrouded Lantern Sanctum** | `23 HP` | **Once per round:** Whenever one of your face-down **`[Ward]`** Tactics triggers, Repair `1` on this Hearth and draw 1 card. |
| **Crucible** *(Core Remix)* | **Kilnspire Crucible** | `22 HP` | **Once per round:** Whenever you **Overbuild** a Landmark, draw 1 card and deal `1` damage to target enemy Landmark. |
| **Folio** *(Core Remix)* | **Hall of Living Words** | `23 HP` | **Once per round:** Whenever one or more `Ink counters` are placed on a permanent you control, scry 1 *(look at the top card of your deck; leave it or put it on the bottom)*. |
| **Horizon** *(Core Remix)* | **Sunspire Aerie** | `22 HP` | Whenever you **Claim the Bell** (pass first in a round), grant a friendly Unit `+1 Power` until next Dusk and Repair `1` on a Landmark. |
| **Wilds** *(Core Remix)* | **Hollow of the Elder Cedar** | `25 HP` | Whenever an enemy destroys one of your Landmarks, gain `+1 Prosperity` and your next `Wilds` Unit this or next round costs `1` less Ember *(min 1)*. |

---

### 2.3 Curated Tier-1 Foundation Pool *(Turn 0 · 8 Designs · Pick 2 Legal Foundations)*
*All Tier-1 Foundations enter Turn 0 active in Plots 1 & 2 (`Ember Cost 0`), provide early settlement utility, and discount future main-deck Landmarks by `-2 Ember` when **Overbuilt**.*

| Domain | Foundation Name | Durability & `✦` | Foundation Rules Text |
| :--- | :--- | :---: | :--- |
| **Bastion** *(Decks 1 & 4)* | **Terraced Watchpost** | `⛨ 4` · `✦ 0` | **Guard** *(enemies attacking your settlement must target a `Guard` permanent first)*. |
| **Horizon** *(Deck 1)* | **Cliffside Glider Spar** | `⛨ 3` · `✦ 1` | **`[Action, Exhaust, 1 Ember]`:** Grant target friendly Unit **Airborne** until Dusk. |
| **Crucible** *(Deck 2)* | **Open Slag Kiln** | `⛨ 4` · `✦ 1` | **`[Action, Exhaust]`:** Deal `1` damage to this Landmark; your next Unit, Relic, or **Overbuild** this round costs `1` less Ember *(min 1)*. |
| **Mistveil** *(Decks 2 & 3)* | **Fog Bell Waypost** | `⛨ 3` · `✦ 1` | **`[Action, Exhaust]`:** Your next face-down `[Ward]` Tactic set this round costs `1` less Ember *(min 1)*; if your Ward Slot is already occupied, scry 1 instead. |
| **Wilds** *(Deck 3)* | **Winter Clover Terrace** | `⛨ 4` · `✦ 1` | **`[Action, Exhaust, 1 Ember]`:** Mend `2` on target Unit, OR Mend `1` on a Unit and Repair `1` on another Landmark. |
| **Folio** *(Deck 4)* | **Bell-Court Scriptorium** | `⛨ 4` · `✦ 1` | Whenever you play a Moment or Relic, put `1 Ink counter` here. **`[Action, Exhaust, Ink 2]`:** Draw 1 card. |
| **Neutral** *(Universal)* | **Crossroads Supply Depot** | `⛨ 4` · `✦ 0` | **`[Action, Exhaust, 2 Ember]`:** Draw 1 card. |
| **Neutral** *(Universal)* | **Timber Palisade** | `⛨ 5` · `✦ 0` | When this Landmark is destroyed or **Overbuilt**, Repair `2` on your Hearth. |

---

## 3. Symmetrical 40-Card High-Variance Starter Blueprint

Every one of the 4 out-of-the-box decks obeys an identical structural & rarity budget designed for replayable, story-rich 20–40 minute matches:

- **Turn-0 Loadout (`4` cards):** `1` Protagonist + `1` Home Hearth + `2` Domain-matched Tier-1 Foundations.
- **Main Deck (`40` cards across `30` unique card titles):**
  - **10 Common Pairs (`2x` each = `20` cards):** Reliable low-curve backbone (`4` Primary pairs · `3` Secondary pairs · `3` Neutral pairs).
  - **10 Uncommon Singletons (`1x` each = `10` cards):** Mid-curve engines & specialists (`4` Primary · `4` Secondary · `2` Neutral).
  - **8 Rare Singletons (`1x` each = `8` cards):** Ally Heroes, flagship Landmarks & dramatic Events (`3` Primary · `3` Secondary · `2` Neutral).
  - **2 Mythic Singletons (`1x` each = `2` cards):** `1` Primary Domain Mythic + `1` Secondary Domain Mythic.
- **Domain Ratio:** **`16` Primary Domain (`40%`) · `14` Secondary Domain (`35%`) · `10` Neutral (`25%`)**.
- **Low Secondary-Domain Overlap:** Although Decks 1 & 4 both pair with `Bastion` and Decks 2 & 3 both pair with `Mistveil`, each pair shares **only 2 cards** from that secondary Domain—expressing distinct sub-themes so all 4 decks feel fresh simultaneously at a 4-player table.

---

## 4. Shared Neutral Pool (*"Common Frontier"* — 14 Unique Cards)

Each Starter Deck selects `7` of the `14` Neutral designs below (`3` Common pairs + `2` Uncommons + `2` Rares = `10` Neutral cards per deck):

| Neutral ID | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text | Used In |
| :--- | :---: | :--- | :--- | :---: | :---: | :--- | :---: |
| `N-C01` | `047` | **Salt the Ember Core** | Common · Tactic | `2` | — | **Action:** Deal `3` damage to target Landmark. **`[Ward]`** *When an enemy Overbuilds a Landmark:* Deal `3` damage to that new Landmark and exhaust it. | Decks 1, 2 |
| `N-C02` | `048` | **Counterfeit Wax & Mistlure** | Common · Tactic | `2` | — | **Action:** Exhaust target non-Hero Unit. **`[Ward]`** *When an enemy Unit attacks one of your Landmarks or Hearth:* Redirect that attack to another valid Unit or Landmark at the table. | Decks 3, 4 |
| `N-C03` | `010` | **First Ember of the Hearth** | Common · Moment | `1` | — | Repair `2` on your Hearth or a friendly Landmark, and draw 1 card at the start of next Dawn. | Decks 3, 4 |
| `N-C04` | *New* | **Rim Road Caravan Guard** | Common · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | **Guard**. Reliable crossroads escort hired along open passes. | Decks 1, 4 |
| `N-C05` | *New* | **Saltflat Pack Runner** | Common · Character | `1` | `⚔ 2` / `♥ 1` · `✦ 0` | **Swift**. When defeated, you may Repair `1` on a friendly Landmark. | Decks 1, 2 |
| `N-C06` | *New* | **Canyon Scavenger** | Common · Creature | `2` | `⚔ 3` / `♥ 2` · `✦ 0` | Deals `+1` damage when attacking damaged Units or damaged Landmarks. | Decks 2, 3 |
| `N-U01` | `019` | **To Those Still on the Road** | Uncommon · Moment | `2` | — | Mend `2` on up to two target friendly Units and ready one of them *(it cannot attack Hearths this round)*. | Decks 1, 3 |
| `N-U02` | `017` | **Barnaby, Dusk-Winged Courier** | Uncommon · Companion | `2` | `⚔ 1` / `♥ 2` · `✦ 0` | **Airborne**. When Barnaby enters, draw 1 card, then discard 1 card *(skip the discard if you control 3+ Landmarks)*. | Decks 1, 4 |
| `N-U03` | *New* | **Waystation Trading Post** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** Draw 1 card. **`[Action, Exhaust, 2 Ember]`:** Draw 1 card, then discard 1 card. | Decks 2, 4 |
| `N-U04` | *New* | **Ridgepass Barricade** | Uncommon · Landmark | `3` | `⛨ 6` · `✦ 0` | **Guard, Thorns 1** *(whenever an enemy Unit attacks this Landmark, deal `1` damage to that attacker)*. | Decks 2, 3 |
| `N-R01` | `031` | **Vessil, Salt-Glass Broker** | Rare · Hero *(Shellfolk)* | `3` | `⚔ 2` / `♥ 4` · `✦ 1` | When Vessil enters, move up to `1` damage or `1 Ink counter` between any two permanents. **`[Action, Exhaust, 1 Ember]`:** If an opponent has more Prosperity than you, draw 1 card. | Decks 1, 4 |
| `N-R02` | `050` | **Flare of the Molten Ledger** | Rare · Event | `4` | — | Look at the top 5 cards of your deck; deploy a Unit costing `4` or less from among them **Ready** *(if its cost is `4`, deal `2` damage to your own Hearth)*. Put the rest on the bottom. | Decks 1, 2 |
| `N-R03` | `049` | **The Brass Chronicle of Kilnspire** | Rare · Relic | `4` | — | Attach to a friendly Landmark (`+2 Durability`, `+✦ 1`). **`[Action, Exhaust]`:** Look at the top 3 cards of your deck; put 1 into your hand and the rest on the bottom. | Decks 3, 4 |
| `N-R04` | *New* | **Saltiron Battering Ram** | Rare · Relic | `4` | — | Attach to a friendly Unit (`+2 Power`). Whenever host destroys an enemy Landmark, gain `+1` bonus Prosperity and draw 1 card. | Decks 2, 3 |

---

## 5. Deck 1 — Solenne's *Skyward Charter* (`Horizon` + `Bastion`)

- **Victory Profile:** **50/50 Tempo Hybrid** — Flies over ground stalls with **Airborne** Wayfarers, aggressively contests the **Bell-Court Initiative** to trigger active Prosperity and card draw, and anchors behind sturdy **Bastion** watchtowers.
- **Turn-0 Loadout:**
  - **Protagonist:** `051` **Solenne, Wind-Rider of the Mist-Wall** (`Horizon`)
  - **Home Hearth:** **The Hearth-Keep** (`Bastion` · `24 HP`)
  - **Foundations:** **Cliffside Glider Spar** (`Horizon`) + **Terraced Watchpost** (`Bastion`)
- **Card-Type Mix (40 Cards):** `20` Units · `7` Main-Deck Landmarks · `3` Relics · `10` Moments/Tactics/Events  
- **Ember Curve:** `1-Cost:` 6 · `2-Cost:` 15 · `3-Cost:` 11 · `4-Cost:` 6 · `5-Cost:` 1 · `6-Cost:` 1 *(Avg: `2.45 Ember`)*

### 5.1 Primary Domain — `Horizon` (16 Cards · 12 Titles)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `006` | **Linnea, High-Gale Glider-Courier** | Common · Character | `2` | `⚔ 2` / `♥ 2` · `✦ 0` | **Airborne**. Enters with **Swift** if you currently hold the Bell-Court Initiative. |
| `2x` | `037` | **Gorge Driftkin** | Common · Creature *(Driftkin)* | `2` | `⚔ 3` / `♥ 1` · `✦ 0` | **Airborne**. Deals `+1` damage when fighting Units with **Airborne** or **Ranged**. |
| `2x` | *New* | **Thermal Updraft** | Common · Moment | `1` | — | Ready target `Horizon` Unit, OR grant any friendly Unit **Airborne** and `+1 Power` until Dusk. |
| `2x` | *New* | **Ridge Signal Beacon** | Common · Landmark | `2` | `⛨ 4` · `✦ 1` | **Overbuild Bonus:** Grant target friendly Unit **Swift** this round. Whenever a friendly **Airborne** Unit attacks, Repair `1` here. |
| `1x` | `015` | **Nori, Belfry Horizon-Scout** | Uncommon · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | **Ranged** *(may intercept Airborne)*. Whenever you **Claim the Bell** (pass first), draw 1 card. |
| `1x` | `018` | **Rook, Sunken-Pass Trailblazer** | Uncommon · Character | `3` | `⚔ 3` / `♥ 3` · `✦ 0` | **Swift**. Rook's attacks against Landmarks cannot be intercepted by Units with Power less than Rook's. |
| `1x` | `046` | **Salt-Rim Drift Market** | Uncommon · Landmark | `3` | `⛨ 4` · `✦ 1` | **`[Action, Exhaust]`:** Move `1` damage from a Landmark you control to an enemy Landmark, OR discount your next **Overbuild** this round by `1` extra Ember. |
| `1x` | *New* | **Gale Canvas Wings** | Uncommon · Relic | `2` | — | Attach to a friendly Unit (`+1/+1`, **Airborne**). First time each round host damages an enemy Hearth, gain `+1 Prosperity`. |
| `1x` | `034` | **Sable-Wing Yaro** | Rare · Hero *(Plumefolk)* | `3` | `⚔ 3` / `♥ 3` · `✦ 0` | **Airborne, Swift**. When Yaro enters, exhaust target enemy `Guard` Unit or non-Mythic `Guard` Landmark until Dusk *(disabling its Guard until readied)*. |
| `1x` | *New* | **Skypier Glider Dock** | Rare · Landmark | `5` | `⛨ 6` · `✦ 2` | **Overbuild Bonus:** Summon a `2/1` **Airborne, Swift** Glider Scout token. Other friendly **Airborne** Units get `+1 Power`. |
| `1x` | *New* | **Break the Fog Line** | Rare · Event | `4` | — | All friendly Units gain **Airborne** and `+1 Power` until Dusk. At Dusk, draw 1 card for each rival settlement you damaged this round *(max 2 cards)*. |
| `1x` | `052` | **Kestrel, Sun-Hawk of the Rim** | Mythic · Companion | `3` | `⚔ 3` / `♥ 3` · `✦ 0` | **Airborne, Swift**. Whenever Kestrel attacks, peek at the defending player's face-down Ward Slot; you may pay `1 Ember` to disarm and discard that Tactic. |

### 5.2 Secondary Domain — `Bastion` (14 Cards · 11 Titles — *Watchtowers & Road-Charters*)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `004` | **Bramble, Threshold Sentinel** | Common · Companion | `1` | `⚔ 1` / `♥ 3` · `✦ 0` | **Guard**. Gets `+1 Power` while you control at least one undamaged Landmark. *(Shared with Deck 4)* |
| `2x` | `008` | **Davos, Wayfarer's Provisioner** | Common · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | When Davos enters, Mend `2` on target friendly Unit or Repair `2` on target Landmark. |
| `2x` | *New* | **Chartered Watchpost** | Common · Tactic | `2` | — | **Action:** Repair `3` split among your Landmarks (and draw 1 card if you hold the Bell). **`[Ward]`** *When an enemy Unit attacks one of your Landmarks:* Prevent `3` of that damage and deal `2` damage back to the attacker. |
| `1x` | *New* | **Bell Tower Mason** | Uncommon · Character | `3` | `⚔ 2` / `♥ 4` · `✦ 0` | **Guard**. When Bell Tower Mason enters, your next Landmark this round costs `1` less Ember *(min 1)*. |
| `1x` | *New* | **Sunlit Garrison Plaza** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** Ready a friendly non-Hero Unit. At Dawn, if this Landmark is undamaged, put a `+0/+1` counter on a friendly Unit. *(Shared with Deck 4)* |
| `1x` | *New* | **Beacon Arch Watchtower** | Uncommon · Landmark | `4` | `⛨ 6` · `✦ 1` | **Guard, Ranged, Thorns 2** *(blocks Airborne bypass and deals `2` counter-damage when attacked)*. |
| `1x` | *New* | **Surveyor's Brass Plumb** | Uncommon · Relic | `1` | — | Attach to a friendly Landmark (`+3 Durability`). When host is **Overbuilt**, draw 1 card. |
| `1x` | `026` | **The Crossroads Bell-Court** | Rare · Landmark | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** Draw 1 card. Whenever you **Claim the Bell** (pass first in a round), gain `+1 Prosperity`. |
| `1x` | *New* | **Garrick, Rimgate Marshal** | Rare · Hero | `4` | `⚔ 3` / `♥ 5` · `✦ 1` | **Guard**. Other friendly Units get `+1/+1` while they have **Airborne** or while intercepting an enemy attack. |
| `1x` | *New* | **Ring the Dawn Chimes** | Rare · Moment | `3` | — | Claim the **Bell-Court Initiative** immediately *(if unclaimed this round, without passing!)*, Repair `2` on each of your Landmarks, and draw 1 card. |
| `1x` | *New* | **Grand Citadel of the Bell** | Mythic · Landmark | `6` | `⛨ 8` · `✦ 3` | **Guard**. **Overbuild Bonus:** Ready up to two friendly Units. While undamaged, reduce all damage dealt to your Hearth by `1`. |

### 5.3 Neutral Cards in Deck 1 (`10` Cards · `7` Titles)
- `2x` `N-C01` **Salt the Ember Core** (`2`) · `2x` `N-C04` **Rim Road Caravan Guard** (`2`) · `2x` `N-C05` **Saltflat Pack Runner** (`1`)
- `1x` `N-U01` **To Those Still on the Road** (`2`) · `1x` `N-U02` **Barnaby, Dusk-Winged Courier** (`2`)
- `1x` `N-R01` **Vessil, Salt-Glass Broker** (`3`) · `1x` `N-R02` **Flare of the Molten Ledger** (`4`)

---

## 6. Deck 2 — Kethra's *Smelter & Soot* (`Crucible` + `Mistveil`)

- **Victory Profile:** **75% Hearth Siege / 25% Raze Spoils** — Strains its own kilns for explosive Ember ramp, chains violent **Overbuild** upgrades to blast blockers out of the way, and pairs `Crucible` heavy siege with `Mistveil` under-kiln sabotage (`Ashsprites`, rigged charges, and guard-stripping lures) to raze rival districts for `+1 Prosperity` spoils en route to a `0-Stability` knockout.
- **Turn-0 Loadout:**
  - **Protagonist:** `033` **Kethra, Kilnspire Factor** (`Crucible`)
  - **Home Hearth:** **Shrouded Lantern Sanctum** (`Mistveil` · `23 HP`)
  - **Foundations:** **Open Slag Kiln** (`Crucible`) + **Fog Bell Waypost** (`Mistveil`)
- **Card-Type Mix (40 Cards):** `20` Units · `7` Main-Deck Landmarks · `3` Relics · `10` Moments/Tactics/Events  
- **Ember Curve:** `1-Cost:` 7 · `2-Cost:` 14 · `3-Cost:` 10 · `4-Cost:` 6 · `5-Cost:` 2 · `6-Cost:` 1 *(Avg: `2.45 Ember`)*

### 6.1 Primary Domain — `Crucible` (16 Cards · 12 Titles)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `001` | **Pip, Dusk-Watch Lantern-Runner** | Common · Character | `1` | `⚔ 2` / `♥ 1` · `✦ 0` | **Swift**. When Pip enters, deal `1` damage to target enemy Landmark OR Repair `1` on one of yours. |
| `2x` | `005` | **Kellen, Ridge Road Tinker** | Common · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | Your first `Relic` or **Overbuild** each round costs `1` less Ember *(min 1)*. |
| `2x` | `007` | **Hearth-Moth Guides** | Common · Companion | `1` | `⚔ 1` / `♥ 2` · `✦ 0` | **Airborne**. When defeated, put a `+1/+1` Ember counter on another friendly Unit. |
| `2x` | *New* | **Stoke the Blast Flue** | Common · Moment | `2` | — | Deal `3` damage to target Unit or Landmark (`4` damage and draw 1 card if you **Overbuilt** or damaged one of your own Landmarks this round). |
| `1x` | `013` | **Halima, Sun-Lens Glasswright** | Uncommon · Character | `3` | `⚔ 2` / `♥ 4` · `✦ 0` | **Ranged**. **`[Action, Exhaust]`:** Deal `1` damage to target Unit or Landmark (`2` damage if one of your Landmarks took damage this round). |
| `1x` | `040` | **Glasskiln Emberbound** | Uncommon · Creature *(Emberbound)* | `3` | `⚔ 4` / `♥ 3` · `✦ 0` | Whenever Glasskiln Emberbound attacks, destroy any `Relic` attached to the target (or deal `1` splash damage to that player's Hearth if none). |
| `1x` | `045` | **Kilnspire Smelter-Terrace** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 2` | **Overbuild Bonus:** Put a `+1/+1` counter on up to two friendly Units. **At Dawn:** Deal `1` damage to your own Hearth. |
| `1x` | *New* | **Crucible Slag Hammer** | Uncommon · Relic | `2` | — | Attach to a friendly Unit (`+2 Power`). Host deals `+2` bonus damage when attacking `Guard` Landmarks or Hearths. |
| `1x` | `025` | **Vesper, Crucible Flame-Shaper** | Rare · Hero | `4` | `⚔ 4` / `♥ 4` · `✦ 0` | When Vesper enters and whenever you **Overbuild** a Landmark, deal `2` damage to target enemy Unit, Landmark, or Hearth. |
| `1x` | *New* | **Kilnspire Blast Furnace** | Rare · Landmark | `5` | `⛨ 6` · `✦ 2` | **Overbuild Bonus:** Deal `3` damage to any target. **`[Action, Exhaust]`:** Deal `1` damage to a Landmark you control to grant a friendly Unit `+2 Power` and **Swift** this round. |
| `1x` | *New* | **Molten Pour** | Rare · Event | `4` | — | Deal `4` damage to target enemy Landmark. If this destroys it, gain `+1` bonus Prosperity and deal `2` excess fire damage to that player's Hearth. |
| `1x` | `029` | **Calder, Bearer of the Unbroken Ember** | Mythic · Hero | `5` | `⚔ 5` / `♥ 6` · `✦ 1` | **Guard**. Your Landmarks and Hearth take `0` self-inflicted damage from your own cards. When Calder attacks, deal `2` damage to each enemy `Guard` permanent. |

### 6.2 Secondary Domain — `Mistveil` (14 Cards · 11 Titles — *Under-Kiln Sabotage & Ashsprites*)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `041` | **Chimney Ashsprites** | Common · Creature *(Ashsprite)* | `1` | `⚔ 2` / `♥ 1` · `✦ 0` | Cannot be intercepted by non-`Guard` Units with `3+` Power. Deals `+1` damage to Landmarks (and removes `1 Ink counter` from them on hit). |
| `2x` | *New* | **Sootcloak Saboteur** | Common · Character *(Cinderkin)* | `2` | `⚔ 3` / `♥ 2` · `✦ 0` | Gets `+1 Power` while you have a face-down `[Ward]` Tactic in your Ward Slot. |
| `2x` | *New* | **Rigged Cinder Charge** | Common · Tactic | `2` | — | **Action:** Deal `2` damage to target Unit and `2` damage to a Landmark of the same player. **`[Ward]`** *When an enemy Unit attacks your Settlement:* Deal `3` damage to that attacker before combat damage. |
| `1x` | *New* | **Veiled Border Broker** | Uncommon · Character *(Plumefolk)* | `3` | `⚔ 2` / `♥ 3` · `✦ 0` | When Veiled Border Broker enters, if you control a face-down `[Ward]` Tactic, draw 1 card. *(Shared with Deck 3)* |
| `1x` | *New* | **False Beacon Flare** | Uncommon · Tactic | `2` | — | **Action:** Exhaust target `Guard` permanent until Dusk *(disabling Guard while exhausted)*. **`[Ward]`** *When an opponent plays a Landmark or Relic:* Deal `2` damage to their Hearth and scry 1. *(Shared with Deck 3)* |
| `1x` | *New* | **Smuggler's Hidden Flue** | Uncommon · Landmark | `3` | `⛨ 4` · `✦ 1` | **Overbuild Bonus:** Return a `Tactic` card from your discard pile to your hand. Friendly Units with `2` or less base Power ignore non-Landmark `Guard`. |
| `1x` | *New* | **Bottled Mistlure** | Uncommon · Relic | `1` | — | Attach to an **enemy** Unit or Landmark! Host loses `Guard` and takes `+1` damage from all sources. |
| `1x` | *New* | **Threshold Wreckers** | Rare · Character | `4` | `⚔ 4` / `♥ 4` · `✦ 0` | Enters with **Swift** if an enemy Landmark took damage this round. Whenever an enemy Landmark is destroyed, draw 1 card. |
| `1x` | *New* | **Blackglass Smuggling Den** | Rare · Landmark | `4` | `⛨ 5` · `✦ 1` | Whenever one of your face-down `[Ward]` Tactics triggers, deal `2` damage to target enemy Landmark or Hearth. |
| `1x` | *New* | **Sabotage the Supply Train** | Rare · Moment | `3` | — | Destroy target attached `Relic` and deal `3` damage to its host (or if no enemy Relics are in play, deal `3` damage to target Landmark and draw 1 card). |
| `1x` | *New* | **Sootcrowned Ashmother** | Mythic · Spirit *(Ashsprite)* | `6` | `⚔ 6` / `♥ 5` · `✦ 0` | **Swift**. Ignores `Guard` while you control a face-down Ward. When Sootcrowned Ashmother enters, you may set a `Tactic` from your hand or discard pile into your Ward Slot for free. |

### 6.3 Neutral Cards in Deck 2 (`10` Cards · `7` Titles)
- `2x` `N-C01` **Salt the Ember Core** (`2`) · `2x` `N-C05` **Saltflat Pack Runner** (`1`) · `2x` `N-C06` **Canyon Scavenger** (`2`)
- `1x` `N-U03` **Waystation Trading Post** (`3`) · `1x` `N-U04` **Ridgepass Barricade** (`3`)
- `1x` `N-R02` **Flare of the Molten Ledger** (`4`) · `1x` `N-R04` **Saltiron Battering Ram** (`4`)

---

## 7. Deck 3 — Orrin's *Bough & Fog-Bound Wilds* (`Wilds` + `Mistveil`)

- **Victory Profile:** **80% Resilient Prosperity Builder + Giant Warden/Tidebeast Counter-Punch** — Cultivates high-`✦` living groves fortified with extra Durability and Mending, lures reckless raiders into bog **`[Ward]`** ambushes and freezing Mistlocks (`Lanternjaw Mistlure`, `Vaelor`), and crushes overextended rivals beneath `Saltflat Tidebeasts` and `Hearthroot Warden`.
- **Turn-0 Loadout:**
  - **Protagonist:** `032` **Orrin of the Ash-Boughs** (`Wilds`)
  - **Home Hearth:** **Shrouded Lantern Sanctum** (`Mistveil` · `23 HP`)
  - **Foundations:** **Winter Clover Terrace** (`Wilds`) + **Fog Bell Waypost** (`Mistveil`)
- **Card-Type Mix (40 Cards):** `19` Units · `7` Main-Deck Landmarks · `4` Relics · `10` Moments/Tactics/Events  
- **Ember Curve:** `1-Cost:` 8 · `2-Cost:` 15 · `3-Cost:` 6 · `4-Cost:` 7 · `5-Cost:` 2 · `6-Cost:` 2 *(Avg: `2.65 Ember`)*

### 7.1 Primary Domain — `Wilds` (16 Cards · 12 Titles)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `002` | **Maren, Cliff-Terrace Herbalist** | Common · Character | `1` | `⚔ 1` / `♥ 3` · `✦ 0` | When Maren enters, Mend `2` on a friendly Unit OR Repair `2` on a `Wilds` Landmark. |
| `2x` | `009` | **Fenn, Storm-Catch Alchemist** | Common · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | Whenever a Landmark you control takes damage and survives, put a `+1/+1` counter on Fenn *(max once per round)*. |
| `2x` | `012` | **Field-Book of the Outer Reaches** | Common · Relic | `1` | — | Attach to a friendly Unit (`+1/+2`). Whenever host intercepts an attack, draw 1 card *(max once per round)*. |
| `2x` | *New* | **Timberline Stag** | Common · Creature *(Beast)* | `2` | `⚔ 2` / `♥ 4` · `✦ 0` | **Guard**. At Dawn, if you control 3+ Landmarks, Mend `1` on Timberline Stag. |
| `1x` | `036` | **Saltflat Tidebeast** | Uncommon · Creature *(Tidebeast)* | `4` | `⚔ 5` / `♥ 5` · `✦ 0` | Deals `+2` bonus damage to Landmarks. Enters with **Swift** if any Landmark (yours or a rival's) was destroyed this round. |
| `1x` | *New* | **Barkfolk Rootweaver** | Uncommon · Character *(Barkfolk)* | `3` | `⚔ 2` / `♥ 5` · `✦ 0` | **Guard**. Friendly Landmarks get `+2` max Durability, and you Repair `1` on your Hearth whenever you **Overbuild**. |
| `1x` | *New* | **Sunsap Greenhouse** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 2` | **Overbuild Bonus:** Mend/Repair `3` split among your Units and Hearth. **`[Action, Exhaust, 1 Ember]`:** Put a `+1/+1` counter on target friendly `Creature` or `Spirit`. |
| `1x` | *New* | **Reclaim the Overgrowth** | Uncommon · Moment | `3` | — | Destroy target attached `Relic` OR destroy target damaged Landmark with `3` or less remaining Durability; Repair `2` on your Hearth. |
| `1x` | `024` | **Gideon, Warden of the Sun-Orchard** | Rare · Hero | `4` | `⚔ 3` / `♥ 5` · `✦ 1` | **Guard**. At Dawn, Repair `1` on your Hearth for each undamaged `Wilds` Landmark you control (and draw 1 card if all `4` of your District Plots are filled). |
| `1x` | *New* | **Ancient Seed Grove** | Rare · Landmark | `5` | `⛨ 7` · `✦ 3` | **Overbuild Bonus:** Summon a `3/3` Briarhound Creature token with **Guard**. Cannot be targeted by `Common` Tactics while you control a `Wilds` Unit. |
| `1x` | *New* | **Awakening of the Rim Pack** | Rare · Event | `5` | — | Ready all friendly `Creatures` and `Spirits` and grant them `+2 Power` until Dusk; gain `+1 Prosperity` for each enemy permanent they destroy this round *(max `+3`)*. |
| `1x` | `044` | **Hearthroot Warden** | Mythic · Spirit *(Warden)* | `6` | `⚔ 6` / `♥ 7` · `✦ 2` | **Guard**. Costs `1` less Ember for each undamaged Landmark you control *(min `3`)*. Whenever an enemy attacks one of your Landmarks, Hearthroot Warden deals `2` damage to that attacker. |

### 7.2 Secondary Domain — `Mistveil` (14 Cards · 11 Titles — *Bog Mistlures, Fog Snares & Frost Remnants*)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `038` | **Lanternjaw Mistlure** | Common · Creature *(Mistlure)* | `2` | `⚔ 3` / `♥ 2` · `✦ 0` | Whenever one of your face-down `[Ward]` Tactics triggers, ready Lanternjaw Mistlure and give it `+2 Power` until next Dusk. |
| `2x` | *New* | **Fenlight Mistlure** | Common · Creature *(Mistlure)* | `1` | `⚔ 1` / `♥ 3` · `✦ 0` | **Guard**. When defeated in combat, freeze (exhaust through its controller's next Dawn) the Unit that defeated it. |
| `2x` | *New* | **Snare of the Shifting Bog** | Common · Tactic | `2` | — | **Action:** Exhaust target Unit; it does not ready at next Dawn. **`[Ward]`** *When an enemy Unit with `3+` Power attacks your Settlement:* Reduce its Power to `0` until Dusk and draw 1 card. |
| `1x` | *New* | **Veiled Border Broker** | Uncommon · Character *(Plumefolk)* | `3` | `⚔ 2` / `♥ 3` · `✦ 0` | When Veiled Border Broker enters, if you control a face-down `[Ward]` Tactic, draw 1 card. *(Shared with Deck 2)* |
| `1x` | *New* | **False Beacon Flare** | Uncommon · Tactic | `2` | — | **Action:** Exhaust target `Guard` permanent until Dusk. **`[Ward]`** *When an opponent plays a Landmark or Relic:* Deal `2` damage to their Hearth and scry 1. *(Shared with Deck 2)* |
| `1x` | *New* | **Mire Lantern Shrine** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** You may immediately set a `Tactic` from your hand face-down paying `1` less Ember. Enemy Units that attack this Landmark do not ready at their next Dawn. |
| `1x` | *New* | **Rimethread Shroud** | Uncommon · Relic | `2` | — | Attach to a friendly Unit or Landmark (`+2` Resolve/Durability). First time each round an opponent targets host with a Moment or Tactic, they must spend `2` extra Ember or the effect is canceled. |
| `1x` | *New* | **Seamstalker Alpha** | Rare · Creature *(Seamstalker)* | `4` | `⚔ 4` / `♥ 4` · `✦ 0` | Whenever an enemy Unit becomes exhausted outside of declaring an attack, Seamstalker Alpha deals `2` damage to it. |
| `1x` | *New* | **Sunken Threshold Stones** | Rare · Landmark | `4` | `⛨ 6` · `✦ 2` | At Dawn, if you have a face-down `[Ward]` Tactic in your Ward Slot, gain `+1` bonus Prosperity (or draw 1 card). |
| `1x` | *New* | **Whiteout Surge** | Rare · Event | `4` | — | Exhaust up to two target enemy Units; they do not ready at next Dawn unless their controller spends `2 Ember` at Dawn. |
| `1x` | `043` | **Vaelor, Frost-Bell Remnant** | Mythic · Spirit *(Remnant)* | `6` | `⚔ 5` / `♥ 7` · `✦ 1` | When Vaelor enters, freeze all enemy Landmarks with `✦ 2+` *(they score `0` Prosperity and cannot `[Exhaust]` next round)*. When Vaelor attacks, exhaust 1 defending Ready Unit so it cannot intercept. |

### 7.3 Neutral Cards in Deck 3 (`10` Cards · `7` Titles)
- `2x` `N-C02` **Counterfeit Wax & Mistlure** (`2`) · `2x` `N-C03` **First Ember of the Hearth** (`1`) · `2x` `N-C06` **Canyon Scavenger** (`2`)
- `1x` `N-U01` **To Those Still on the Road** (`2`) · `1x` `N-U04` **Ridgepass Barricade** (`3`)
- `1x` `N-R03` **The Brass Chronicle of Kilnspire** (`4`) · `1x` `N-R04` **Saltiron Battering Ram** (`4`)

---

## 8. Deck 4 — Nimu's *Living Folio & Sanctuary Archive* (`Folio` + `Bastion`)

- **Victory Profile:** **65% Prosperity/Control via `[Ink X]` Engines + `Inkwrought` Burst Finishers** — Fortifies an illuminated library-town behind enduring **Bastion** Shellfolk/mason wards, stacks **Living Ink counters** across Scribes, Relics, and Landmarks to draw cards and "unwrite" rival plays, and Either bursts past `20 Prosperity` with `Sun-Orrery` / `Aurelia` or closes suddenly with `Swift` `Inkwrought` manifestations.
- **Turn-0 Loadout:**
  - **Protagonist:** `035` **Nimu, Ink-Touched Moth-Singer** (`Folio`)
  - **Home Hearth:** **The Hearth-Keep** (`Bastion` · `24 HP`)
  - **Foundations:** **Bell-Court Scriptorium** (`Folio`) + **Terraced Watchpost** (`Bastion`)
- **Card-Type Mix (40 Cards):** `16` Units · `6` Main-Deck Landmarks · `6` Relics · `12` Moments/Tactics/Events  
- **Ember Curve:** `1-Cost:` 8 · `2-Cost:` 14 · `3-Cost:` 9 · `4-Cost:` 6 · `5-Cost:` 2 · `6-Cost:` 1 *(Avg: `2.43 Ember`)*

### 8.1 Primary Domain — `Folio` (16 Cards · 12 Titles)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `003` | **Toby, Sealed-Dispatch Page** | Common · Character | `1` | `⚔ 1` / `♥ 2` · `✦ 0` | When Toby enters, put `1 Ink counter` on target permanent you control and scry 1. |
| `2x` | `011` | **Oath-Ground Indigo** | Common · Relic | `1` | — | Attach to a friendly Unit or Landmark. Host gains: *"At Dawn, put `1 Ink counter` here. `[Ink 2]`: Draw 1 card."* |
| `2x` | `021` | **Charter of the Open Road** | Common · Moment | `2` | — | Draw 2 cards, then discard 1 card *(skip the discard if you remove `[Ink 1]` from any permanent you control)*. |
| `2x` | *New* | **Margin Unwriting** | Common · Tactic | `2` | — | **Action:** Strip all `+1/+1` counters/temporary buffs from target Unit and exhaust it. **`[Ward]`** *When an opponent plays a Moment or Event:* Prevent up to `3` damage it would deal to your permanents (and draw 1 card if you spend `[Ink 1]`). |
| `1x` | `014` | **Bram, Meridian Horologist** | Uncommon · Character | `2` | `⚔ 2` / `♥ 3` · `✦ 0` | Whenever you spend `[Ink X]` on any permanent, ready Bram and give him `+1 Power` until Dusk *(max twice per round)*. |
| `1x` | `016` | **Elowen, Ward-Stitch Binder** | Uncommon · Character | `3` | `⚔ 2` / `♥ 4` · `✦ 0` | **Guard**. Enters with `1 Ink counter`. **`[Ink 1]`** *(anytime Elowen or a friendly Landmark takes damage)*: Prevent `2` of that damage. |
| `1x` | `020` | **The Guildhall Sun-Orrery** | Uncommon · Relic | `3` | — | Attach to a friendly Landmark (`+1 Durability`). At Dawn, put `1 Ink counter` on host. Host gains: *"`[Action, Exhaust, Ink 3]`: Gain `+2 Prosperity`."* |
| `1x` | `039` | **Unbound Inkwrought** | Uncommon · Creature *(Inkwrought)* | `3` | `⚔ 5` / `♥ 3` · `✦ 0` | **Swift**. Enters with `1 Ink counter`. **At Dusk:** Remove `1 Ink counter` from any permanent you control; if you don't, sacrifice Unbound Inkwrought. |
| `1x` | `023` | **Sora, Sun-Ink Cartographer** | Rare · Hero | `3` | `⚔ 2` / `♥ 4` · `✦ 1` | Whenever you build or **Overbuild** a Landmark, put `1 Ink counter` on up to two permanents you control. **`[Action, Ink 2]`:** Grant target friendly Unit **Airborne** and `+2 Power` until Dusk. |
| `1x` | `027` | **The Hearth-Keep Guest Ledger** | Rare · Relic | `3` | — | Attach to your Hearth or a Landmark (enters with `2 Ink counters`). Whenever a friendly Character/Hero is defeated, put `1 Ink counter` here. **`[Action, Exhaust, Ink 2]`:** Return a Unit costing `3` or less from your discard pile to your hand. |
| `1x` | *New* | **Illuminated Script Vault** | Rare · Landmark | `4` | `⛨ 6` · `✦ 2` | **Overbuild Bonus:** Put `2 Ink counters` here. **`[Action, Exhaust, Ink 2]`:** Summon a `4/2` `Inkwrought` Stag Creature token with **Swift** *(sacrificed at Dusk unless you spend `[Ink 1]`)*. |
| `1x` | `028` | **Aurelia, First Scribe of the Living Word** | Mythic · Hero | `5` | `⚔ 3` / `♥ 6` · `✦ 2` | Enters with `2 Ink counters`. Whenever you play a non-Unit card, put `1 Ink counter` on Aurelia. **`[Action, Ink 3]`:** Gain `+2 Prosperity`, draw 1 card, and Repair `2` on target Landmark. |

### 8.2 Secondary Domain — `Bastion` (14 Cards · 11 Titles — *Sanctuary Archives & Stone Wards*)

| Qty | Ref | Card Name | Rarity & Type | Cost | Stats & `✦` | Rules Text |
| :-: | :-: | :--- | :--- | :-: | :---: | :--- |
| `2x` | `004` | **Bramble, Threshold Sentinel** | Common · Companion | `1` | `⚔ 1` / `♥ 3` · `✦ 0` | **Guard**. Gets `+1 Power` while you control at least one undamaged Landmark. *(Shared with Deck 1)* |
| `2x` | *New* | **Vaultstone Archivist** | Common · Character *(Shellfolk)* | `2` | `⚔ 1` / `♥ 4` · `✦ 0` | **Guard**. When Vaultstone Archivist enters, Repair `1` on a friendly Landmark and scry 1. |
| `2x` | *New* | **Seal of Sanctuary Stone** | Common · Tactic | `2` | — | **Action:** Repair `3` on a friendly Landmark or Hearth and put `1 Ink counter` on it. **`[Ward]`** *When an enemy Unit attacks your Settlement:* Reduce that attacker's Power by `2` until Dusk and Repair `1` on your Hearth. |
| `1x` | *New* | **Sunlit Garrison Plaza** | Uncommon · Landmark | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** Ready a friendly non-Hero Unit. At Dawn, if undamaged, put a `+0/+1` counter on a friendly Unit. *(Shared with Deck 1)* |
| `1x` | *New* | **Cloister Seal Guardian** | Uncommon · Character | `3` | `⚔ 3` / `♥ 4` · `✦ 0` | **Guard**. Opponents must pay `1` extra Ember to target Landmarks you control with Moments or Tactics. |
| `1x` | *New* | **Terraced Study Colonnade** | Uncommon · Landmark | `4` | `⛨ 6` · `✦ 2` | **Overbuild Bonus:** Mend `2` on each friendly `Guard` Unit. Takes `1` less combat damage while you control a `Guard` Unit. |
| `1x` | *New* | **Mason's Oath Chisel** | Uncommon · Relic | `2` | — | Attach to a friendly `Guard` Unit (`+0/+2`). Whenever host intercepts an attack and survives, Repair `2` on target Landmark. |
| `1x` | *New* | **Maeve, Bellward Prelate** | Rare · Hero *(Hornfolk)* | `4` | `⚔ 2` / `♥ 5` · `✦ 1` | **Guard**. Whenever you Repair a Landmark or place an `Ink counter` on a Landmark, Mend `1` on Maeve and scry 1 *(max twice per round)*. |
| `1x` | *New* | **Hall of Unbroken Charters** | Rare · Landmark | `5` | `⛨ 7` · `✦ 2` | **Overbuild Bonus:** Draw 2 cards. At Dawn, if all `4` of your District Plots are occupied, gain `+1` bonus Prosperity. |
| `1x` | *New* | **Sanctuary Bell Truce** | Rare · Event | `4` | — | Repair `3` on each of your Landmarks and your Hearth. Until next Dawn, enemy **Airborne** Units cannot bypass `Guard`. |
| `1x` | *New* | **Living Monument of the Founders** | Mythic · Landmark | `6` | `⛨ 8` · `✦ 2` | **Guard, Thorns 2**. **Overbuild Bonus:** Put `2 Ink counters` on any permanent you control and draw 1 card. **`[Action, Exhaust]`:** Your other Landmarks cannot be destroyed by enemy Moments or Events until Dusk. |

### 8.3 Neutral Cards in Deck 4 (`10` Cards · `7` Titles)
- `2x` `N-C02` **Counterfeit Wax & Mistlure** (`2`) · `2x` `N-C03` **First Ember of the Hearth** (`1`) · `2x` `N-C04` **Rim Road Caravan Guard** (`2`)
- `1x` `N-U02` **Barnaby, Dusk-Winged Courier** (`2`) · `1x` `N-U03` **Waystation Trading Post** (`3`)
- `1x` `N-R01` **Vessil, Salt-Glass Broker** (`3`) · `1x` `N-R03` **The Brass Chronicle of Kilnspire** (`4`)

---

## 9. `mockSet.ts` Coverage Audit & Core Box Summary

- **`mockSet.ts` Card Utilization:** **`51` of the `52` existing cards (`001`–`052`)** are directly assigned stats, Domains, and roles across the **6 Protagonists** (`022`, `032`, `033`, `035`, `042`, `051`) and **4 Starter Decks**.
  - **Reserved Booster Chase Spotlight:** `030` **Solenne & Kestrel, First Beyond the Rim** *(Cost `5` · `Horizon` Mythic Hero Duo)* headlines *Beyond-the-Rim* Boosters as a flagship main-deck finisher for non-Solenne `Horizon` pairings (e.g., `Tomas [Bastion] + Sunspire Aerie [Horizon]` or `The Pale Cartographer [Mistveil] + Sunspire Aerie [Horizon]`), alongside future Dual-Domain ("Gold") Rares and Mythics.
- **Unique Card Count Across the Core Box:**
  - `6` Protagonist Heroes (`1` per Domain)
  - `6` Home Hearths (`1` per Domain, printed `2x` each = `12` Hearth cards)
  - `8` Tier-1 Foundations (`6` Domain + `2` Neutral, printed `2x` each = `16` Foundation cards)
  - `102` Unique Main-Deck Designs (`45` from `mockSet.ts` + `57` newly created across `Horizon`, `Crucible`, `Wilds`, `Folio`, `Bastion`, `Mistveil`, and `Neutral`) assembling cleanly into the `4 × 40 = 160` Starter Deck cards!
