# Ink & Ember — Core Game Mechanics Specification (v0.1)

> **Status:** Canonical v0.1 Core Gameplay Design Spec (Post-Grill Alignment)  
> **Companion Specs:** [`docs/lore_bible.md`](./lore_bible.md) (v1.6 Narrative Canon) · [`docs/asset_plan.md`](./asset_plan.md) (v2 Dual-Medium Art Spec) · [`docs/implementation_plan.md`](./implementation_plan.md) (3D Pack Opener Vertical Slice)  
> **Design Targets:** **2–4 Players** · **20–40 Minute Matches** (20–30m in 2p; 30–40m in 3–4p) · **Physical + Digital Parity** · **Core Set Box + Booster Chase Model**

---

## 1. Core Design Pillars

1. **Consistent Frontier Pacing (*Ember Core Ramp*):** Players gain **+1 max Ember Core** automatically each Dawn (from `1` up to `10`) and refill spent cores every round. Decks contain zero "blank" land cards—eliminating mana screw and mana flood while keeping a crisp, predictable game clock.
2. **High-Agency Interaction (*Direct Targeting + Alternating Actions*):** Players alternate **single-action turns** clockwise within each round. Attackers directly target rival Units, Landmarks, or Hearths with **persistent damage**, while defenders protect key pieces through **Guard** structures/units, **Ready-Unit Exhaust-to-Intercept**, and zero-pause face-down **Ward Tactics**.
3. **Tactile Settlement & Engine Building (*Turn-0 Identity + District Plots*):** Before Turn 1, every player establishes a **Turn-0 Settlement Loadout** (**1 Protagonist Hero + 1 Home Hearth + 2 Tier-1 Foundation Landmarks**). Because baseline draw is **1 card per Dawn**, players *must* develop and upgrade their **4 District Plots** to draw extra cards, harvest Living Ink charges, and generate **Prosperity**—forcing rivals to raid and prune each other's engines before they snowball out of control.

---

## 2. Dual Victory & Natural Anti-Stall Counterbalance

A match of *Ink & Ember* ends immediately via either of two victory paths:

| Victory Path | Condition | Strategic Role & Anti-Stall Loop |
| :--- | :--- | :--- |
| **1. Frontier Prosperity** *(Engine Victory)* | Reach **20 Prosperity** *(checked at Dawn harvest or immediately on active milestone gain)* | Rewards building, upgrading, and protecting a thriving settlement engine while completing charters and frontier objectives. |
| **2. Hearth Collapse** *(Siege Victory)* | Reduce rival **Hearth Stability** to **`0`** *(last settlement standing wins)* | Punishes greedy, undefended city-building and breaks board stalls through persistent damage and direct raids. |

### How Prosperity & Aggression Keep Each Other Honest
- **Hybrid Passive + Active Prosperity:**
  - **Passive Dawn Output:** Standing Landmarks (and select civic Units) print **Prosperity Pips (`✦ 1`, `✦ 2`)** on their card frame, scored simultaneously during each Dawn Phase.
  - **Active Frontier Output:** Players also earn burst Prosperity by completing Relic/Event milestones and claiming **Siege Spoils** in combat:
    - **Razing an Enemy Tier-2+ Landmark:** Attacker gains **`+1 Prosperity`** (destroying a Tier-1 Foundation awards `0 Prosperity` but strips the rival's engine slot and Overbuild pad).
    - **Extinguishing a Rival Hearth (`0 Stability`):** That rival is eliminated, and the attacking player claims **`+4 Prosperity`** and **refreshes `2 Ember Cores`**—ensuring aggressive decks accelerate toward closing out 3–4 player tables instead of running out of steam after one knockout.
- **Why Turtling Fails:** With **Draw 1 per Dawn** and **Ember scaling `1 → 10`**, an uncontested 4-Plot engine rapidly compounds card advantage, Ink counters, and `3–5+` Prosperity per Dawn. Sitting back passively lets the strongest builder run away with the game; conversely, over-investing solely in fragile civic districts leaves them exposed to direct raids and sabotage (`Salt the Ember Core`).

---

## 3. Cosmology as Resource Economy: Ember & Living Ink

Directly inheriting the cosmology of [`docs/lore_bible.md`](./lore_bible.md):

### 3.1 Ember Cores (*Persistent Energy & Stability*)
- **Role:** Primary expendable resource used to play cards, deploy your Protagonist, overbuild Landmarks, and pay activated `[Action]` costs.
- **Auto-Ramp Curve:** Every player starts Round 1 with **`1` max Ember Core**. At the start of each Dawn, max Ember increments by **`+1`** (up to a hard cap of **`10`**) and all spent Ember Cores refill.
- **Physical / Digital Ergonomics:** Tracked physically via a `1–10` brass Hearth dial (showing Max vs. Current Ember) or `10` double-sided Ember Core tokens (*Lit* / *Spent*).

### 3.2 Living Ink (*Ephemeral Manifested Potential & Charge Counters*)
- **Role:** Narrative medium for fluid magic, temporary manifestations, and **card-specific charge counters** (analogous to *Magic* Charge/Energy counters).
- **Curve Integrity Guardrail:** Living Ink counters are **strictly card- and ability-specific charges**—they are **never** spent as generic "+1 temporary Ember" Treasure ramp, keeping early-turn Ember curve pacing tight and predictable.
- **Mechanical Expressions:**
  1. **Ink Counters (`[Ink X]`):** Scribe, Artificer, Relic, and `Inkwrought` cards accumulate **Ink counters** through specific triggers (e.g., *"Whenever you play a Moment or chart a Landmark, put 1 Ink counter here"*) and spend them via `[Ink X]` abilities to draw cards, "unwrite" rival buffs/wards, or fuel bursts of value.
  2. **Fleeting Manifestations:** `Inkwrought` creatures and Living Ink Moments deliver high immediate impact that transforms or dissipates unless sustained by parchment/Ink counters.

---

## 4. Deck Construction & Turn-0 Settlement Loadout

### 4.1 The 4-Card Turn-0 Settlement Loadout *(Outside the Main Deck)*
Before shuffling, each player places four starting pieces onto their playmat:

1. **1 Protagonist Hero (`Haven → Battlefield`):**
   - Begins Turn 0 safely in your **Hearth Haven** (cannot be attacked while in Haven), providing a printed **Haven Passive** or `[Action / Exhaust]` leadership ability from Round 1.
   - **Deploying to the Frontier:** Once you can pay your Protagonist's printed Ember Cost (`3–5` across existing Heroes in [`src/data/mockSet.ts`](../src/data/mockSet.ts)), you may spend **1 Action + their Ember Cost** to deploy them onto the Battlefield as a Hero Unit.
   - **Defeat & Recovery:** If reduced to `0 Resolve` on the Battlefield, your Protagonist is not discarded; they retreat back to your **Hearth Haven** with a **1-Round Recovery Lock** (cannot redeploy until the round after next) and gain a cumulative **`+2 Ember` Redeploy Tax** for future deployments.
2. **1 Home Hearth Card:**
   - Anchors your settlement, setting your starting **Hearth Stability (`20–25 HP`)** and granting one subtle asymmetric settlement trait (e.g., hospitality sustain, industrial extraction, or mobile outposts).
3. **2 Tier-1 Foundation Landmarks:**
   - Selected during deckbuilding from a curated **Tier-1 Foundation Pool** (separate from main-deck Landmarks).
   - Both Foundations begin Turn 0 **already active** in 2 of your **4 District Plots**, giving every deck an immediate city silhouette, early utility, and Overbuild pads.

### 4.2 Player Board Layout (Compact 2–4p Footprint)

```mermaid
flowchart TB
    subgraph Frontier["FRONTIER BATTLEFIELD (Units & Deployed Protagonist)"]
        U1["Guard / Frontline Units"]
        U2["Characters · Companions · Creatures · Spirits"]
    end
    subgraph Settlement["PLAYER SETTLEMENT ROW"]
        H["HOME HEARTH (20-25 HP)\n+ PROTAGONIST HAVEN"]
        P1["Plot 1:\nTier-1 Foundation"]
        P2["Plot 2:\nTier-1 Foundation"]
        P3["Plot 3:\nOpen District Plot"]
        P4["Plot 4:\nOpen District Plot"]
        W["WARD SLOT (Max 1)\nFace-Down Tactic"]
    end
    Frontier --- Settlement
```

### 4.3 Main Deck Rules & Six-Domain Architecture
- **Deck Size:** **40 cards** baseline *(with a high-variance starter blueprint of `10` Common pairs + `20` Uncommon/Rare/Mythic singletons = `30` unique card titles per deck; tunable up to 50 cards if needed)*.
- **Copy Limits:**
  - **Commons, Uncommons & Rares:** Max **2 copies** per card.
  - **Mythics & Uniquely Named Heroes/Companions/Spirits:** Max **1 copy** per card *(you may not include the exact same named Hero version in your 40-card deck as your Haven Protagonist, though companion cards like `Kestrel` alongside `Solenne` are legal)*.
- **The Six Frontier Domains + Neutral *(Full Spec: [`docs/domains_and_starter_decks.md`](./domains_and_starter_decks.md))*:**
  - **Your 2-Domain Deck Identity:** Your **Protagonist (`1 Domain`) + Home Hearth (`1 Domain`)** define the legal Domains for your **2 Tier-1 Foundations** and **40-card main deck** (plus **Neutral** cards, which make up `~25%` of a deck).
  - **The Six Domains:** **Bastion** *(civic architecture, guards & repair)* · **Crucible** *(forges, Kilnspire extraction, relics, Overbuild & siege)* · **Folio** *(Living Ink `[Ink X]`, scribes, optics & unwriting)* · **Horizon** *(wayfarers, gliders, freebooters, Bell-Court initiative & airborne tempo)* · **Wilds** *(herbalists, territorial fauna, frost & ecological guardians)* · **Mistveil** *(mist-craft, face-down `[Ward]` mastery, smuggling, redirection & Threshold Spirits)*.
  - **Traits vs. Domains:** Guilds and craft circles (`Emberwright`, `Scribe`, `Wayfarer`, etc.) serve as societal narrative roles and world-building texture rather than hard mechanical card types or deckbuilding restrictions; species (`Shellfolk`, `Barkfolk`, `Cinderkin`, `Plumefolk`, `Silkmothfolk`, `Hornfolk`) and creature lineages (`Tidebeast`, `Mistlure`, `Seamstalker`, `Inkwrought`, `Emberbound`, `Remnant`, `Threshold`) remain narrative and synergy traits.

### 4.4 Starting Hand, Mulligan & 2–4p Turn-Order Balance
- **Starting Hand:** Draw **5 cards** (adjusted by seat below).
- **Partial Redraw Mulligan:** Once before Round 1, set aside any number of cards from your opening hand, draw that many replacement cards, then shuffle the set-aside cards back into your deck.
- **Turn-Order Catch-Up Table:**

| Seat Order (Round 1) | Opening Hand Size | Starting Hearth Stability Bonus |
| :--- | :---: | :---: |
| **Seat 1 (Initial Bell-Holder)** | `5 cards` | Base Hearth Stability (`+0`) |
| **Seat 2 (in 2-Player Match)** | `6 cards` | Base Hearth Stability (`+0`) *(or `5 cards` + `+2 Stability` in playtest A/B)* |
| **Seat 2 (in 3–4 Player Match)** | `5 cards` | **`+2 Hearth Stability`** |
| **Seats 3 & 4 (in 3–4 Player Match)** | **`6 cards`** | **`+2 Hearth Stability`** |

---

## 5. Round Structure & Alternating Single-Action Cadence

Each round flows through three clean phases designed for zero priority-passing bloat across tabletop and digital play:

```mermaid
stateDiagram-v2
    [*] --> Dawn
    Dawn: 1. DAWN PHASE (Simultaneous)\n• +1 Max Ember Core (cap 10) & Refill\n• Ready all exhausted cards\n• Draw 1 card\n• Score Prosperity Pips & resolve Dawn triggers
    Action: 2. FRONTIER ACTION PHASE (Clockwise Single Actions)\n• Play a Card (Unit / Landmark / Overbuild / Relic / Moment / Event)\n• Set a Face-Down Ward Tactic (paid upfront)\n• Deploy Protagonist from Haven\n• Attack a Direct Target with 1 Ready Unit\n• Activate an [Action] Ability\n• Claim the Bell / Pass (first to pass acts first next Dawn!)
    Dusk: 3. DUSK PHASE (Cleanup & Modular Mist Tide Hook)\n• Expire temporary "until Dusk" effects\n• Resolve fleeting Inkwrought / upkeep checks\n• [Variant Hook] Mist Tide Shifts & Non-Player Wild Events
    Dawn --> Action
    Action --> Action: Next active player takes 1 Action
    Action --> Dusk: All players have Passed
    Dusk --> Dawn: Next Round
```

### 5.1 Phase 1 — Dawn Phase *(Simultaneous Setup)*
1. **Kindle:** Every player increases their max Ember Cores by `+1` (up to `10`) and refills all Ember Cores.
2. **Ready:** Ready all exhausted Units, Landmarks, Relics, and Protagonists (if a Protagonist suffered a 1-round defeat lock *last* round, that lock clears at the *following* Dawn).
3. **Draw:** Every player draws **1 card** from their deck *(if a deck is empty, no instant loss—instead, failing to draw deals `2` fatigue damage to your Hearth Stability)*.
4. **Harvest & Dawn Engines:** Score all active **Prosperity Pips (`✦`)** on standing Landmarks/Units and resolve `"At Dawn"` abilities in clockwise order starting with the **Bell-Holder**. If one or more players reach **`20+ Prosperity`**, the player with the highest total wins immediately (ties broken in favor of the current Bell-Holder, then clockwise).

### 5.2 Phase 2 — Frontier Action Phase *(Alternating Single Actions)*
Starting with the **Bell-Holder** and moving clockwise, each player takes **one crisp action** on their turn:
1. **Play a Card:** Pay its Ember Cost to deploy a Unit, construct/Overbuild a Landmark, attach a Relic, or resolve a Moment/Event.
2. **Set a Ward Tactic:** Pay a `Tactic` card's full Ember Cost upfront and place it face-down into your single **Ward Slot** *(if you already have a face-down Ward, you may replace and discard the old one)*.
3. **Deploy Protagonist:** Pay your Protagonist's Ember Cost (+ any Redeploy Tax) to move them from your Hearth Haven onto the Battlefield *(enters Exhausted unless they have **Swift**)*.
4. **Attack with 1 Ready Unit:** Exhaust one Ready Unit you control and declare a direct target (any rival's Unit, Landmark, or Hearth, subject to **Guard**).
5. **Activate an `[Action]` Ability:** Pay the printed cost (Ember, `[Exhaust]`, and/or `[Ink X]`) on a card you control or your Haven Protagonist.
6. **Claim the Bell / Pass:**
   - **First Player to Pass ("Claiming the Bell"):** Immediately takes the **Bell-Court Initiative Token**—guaranteeing they act **first** in next round's Action Phase—and takes no further proactive actions this round.
   - **Soft vs. Hard Pass Decision:** Passing locks you out of further proactive actions for the current round, **but** your Ready units can still **Exhaust to Intercept** incoming attacks and your face-down **Ward Tactic** still triggers automatically!
   - Remaining players continue rotating single actions until every player has Passed.

### 5.3 Phase 3 — Dusk Phase *(Reconciliation & Modular Mist Tide Slot)*
- **Baseline Core Cleanup:** Clear `"until Dusk"` modifiers, resolve end-of-round `Inkwrought` / upkeep triggers, and advance to the next Dawn.
- **Modular Mist Tide & Non-Player Frontier Hook *(Experimental Layer)*:**
  - Dusk serves as the dedicated architectural sandbox for **Mist Tide Shifts** and **non-player environment actions** (e.g., a shared Mist Tide event deck shifting frontier weather every 2–3 rounds, or an industrial **Wild Hostility** track where over-extraction awakens neutral `Tidebeasts` or `Mistlures` that cards like `Counterfeit Wax & Mistlure` can redirect onto rival settlements).
  - Keeping this hook cleanly encapsulated inside Dusk allows v0.1 core PvP balance to stabilize first while supporting rich narrative modes, PvPvE variants, and seasonal scenarios without rewriting core turn rules.

---

## 6. Combat, Direct Targeting, Intercepts & District Overbuilding

### 6.1 Entry Readiness
- **Units & Deployed Protagonists:** Enter the Battlefield **Exhausted** (cannot attack or pay `[Exhaust]` costs until next Dawn) unless they have **Swift**.
- **Landmarks & Relics:** Enter play **Ready**—allowing newly built districts to immediately feel rewarding.

### 6.2 Targeting, Guard & Defender's Exhaust-to-Intercept
1. **Declare Attacker & Direct Target (Free-for-All):** The active player exhausts 1 Ready Unit and chooses **any opponent's Unit, Landmark, or Hearth** as the target.
2. **Enforce `Guard`:** If that defending player controls at least one Unit or Landmark with **Guard**, the attacker *must* choose a **Guard** permanent controlled by that player *(unless the attacker has **Airborne**, which bypasses non-Airborne Guards)*.
3. **Check Face-Down `[Ward]` Trigger:** If the attack meets the exact trigger condition of the defender's face-down **Ward Tactic** (e.g., *"When an enemy Unit attacks one of your Landmarks"*), the Tactic flips face-up and resolves automatically before combat damage—zero priority prompt required!
4. **Defender's Choice — `Exhaust-to-Intercept`:** If the attacker is still valid and did not already target a Guard, the defending player may **Exhaust 1 Ready Unit they control** to step in front and become the new combat target *(Airborne attackers can only be intercepted by Units with **Airborne** or **Ranged**).*
   - *Design Payoff:* Players never stall behind free untapped blockers as in MTG—intercepting requires holding a unit back Ready (forgoing its attack/engine tap) and trades persistent health.

### 6.3 Damage Resolution & Persistence
- **Unit vs. Unit:** Simultaneous strike—both Units deal damage equal to their **Power** to the other's **Resolve (HP)**. Any Unit with damage `>=` its Resolve is defeated (discarded, or returned to Haven if it is a Protagonist).
- **Unit vs. Landmark / Hearth:** Attacker deals its **Power** to the Landmark's **Durability** or Hearth's **Stability**. Landmarks and Hearths deal `0` strike-back damage by default *(unless fortified with a keyword like **Thorns / Bastion X**)*.
- **Persistent Damage:** Damage stays on Units, Landmarks, and Hearths across rounds until repaired/healed or destroyed.

### 6.4 District Plots & Overbuilding
- Each settlement has exactly **4 District Plots** (2 occupied at Turn 0 by Foundation Landmarks, 2 open).
- **Building into an Open Plot:** Pay a Landmark's full Ember Cost as 1 Action to place it Ready into an empty plot.
- **Overbuilding (`-2 Ember` Upgrade Discount):** As 1 Action, you may build a Landmark from your hand **on top of any existing Landmark you control** (retiring the old Landmark to your discard pile) to reduce the new Landmark's cost by **`2 Ember`** *(minimum `1 Ember`)*.
  - *Tactical Utility:* Overbuilding lets you upgrade Turn-0 Foundations on curve, pivot your city's output mid-game, or salvage value from a heavily damaged Landmark right before an enemy finishes razing it for `+1 Prosperity` Siege Spoils!

---

## 7. Card Anatomy, Frame Stat Badges & Starter Keywords

### 7.1 Card Types & Frame Stat Layout
Designed for across-the-table legibility in 4-player physical matches and clean rendering in [`src/render/cardCanvasRenderer.ts`](../src/render/cardCanvasRenderer.ts):

| Card Category | Subtypes in `mockSet.ts` | Top Pip | Side / Mid Frame Pip | Bottom-Left Badge | Bottom-Right Badge | Board Zone & Lifespan |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Protagonist / Hero** | `Hero`, `Mythic Hero` | **Ember Cost** | **Prosperity (`✦ 0–2`)** | **Power (`⚔`)** | **Resolve (`♥`)** | Starts in Haven (if Protagonist) or Deck; deploys to Battlefield |
| **Unit** | `Character`, `Companion`, `Creature`, `Mythic Spirit` | **Ember Cost** | **Prosperity (`✦ 0–2`)** *(if `> 0`)* | **Power (`⚔`)** | **Resolve (`♥`)** | Frontier Battlefield (persistent damage) |
| **Landmark** | `Landmark` *(Foundation / District / Outpost)* | **Ember Cost** *(`0` on Turn-0 Foundations)* | **Prosperity (`✦ 0–3`)** | — | **Durability (`⛨`)** | Occupies 1 of 4 District Plots (persistent damage) |
| **Home Hearth** | `Hearth` *(Turn-0 Loadout)* | — | — | — | **Stability (`20–25`)** | Settlement Center (0 = Eliminated) |
| **Relic** | `Relic` | **Ember Cost** | — | — | — | Attaches to a Unit or Landmark *(no Plot used)* |
| **Moment / Event** | `Moment`, `Event` | **Ember Cost** | — | — | — | Resolves in 1 Action → Discard |
| **Tactic** | `Tactic` | **Ember Cost** | — | — | — | Play as 1 Action **OR** pay upfront face-down into **Ward Slot** |

### 7.2 Core v0.1 Keyword Glossary
- **`Guard`:** Enemies attacking your settlement must target a permanent you control with `Guard` first.
- **`Swift`:** This Unit enters play Ready (may attack or `[Exhaust]` on a subsequent action this round).
- **`Airborne`:** Ignores non-`Airborne` `Guard` permanents and can only be intercepted by `Airborne` or `Ranged` Units.
- **`Overbuild`:** *(Core rule on all main-deck Landmarks)* Retire one of your Landmarks when playing this to pay `2` less Ember (min `1`). Cards with **`Overbuild Bonus:`** gain an extra effect when upgraded over a Landmark.
- **`[Ink X]`:** Remove `X` Living Ink counters from this permanent to pay for an ability.
- **`[Ward]`:** Printed trigger condition on a `Tactic` card; while face-down in your Ward Slot, automatically flips and resolves when an opponent triggers that condition.
- **`Repair X` / `Mend X`:** Remove up to `X` damage from target Landmark/Hearth (`Repair`) or Unit (`Mend`).

---

## 8. Prototype Turn-0 Loadouts & Vertical Slice Card Drafts (`mockSet.ts`)

> [!NOTE]
> The numbers below serve as an initial **v0.1 paper-and-greybox playtest baseline** grounded directly in existing cards from [`src/data/mockSet.ts`](../src/data/mockSet.ts), without modifying TypeScript source files yet.

### 8.1 Two Sample Turn-0 Settlement Loadouts

#### Loadout A — *Solenne's Rim-Watch Guildhold* (Tempo · Exploration · Ink Tricks)
- **Protagonist:** `051` **Solenne, Wind-Rider of the Mist-Wall** *(Cost 4 · `⚔ 3` / `♥ 4` · `✦ 1` · Airborne)*
  - *Haven Ability — `[Action, Exhaust]`:* Give target friendly Unit `+1 Power` until Dusk, or place `1 Ink counter` on target Scribe or Landmark you control.
  - *Battlefield Ability:* **Airborne**. Whenever Solenne attacks an enemy Landmark or Hearth, draw 1 card (then discard 1 card unless you spend `[Ink 1]` from any card you control).
- **Home Hearth:** **The Hearth-Keep** *(Starting Stability: `24`)*
  - *Passive:* At Dawn, if you control an undamaged Landmark, Mend `1` on a friendly Character or Companion.
- **Turn-0 Foundation 1:** **Cliffside Glider Spar** *(Tier-1 Foundation · Durability `⛨ 3` · `✦ 0`)*
  - *`[Action, Exhaust, 1 Ember]`:* Grant a friendly Unit **Airborne** until Dusk.
- **Turn-0 Foundation 2:** **Bell-Court Scriptorium** *(Tier-1 Foundation · Durability `⛨ 4` · `✦ 1`)*
  - *Trigger:* Whenever you set a Ward Tactic or play a Moment, put `1 Ink counter` here. *`[Action, Exhaust, Ink 2]`:* Draw 1 card.

#### Loadout B — *Kethra's Kilnspire Foundry* (High-Extraction Engine · Overbuild · Heavy Siege)
- **Protagonist:** `033` **Kethra, Kilnspire Factor** *(Cost 4 · `⚔ 4` / `♥ 5` · `✦ 0`)*
  - *Haven Ability — `[Action, Exhaust]`:* Deal `1` damage to one of your own Landmarks to reduce the cost of the next Landmark or Relic you play this round by `1 Ember`.
  - *Battlefield Ability:* **Guard**. Whenever you **Overbuild** a Landmark, Kethra deals `2` damage to target enemy Unit or Landmark.
- **Home Hearth:** **Kilnspire Crucible** *(Starting Stability: `22`)*
  - *Passive:* Whenever you Overbuild a Landmark, Repair `1` on this Hearth and draw 1 card (max once per round).
- **Turn-0 Foundation 1:** **Open Slag Kiln** *(Tier-1 Foundation · Durability `⛨ 4` · `✦ 1`)*
  - *Dawn:* Deal `1` damage to this Landmark; if it survives, your first Unit or Relic this round costs `1` less Ember *(min 1)*.
- **Turn-0 Foundation 2:** **Terraced Watchpost** *(Tier-1 Foundation · Durability `⛨ 4` · `✦ 0` · **Guard**)*
  - *Passive:* **Guard** *(protects your Hearth and fragile districts from Turn 1 raiders until battered down)*.

---

### 8.2 Sample Prototype Card Mapping Across `src/data/mockSet.ts`

| Set # | Card Name (`mockSet.ts`) | Type & Rarity | Cost | Stats & Prosperity | Prototype v0.1 Rules Text |
| :---: | :--- | :--- | :---: | :---: | :--- |
| `001` | **Pip, Dusk-Watch Lantern-Runner** | Character · Common | `1` | `⚔ 1` / `♥ 2` · `✦ 0` | **Swift**. When Pip enters, you may reveal a face-down Ward Tactic; if you don't, Repair `1` on a friendly Landmark. |
| `004` | **Bramble, Threshold Sentinel** | Companion · Common | `1` | `⚔ 1` / `♥ 3` · `✦ 0` | **Guard**. While you control an undamaged Landmark, Bramble gets `+1 Power` when intercepting or attacked. |
| `011` | **Oath-Ground Indigo** | Relic · Common | `1` | *Relic Attachment* | Attach to a friendly Unit or Landmark. Host gains: *"At Dawn, put `1 Ink counter` here. `[Ink 2]`: Draw 1 card."* |
| `013` | **Halima, Sun-Lens Glasswright** | Character · Uncommon | `3` | `⚔ 2` / `♥ 4` · `✦ 0` | **Ranged** *(may intercept Airborne)*. `[Action, Exhaust]`: Deal `1` damage to target Unit, or `2` damage if you control 3+ Landmarks. |
| `022` | **Tomas, Keeper of the Hearth-Keep** | Hero · Rare | `4` | `⚔ 2` / `♥ 6` · `✦ 1` | **Guard**. At Dawn, Mend `1` on each other friendly Character and Companion. *(Also playable as a Haven Protagonist).* |
| `026` | **The Crossroads Bell-Court** | Landmark · Rare | `3` | `⛨ 5` · `✦ 1` | **Overbuild Bonus:** Draw 1 card. Whenever you **Claim the Bell** (pass first), gain `+1 Prosperity`. |
| `036` | **Saltflat Tidebeast** | Creature · Uncommon | `4` | `⚔ 5` / `♥ 5` · `✦ 0` | Deals `+2` damage when attacking Landmarks. *(Dusk Mist Tide Synergy: Enters with **Swift** if a Landmark was destroyed this round).* |
| `039` | **Unbound Inkwrought** | Creature · Uncommon | `3` | `⚔ 5` / `♥ 3` · `✦ 0` | **Swift**. Enters with `1 Ink counter`. **At Dusk:** Remove `1 Ink counter` from Unbound Inkwrought; if you cannot, sacrifice it. |
| `045` | **Kilnspire Smelter-Terrace** | Landmark · Uncommon | `3` | `⛨ 5` · `✦ 2` | **Overbuild Bonus:** Put a `+1/+1` Ember counter on a friendly Unit. **At Dawn:** Deal `1` damage to your own Hearth. |
| `047` | **Salt the Ember Core** | Tactic · Common | `2` | *Tactic / Ward* | **Action:** Deal `4` damage to target Landmark. **`[Ward]`** *When an enemy Overbuilds or activates a Landmark:* Deal `3` damage to that Landmark and exhaust it. |
| `048` | **Counterfeit Wax & Mistlure** | Tactic · Common | `2` | *Tactic / Ward* | **Action:** Exhaust target non-Hero Unit. **`[Ward]`** *When an enemy Unit declares an attack against your Settlement:* Redirect that attack to another valid Unit or Landmark (even an opponent's in 3–4p!). |
| `052` | **Kestrel, Sun-Hawk of the Rim** | Mythic Companion | `3` | `⚔ 3` / `♥ 3` · `✦ 0` | **Airborne, Swift**. When Kestrel attacks, you may peek at the defending player's face-down Ward Slot (and spend `1 Ember` to disarm/discard it). |

---

## 9. Physical & Digital Product Architecture

*Ink & Ember* bridges accessible board-game completeness with high-craft TCG collectibility across both physical tabletop products and the digital client:

1. **The Core Set Box (*"Complete Game in a Box" — Full Spec in [`docs/domains_and_starter_decks.md`](./domains_and_starter_decks.md)*):**
   - Contains everything 2–4 players need out of the box: **4 Complete 40-Card Starter Decks** (`30` unique titles each), **all 6 Domain Protagonists**, **all 6 Domain Home Hearths** (`2x` copies each for `36` mix-and-match combinations), **8 Tier-1 Foundation Landmarks** (`2x` copies each), `1–10` brass-styled Ember Core dials, indigo glass Living Ink counters, Prosperity trackers, and the Bell-Court Initiative token.
   - Guarantees fair, balanced tabletop entry with zero mandatory blind-pack barrier to play.
2. **"Beyond-the-Rim" Booster Packs (*Expansion Sidegrades + Dual-Medium Cosmetic Chase*):**
   - Directly powered by the 7–8 card backwards-escalation pack architecture already built in [`src/data/mockSet.ts`](../src/data/mockSet.ts) (`3 Common → 2 Uncommon → 1 Rare/Mythic → 1 Guaranteed Bonus → ~15% Double-Hit`):
     - **Horizontal Mechanical Variety:** Introduces Dual-Domain ("Gold") build-arounds, new Protagonists, alternative Home Hearths, specialized Rares/Mythics (such as `030 Solenne & Kestrel`), and cross-frontier creatures that widen deck diversity horizontally without invalidating Core Box decks.
     - **Collectible Cosmetic Chases:** Showcases the *Living Ink* Full-Bleed Borderless (`Prefix A2`), Grimoire Woodcut Showcase frames, flagship Stylized `_hero` Portraits (`3:4`), and masked **Gilded Foils**.

---

## 10. Open Roadmap & Next Sessions

1. ~~**Frontier Domains & 4-Protagonist Starter Decks:**~~ *Completed in [`docs/domains_and_starter_decks.md`](./domains_and_starter_decks.md).*
2. **Card Schema & `cardCanvasRenderer.ts` Frame Integration:** Extend `CardDefinition` in [`src/data/types.ts`](../src/data/types.ts) with `domain`, `power`, `resolve`, `durability`, `prosperity`, and `rulesText` fields (aliasing `essenceCost` → `emberCost`) and render brass/parchment stat & Prosperity badges across all card frames.
3. **Art Brief Handoff (`@sprite-artist`) for Newly Created Starter-Deck Cards, Hearths & Foundations:** Generate dual-medium art briefs for the newly introduced Core Box cards so every playable starter card has painted artwork matching `docs/asset_plan.md`.
4. **Paper / Greybox Digital Playtest Sandbox:** Build a 2–4p rules/tabletop prototype to validate the `20 Prosperity` vs. `22–25 Hearth Stability` race clock, `Draw 1` engine dependency, `-2 Ember` Overbuild tempo, and Seat 2–4 catch-up numbers.
5. **Dusk "Mist Tide" Variant & PvPvE Sandbox:** Prototype optional Dusk Mist Tide decks and Wild Hostility rules once core 2–4p PvP pacing is verified.
