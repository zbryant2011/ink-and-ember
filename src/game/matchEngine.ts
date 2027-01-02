import { getAnyCardById } from '../data/coreBoxCards';
import { expandDeckList, getStarterDeckById } from '../data/starterDecks';
import { getCardCategory, getEmberCost, hasCardKeyword, type CardDefinition, type CardKeyword } from '../data/types';
import type {
  CombatContext,
  LandmarkInstance,
  MatchAction,
  MatchLogEntry,
  MatchOptions,
  MatchState,
  MistTideWeather,
  PlayerState,
  PromptResponse,
  RelicInstance,
  SeatSetupConfig,
  TargetRef,
  UnitInstance,
} from './matchTypes';

// ── Deterministic Seeded PRNG (Mulberry32) ────────────────────────────────────

export function nextRandom(state: MatchState): number {
  let s = (state.rngState + 0x6d2b79f5) >>> 0;
  state.rngState = s;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffleInPlace<T>(state: MatchState, items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom(state) * (i + 1)) % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

function nextUid(state: MatchState, prefix: string): string {
  state.uidCounter += 1;
  return `${prefix}-${state.uidCounter}`;
}

export function addLog(
  state: MatchState,
  tag: MatchLogEntry['tag'],
  text: string,
  seat?: number,
): void {
  state.logCounter += 1;
  state.log.push({
    id: state.logCounter,
    round: state.round,
    phase: state.phase,
    seat,
    tag,
    text,
  });
  if (state.log.length > 260) {
    state.log.splice(0, state.log.length - 260);
  }
}

export function cloneMatchState(state: MatchState): MatchState {
  return structuredClone(state);
}

function isGameOver(state: MatchState): boolean {
  return state.phase === 'GAME_OVER';
}

// ── Derived Stat & Keyword Evaluators ─────────────────────────────────────────

export function hasControlOfUndamagedLandmark(player: PlayerState): boolean {
  return player.plots.some((p) => p !== null && p.damage === 0);
}

export function getLandmarkCount(player: PlayerState): number {
  return player.plots.filter((p) => p !== null).length;
}

export function getUndamagedLandmarkCount(player: PlayerState): number {
  return player.plots.filter((p) => p !== null && p.damage === 0).length;
}

export function getUnitKeywords(player: PlayerState, unit: UnitInstance): Set<CardKeyword> {
  const kws = new Set<CardKeyword>(unit.card.keywords ?? []);
  for (const kw of unit.tempKeywords) kws.add(kw);
  for (const r of unit.attachedRelics) {
    if (r.card.id === 'cb-gale-canvas-wings') kws.add('Airborne');
    if (r.card.id === 'cb-jarred-mistlure-bait') kws.delete('Guard');
  }
  if (unit.exhausted || unit.guardDisabledUntilDusk) {
    // Exhausted Guard units stop enforcing Guard until readied (Yaro / False Beacon Flare spec)
    if (unit.guardDisabledUntilDusk) kws.delete('Guard');
  }
  void player;
  return kws;
}

export function getLandmarkKeywords(landmark: LandmarkInstance): Set<CardKeyword> {
  const kws = new Set<CardKeyword>(landmark.card.keywords ?? []);
  for (const r of landmark.attachedRelics) {
    if (r.card.id === 'cb-jarred-mistlure-bait') kws.delete('Guard');
  }
  if (landmark.guardDisabledUntilDusk) {
    kws.delete('Guard');
  }
  return kws;
}

export function getEffectiveUnitPower(
  state: MatchState,
  player: PlayerState,
  unit: UnitInstance,
  isIntercepting = false,
): number {
  let p = (unit.card.power ?? 0) + unit.plusOneCounters + unit.powerCounters + unit.tempPower;
  const kws = getUnitKeywords(player, unit);

  // Relics
  for (const r of unit.attachedRelics) {
    if (r.card.id === 'cb-gale-canvas-wings') p += 1;
    if (r.card.id === 'field-book-outer-reaches') p += 1;
    if (r.card.id === 'cb-crucible-slag-hammer') p += 2;
    if (r.card.id === 'cb-ironclad-siege-ram') p += 2;
  }

  // Card stat passives
  if (unit.card.id === 'bramble-threshold-sentinel' && hasControlOfUndamagedLandmark(player)) {
    p += 1;
  }
  if (unit.card.id === 'cb-soot-cloak-saboteur' && player.wardSlot !== null) {
    p += 1;
  }

  // Aura buffs from other friendly cards
  const hasSkyPier = player.plots.some((lm) => lm?.card.id === 'cb-sky-pier-glider-dock');
  if (hasSkyPier && kws.has('Airborne')) {
    p += 1;
  }
  const hasCorin = player.battlefield.some(
    (u) => u.uid !== unit.uid && u.card.id === 'cb-corin-rim-gate-marshal',
  );
  if (hasCorin && (kws.has('Airborne') || isIntercepting)) {
    p += 1;
  }

  // Mist Tide weather bonus
  if (state.mistTideWeather?.id === 'ember-gale' && kws.has('Airborne')) {
    p += 1;
  }

  return Math.max(0, p);
}

export function getEffectiveUnitResolve(
  player: PlayerState,
  unit: UnitInstance,
  isIntercepting = false,
): number {
  let r =
    (unit.card.resolve ?? 1) +
    unit.plusOneCounters +
    unit.resolveCounters +
    (unit.rootCounter ? 1 : 0);

  for (const rel of unit.attachedRelics) {
    if (rel.card.id === 'cb-gale-canvas-wings') r += 1;
    if (rel.card.id === 'field-book-outer-reaches') r += 2;
    if (rel.card.id === 'cb-rime-thread-shroud') r += 2;
    if (rel.card.id === 'cb-masons-oath-chisel') r += 2;
  }

  const hasCorin = player.battlefield.some(
    (u) => u.uid !== unit.uid && u.card.id === 'cb-corin-rim-gate-marshal',
  );
  if (hasCorin && (getUnitKeywords(player, unit).has('Airborne') || isIntercepting)) {
    r += 1;
  }
  return Math.max(1, r);
}

export function getEffectiveLandmarkDurability(
  player: PlayerState,
  landmark: LandmarkInstance,
): number {
  let d = landmark.card.durability ?? 4;
  for (const rel of landmark.attachedRelics) {
    if (rel.card.id === 'cb-surveyors-brass-plumb') d += 3;
    if (rel.card.id === 'brass-chronicle-of-kilnspire') d += 2;
    if (rel.card.id === 'guildhall-sun-orrery') d += 1;
    if (rel.card.id === 'cb-rime-thread-shroud') d += 2;
  }
  if (player.battlefield.some((u) => u.card.id === 'cb-barkfolk-root-weaver')) {
    d += 2;
  }
  return Math.max(1, d);
}

export function getLandmarkProsperity(landmark: LandmarkInstance): number {
  if (landmark.frozenRounds > 0) return 0;
  let total = landmark.card.prosperity ?? 0;
  for (const rel of landmark.attachedRelics) {
    if (rel.card.id === 'brass-chronicle-of-kilnspire') total += 1;
  }
  return total;
}

export function getEffectivePlayCost(
  player: PlayerState,
  card: CardDefinition,
  options?: { isOverbuild?: boolean; isWard?: boolean; targetPlayer?: PlayerState },
): number {
  const base = getEmberCost(card);
  const cat = getCardCategory(card);
  const isOverbuild = Boolean(options?.isOverbuild);
  const isWard = Boolean(options?.isWard);

  let cost = base;

  // Hearthroot Warden self-discount
  if (card.id === 'hearthroot-warden') {
    const discount = Math.min(3, getUndamagedLandmarkCount(player));
    cost = Math.max(3, base - discount);
  }

  // Overbuild -2 Ember discount (min 1)
  if (isOverbuild && cat === 'Landmark') {
    cost -= 2;
    if (player.discounts.nextOverbuildExtra > 0) {
      cost -= player.discounts.nextOverbuildExtra;
    }
  }

  // Kellen, Ridge Road Tinker passive: first Relic or Overbuild each round costs -1
  const hasOren = player.battlefield.some((u) => u.card.id === 'oren-tinker-smith');
  if (hasOren && !player.discounts.firstRelicOrOverbuildUsed && (cat === 'Relic' || isOverbuild)) {
    cost -= 1;
  }

  if (cat === 'Landmark' || cat === 'Relic' || isOverbuild) {
    cost -= player.discounts.nextLandmarkOrRelicOrOverbuild;
  }
  if (cat === 'Landmark') {
    cost -= player.discounts.nextLandmark;
  }
  if (cat === 'Unit' || cat === 'Hero' || cat === 'Relic' || isOverbuild) {
    cost -= player.discounts.nextUnitOrRelic;
  }
  if ((cat === 'Unit' || cat === 'Hero') && card.domain === 'Wilds') {
    cost -= player.discounts.nextWildsUnit;
  }
  if (isWard) {
    cost -= player.discounts.nextWard;
  }

  // Enemy Cloister Seal Guardian tax on Moments/Tactics targeting their Landmarks
  if (
    !isWard &&
    options?.targetPlayer &&
    options.targetPlayer.seatIndex !== player.seatIndex &&
    (cat === 'Moment' || cat === 'Tactic') &&
    options.targetPlayer.battlefield.some((u) => u.card.id === 'cb-cloister-seal-guardian')
  ) {
    cost += 1;
  }

  // Base 0 cards remain 0; positive-cost cards floor at 1
  if (base === 0) return 0;
  return Math.max(1, cost);
}

export function hasGuardPermanent(player: PlayerState, forAirborne = false): boolean {
  const unitGuard = player.battlefield.some((u) => {
    const kws = getUnitKeywords(player, u);
    if (!kws.has('Guard')) return false;
    if (forAirborne && !player.airborneGuardBlockUntilNextDawn) {
      return kws.has('Airborne') || kws.has('Ranged');
    }
    return true;
  });
  if (unitGuard) return true;
  return player.plots.some((lm) => {
    if (!lm) return false;
    const kws = getLandmarkKeywords(lm);
    if (!kws.has('Guard')) return false;
    if (forAirborne && !player.airborneGuardBlockUntilNextDawn) {
      return kws.has('Airborne') || kws.has('Ranged');
    }
    return true;
  });
}

export function getTotalInkOnPlayer(player: PlayerState): number {
  let total = 0;
  for (const r of player.hearth.attachedRelics) total += r.inkCounters;
  for (const u of player.battlefield) {
    total += u.inkCounters;
    for (const r of u.attachedRelics) total += r.inkCounters;
  }
  for (const lm of player.plots) {
    if (!lm) continue;
    total += lm.inkCounters;
    for (const r of lm.attachedRelics) total += r.inkCounters;
  }
  return total;
}

export function spendInkFromPlayer(
  state: MatchState,
  player: PlayerState,
  amount: number,
  preferredUid?: string,
): boolean {
  if (getTotalInkOnPlayer(player) < amount) return false;
  let remaining = amount;

  const tryDrain = (holder: { inkCounters: number }) => {
    const take = Math.min(holder.inkCounters, remaining);
    holder.inkCounters -= take;
    remaining -= take;
  };

  // Prefer specified permanent first
  if (preferredUid) {
    const u = player.battlefield.find((x) => x.uid === preferredUid);
    if (u) tryDrain(u);
    const lm = player.plots.find((x) => x?.uid === preferredUid);
    if (lm && remaining > 0) tryDrain(lm);
    for (const r of player.hearth.attachedRelics) {
      if (r.uid === preferredUid && remaining > 0) tryDrain(r);
    }
  }

  for (const u of player.battlefield) {
    if (remaining <= 0) break;
    tryDrain(u);
    for (const r of u.attachedRelics) {
      if (remaining <= 0) break;
      tryDrain(r);
    }
  }
  for (const lm of player.plots) {
    if (!lm || remaining <= 0) continue;
    tryDrain(lm);
    for (const r of lm.attachedRelics) {
      if (remaining <= 0) break;
      tryDrain(r);
    }
  }
  for (const r of player.hearth.attachedRelics) {
    if (remaining <= 0) break;
    tryDrain(r);
  }

  player.inkSpentCountThisRound += 1;
  // Bram, Meridian Horologist trigger
  for (const u of player.battlefield) {
    if (u.card.id === 'bram-horologist' && player.bramTriggersThisRound < 2) {
      player.bramTriggersThisRound += 1;
      u.exhausted = false;
      u.tempPower += 1;
      addLog(state, 'action', `${u.card.name} readies and gains +1 Power until Dusk.`, player.seatIndex);
    }
  }
  return true;
}

function addInkToPermanent(
  state: MatchState,
  player: PlayerState,
  holder: { inkCounters: number; card: CardDefinition },
  amount: number,
  isLandmark = false,
): void {
  holder.inkCounters += amount;
  // Hall of Living Words Home Hearth trigger
  if (
    player.hearth.card.id === 'hearth-loom-hall-of-living-words' &&
    !player.hearth.triggeredThisRound
  ) {
    player.hearth.triggeredThisRound = true;
    addLog(state, 'action', `Hall of Living Words scries 1 (top card inspected).`, player.seatIndex);
    // For non-blocking flow, peek auto-keeps good cards (player scry prompt optional)
  }
  // Maeve, Bellward Prelate trigger
  if (isLandmark) {
    triggerMaeve(state, player);
  }
}

function triggerMaeve(state: MatchState, player: PlayerState): void {
  for (const u of player.battlefield) {
    if (u.card.id === 'cb-maeve-bell-ward-prelate' && player.maeveTriggersThisRound < 2) {
      player.maeveTriggersThisRound += 1;
      u.damage = Math.max(0, u.damage - 1);
      addLog(state, 'action', `Maeve Mends 1 and scries 1.`, player.seatIndex);
    }
  }
}

function triggerFenn(state: MatchState, player: PlayerState): void {
  if (player.fennTriggeredThisRound) return;
  for (const u of player.battlefield) {
    if (u.card.id === 'fenn-storm-alchemist') {
      player.fennTriggeredThisRound = true;
      u.plusOneCounters += 1;
      addLog(state, 'action', `${u.card.name} gains a +1/+1 counter.`, player.seatIndex);
      break;
    }
  }
}

function addProsperity(
  state: MatchState,
  player: PlayerState,
  amount: number,
  kind: 'passive' | 'active',
  reason: string,
): void {
  if (amount <= 0 || player.eliminated) return;
  player.prosperity += amount;
  if (kind === 'passive') player.passiveProsperityEarned += amount;
  else player.activeProsperityEarned += amount;
  addLog(
    state,
    'prosperity',
    `${player.name} gains +${amount} Prosperity (${player.prosperity}/20) — ${reason}.`,
    player.seatIndex,
  );
  if (kind === 'active' && player.prosperity >= 20 && state.phase !== 'DAWN') {
    finishGame(state, player.seatIndex, 'PROSPERITY');
  }
}

// ── Victory & Elimination Checks ──────────────────────────────────────────────

function finishGame(
  state: MatchState,
  winnerSeat: number,
  reason: 'PROSPERITY' | 'HEARTH_COLLAPSE',
): void {
  state.phase = 'GAME_OVER';
  state.winnerSeat = winnerSeat;
  state.victoryReason = reason;
  state.pendingPrompt = null;
  const winner = state.players[winnerSeat];
  addLog(
    state,
    'system',
    `VICTORY! ${winner.name} wins via ${reason === 'PROSPERITY' ? 'Frontier Prosperity (20+ ✦)' : 'Hearth Collapse'} in Round ${state.round}!`,
    winnerSeat,
  );
}

function checkLastStanding(state: MatchState): void {
  if (isGameOver(state)) return;
  const alive = state.players.filter((p) => !p.eliminated);
  if (alive.length === 1) {
    finishGame(state, alive[0].seatIndex, 'HEARTH_COLLAPSE');
  }
}

// ── Draw & Scry Helpers ───────────────────────────────────────────────────────

export function drawCards(state: MatchState, player: PlayerState, count: number): CardDefinition[] {
  const drawn: CardDefinition[] = [];
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) {
      damageHearth(state, player, 2, null, 'fatigue (empty deck)');
      if (state.phase === 'GAME_OVER' || player.eliminated) break;
      continue;
    }
    const card = player.deck.shift()!;
    player.hand.push(card);
    player.cardsDrawn += 1;
    drawn.push(card);
  }
  return drawn;
}

function autoScryOne(state: MatchState, player: PlayerState): void {
  if (player.deck.length <= 1) return;
  const top = player.deck[0];
  // Move high-cost cards to bottom early, keep curve cards on top
  if (getEmberCost(top) > player.maxEmber + 2) {
    player.deck.push(player.deck.shift()!);
    addLog(state, 'action', `${player.name} scries 1 (sent ${top.name} to bottom).`, player.seatIndex);
  } else {
    addLog(state, 'action', `${player.name} scries 1 (kept top card).`, player.seatIndex);
  }
}

// ── Damage, Mend & Repair Primitives ──────────────────────────────────────────

export function mendUnit(player: PlayerState, unit: UnitInstance, amount: number): number {
  const before = unit.damage;
  unit.damage = Math.max(0, unit.damage - amount);
  void player;
  return before - unit.damage;
}

export function repairLandmark(
  state: MatchState,
  player: PlayerState,
  landmark: LandmarkInstance,
  amount: number,
): number {
  const before = landmark.damage;
  landmark.damage = Math.max(0, landmark.damage - amount);
  const healed = before - landmark.damage;
  if (healed > 0) triggerMaeve(state, player);
  return healed;
}

export function repairHearth(player: PlayerState, amount: number): number {
  const before = player.hearth.stability;
  player.hearth.stability = Math.min(player.hearth.maxStability, player.hearth.stability + amount);
  return player.hearth.stability - before;
}

function discardRelic(player: PlayerState, relic: RelicInstance): void {
  if (!relic.card.isToken) {
    player.discard.push(relic.card);
  }
}

function defeatUnit(
  state: MatchState,
  owner: PlayerState,
  unit: UnitInstance,
  attackerSeat: number | null,
  fromCombat = false,
  attackerUnit?: UnitInstance,
): void {
  const idx = owner.battlefield.findIndex((u) => u.uid === unit.uid);
  if (idx < 0) return;
  owner.battlefield.splice(idx, 1);

  for (const r of unit.attachedRelics) {
    discardRelic(owner, r);
  }

  addLog(state, 'combat', `${unit.card.name} (${owner.name}) is defeated!`, owner.seatIndex);

  if (unit.isProtagonist) {
    owner.protagonist.zone = 'haven';
    owner.protagonist.exhausted = true;
    owner.protagonist.battlefieldUid = null;
    owner.protagonist.redeployTax += 2;
    owner.protagonist.lockedUntilRound = state.round + 2;
    addLog(
      state,
      'combat',
      `${owner.protagonist.card.name} retreats to Haven (locked until Round ${owner.protagonist.lockedUntilRound}, +${owner.protagonist.redeployTax} Ember tax).`,
      owner.seatIndex,
    );
  } else if (!unit.card.isToken) {
    owner.discard.push(unit.card);
  }

  // On-defeat triggers
  if (unit.card.id === 'hearth-moth-guides' && owner.battlefield.length > 0) {
    owner.battlefield[0].plusOneCounters += 1;
    addLog(state, 'action', `Hearth-Moth Guides leaves a +1/+1 Ember counter on ${owner.battlefield[0].card.name}.`, owner.seatIndex);
  }
  if (unit.card.id === 'cb-salt-flat-pack-runner') {
    const hurtLm = owner.plots.find((p) => p && p.damage > 0);
    if (hurtLm) {
      repairLandmark(state, owner, hurtLm, 1);
      addLog(state, 'action', `Saltflat Pack Runner repairs 1 on ${hurtLm.card.name}.`, owner.seatIndex);
    }
  }
  if (unit.card.id === 'cb-bog-wisp-decoy' && fromCombat && attackerUnit) {
    attackerUnit.exhausted = true;
    attackerUnit.frozenRounds = Math.max(attackerUnit.frozenRounds, 1);
    addLog(state, 'combat', `Fenlight Mistlure freezes ${attackerUnit.card.name}!`, owner.seatIndex);
  }

  // Guest Ledger trigger
  const ledgerHolders = [
    ...owner.hearth.attachedRelics,
    ...owner.plots.flatMap((p) => p?.attachedRelics ?? []),
    ...owner.battlefield.flatMap((u) => u.attachedRelics),
  ].filter((r) => r.card.id === 'hearth-keep-guest-ledger');
  for (const ledger of ledgerHolders) {
    addInkToPermanent(state, owner, ledger, 1);
  }

  // Awakening of the Rim Pack bonus Prosperity
  if (attackerSeat !== null && attackerSeat !== owner.seatIndex) {
    const atkPlayer = state.players[attackerSeat];
    const used = state.awakeningBonusUsedBySeat[attackerSeat] ?? -1;
    if (used >= 0 && used < 3) {
      state.awakeningBonusUsedBySeat[attackerSeat] = used + 1;
      addProsperity(state, atkPlayer, 1, 'active', 'Awakening of the Rim Pack');
    }
  }
}

export function damageUnit(
  state: MatchState,
  owner: PlayerState,
  unit: UnitInstance,
  rawAmount: number,
  sourceSeat: number | null,
  fromCombat = false,
  attackerUnit?: UnitInstance,
): number {
  let amount = rawAmount;
  if (amount <= 0) return 0;

  if (unit.attachedRelics.some((r) => r.card.id === 'cb-jarred-mistlure-bait')) {
    amount += 1;
  }

  // Elowen damage prevention (auto-spend 1 Ink if she or landmark hit)
  const elowen = owner.battlefield.find(
    (u) => u.card.id === 'elowen-ward-binder' && u.inkCounters >= 1,
  );
  if (elowen && unit.uid === elowen.uid && amount >= 2) {
    elowen.inkCounters -= 1;
    amount = Math.max(0, amount - 2);
    addLog(state, 'action', `Elowen spends [Ink 1] to prevent 2 damage!`, owner.seatIndex);
  }

  if (amount <= 0) return 0;
  unit.damage += amount;
  const maxResolve = getEffectiveUnitResolve(owner, unit);
  if (unit.damage >= maxResolve) {
    defeatUnit(state, owner, unit, sourceSeat, fromCombat, attackerUnit);
  }
  return amount;
}

export function destroyLandmark(
  state: MatchState,
  owner: PlayerState,
  plotIndex: number,
  sourceSeat: number | null,
  isOverbuild = false,
): void {
  const lm = owner.plots[plotIndex];
  if (!lm) return;
  owner.plots[plotIndex] = null;
  for (const r of lm.attachedRelics) {
    if (isOverbuild && r.card.id === 'cb-surveyors-brass-plumb') {
      drawCards(state, owner, 1);
      addLog(state, 'overbuild', `Surveyor's Brass Plumb draws 1 card!`, owner.seatIndex);
    }
    discardRelic(owner, r);
  }
  owner.discard.push(lm.card);

  if (lm.card.id === 'fdn-timber-palisade-stake') {
    repairHearth(owner, 2);
    addLog(state, 'action', `Timber Palisade repairs 2 on ${owner.hearth.card.name}.`, owner.seatIndex);
  }

  if (!isOverbuild) {
    state.anyLandmarkDestroyedThisRound = true;
    addLog(state, 'combat', `${lm.card.name} (${owner.name}) is razed!`, owner.seatIndex);

    if (sourceSeat !== null && sourceSeat !== owner.seatIndex) {
      const attacker = state.players[sourceSeat];
      // Tier-2+ Landmarks grant +1 Prosperity Siege Spoils (Tier-1 Foundations award 0)
      if (!lm.card.isFoundation) {
        addProsperity(state, attacker, 1, 'active', `Razed ${lm.card.name} (Siege Spoils)`);
      }

      // Hollow of the Elder Cedar passive
      if (owner.hearth.card.id === 'hearth-hollow-of-the-elder-cedar' && !owner.eliminated) {
        owner.discounts.nextWildsUnitNextRound = Math.max(owner.discounts.nextWildsUnitNextRound, 1);
        addProsperity(state, owner, 1, 'active', 'Hollow of the Elder Cedar');
      }

      // Threshold Wreckers trigger
      for (const u of attacker.battlefield) {
        if (u.card.id === 'cb-rift-salvage-wreckers') {
          drawCards(state, attacker, 1);
          addLog(state, 'action', `Threshold Wreckers draws 1 card!`, attacker.seatIndex);
        }
      }

      // Awakening bonus
      const used = state.awakeningBonusUsedBySeat[sourceSeat] ?? -1;
      if (used >= 0 && used < 3) {
        state.awakeningBonusUsedBySeat[sourceSeat] = used + 1;
        addProsperity(state, attacker, 1, 'active', 'Awakening of the Rim Pack');
      }
    }
  }
}

export function damageLandmark(
  state: MatchState,
  owner: PlayerState,
  landmark: LandmarkInstance,
  rawAmount: number,
  sourceSeat: number | null,
  fromCombat = false,
  fromSpell = false,
): number {
  let amount = rawAmount;
  if (amount <= 0) return 0;

  // Calder prevents self-inflicted damage
  if (sourceSeat === owner.seatIndex && owner.battlefield.some((u) => u.card.id === 'calder-unbroken-ember')) {
    return 0;
  }

  if (fromSpell && landmark.indestructibleFromSpellsUntilDusk) {
    addLog(state, 'action', `${landmark.card.name} is shielded from Moment/Event destruction.`, owner.seatIndex);
    return 0;
  }

  if (landmark.attachedRelics.some((r) => r.card.id === 'cb-jarred-mistlure-bait')) {
    amount += 1;
  }

  if (fromCombat) {
    if (owner.battlefield.some((u) => u.isProtagonist && u.card.id === 'tomas-hearth-keep')) {
      amount -= 1;
    }
    if (
      landmark.card.id === 'cb-terraced-study-colonnade' &&
      owner.battlefield.some((u) => getUnitKeywords(owner, u).has('Guard'))
    ) {
      amount -= 1;
    }
  }

  // Elowen Ward-Stitch Binder prevention
  const elowen = owner.battlefield.find(
    (u) => u.card.id === 'elowen-ward-binder' && u.inkCounters >= 1,
  );
  if (elowen && amount >= 2 && sourceSeat !== owner.seatIndex) {
    elowen.inkCounters -= 1;
    amount -= 2;
    addLog(state, 'action', `Elowen spends [Ink 1] to prevent 2 damage to ${landmark.card.name}!`, owner.seatIndex);
  }

  amount = Math.max(0, amount);
  if (amount === 0) return 0;

  landmark.damage += amount;
  if (sourceSeat === owner.seatIndex) {
    owner.selfLandmarkDamagedThisRound = true;
  } else if (sourceSeat !== null) {
    state.enemyLandmarkDamagedBySeatThisRound[sourceSeat] = true;
    const list = state.rivalSettlementsDamagedBySeatThisRound[sourceSeat] ?? [];
    if (!list.includes(owner.seatIndex)) {
      list.push(owner.seatIndex);
      state.rivalSettlementsDamagedBySeatThisRound[sourceSeat] = list;
    }
  }

  const maxDur = getEffectiveLandmarkDurability(owner, landmark);
  if (landmark.damage >= maxDur) {
    if (fromSpell && landmark.indestructibleFromSpellsUntilDusk) {
      landmark.damage = maxDur - 1;
    } else {
      destroyLandmark(state, owner, landmark.plotIndex, sourceSeat, false);
    }
  } else {
    triggerFenn(state, owner);
  }
  return amount;
}

export function damageHearth(
  state: MatchState,
  owner: PlayerState,
  rawAmount: number,
  sourceSeat: number | null,
  reason = '',
): number {
  let amount = rawAmount;
  if (amount <= 0 || owner.eliminated) return 0;

  // Calder prevents self-inflicted damage
  if (sourceSeat === owner.seatIndex && owner.battlefield.some((u) => u.card.id === 'calder-unbroken-ember')) {
    return 0;
  }

  // Grand Citadel undamaged reduction
  const hasCitadel = owner.plots.some(
    (p) => p && p.card.id === 'cb-grand-citadel-of-the-bell' && p.damage === 0,
  );
  if (hasCitadel) amount = Math.max(0, amount - 1);
  if (amount <= 0) return 0;

  owner.hearth.stability = Math.max(0, owner.hearth.stability - amount);
  addLog(
    state,
    'combat',
    `${owner.name}'s Hearth takes ${amount} damage (${owner.hearth.stability}/${owner.hearth.maxStability})${reason ? ` — ${reason}` : ''}.`,
    owner.seatIndex,
  );

  if (sourceSeat !== null && sourceSeat !== owner.seatIndex) {
    const list = state.rivalSettlementsDamagedBySeatThisRound[sourceSeat] ?? [];
    if (!list.includes(owner.seatIndex)) {
      list.push(owner.seatIndex);
      state.rivalSettlementsDamagedBySeatThisRound[sourceSeat] = list;
    }
  }

  if (owner.hearth.stability <= 0) {
    owner.eliminated = true;
    addLog(state, 'system', `${owner.name}'s Hearth is extinguished!`, owner.seatIndex);
    if (sourceSeat !== null && sourceSeat !== owner.seatIndex) {
      const attacker = state.players[sourceSeat];
      if (!attacker.eliminated) {
        attacker.currentEmber = Math.min(attacker.maxEmber, attacker.currentEmber + 2);
        addLog(state, 'combat', `${attacker.name} refreshes 2 Ember Cores from the knockout!`, attacker.seatIndex);
        addProsperity(state, attacker, 4, 'active', `Extinguished ${owner.name}'s Hearth`);
      }
    }
    checkLastStanding(state);
  }
  return amount;
}

// ── Unit & Landmark Creation ──────────────────────────────────────────────────

function spawnUnit(
  state: MatchState,
  player: PlayerState,
  card: CardDefinition,
  options?: { isProtagonist?: boolean; grantSwift?: boolean; startingInk?: number },
): UnitInstance {
  const kws: CardKeyword[] = [];
  const baseSwift = hasCardKeyword(card, 'Swift') || Boolean(options?.grantSwift);
  const unit: UnitInstance = {
    uid: nextUid(state, 'u'),
    card,
    ownerSeat: player.seatIndex,
    isProtagonist: Boolean(options?.isProtagonist),
    exhausted: !baseSwift,
    frozenRounds: 0,
    frozenCanThawEmber: false,
    damage: 0,
    plusOneCounters: 0,
    powerCounters: 0,
    resolveCounters: 0,
    rootCounter: false,
    inkCounters: options?.startingInk ?? 0,
    tempPower: 0,
    tempKeywords: kws,
    guardDisabledUntilDusk: false,
    cannotAttackHearthThisRound: false,
    attachedRelics: [],
    enteredRound: state.round,
  };
  player.battlefield.push(unit);
  return unit;
}

function spawnLandmark(
  state: MatchState,
  player: PlayerState,
  card: CardDefinition,
  plotIndex: number,
): LandmarkInstance {
  const lm: LandmarkInstance = {
    uid: nextUid(state, 'lm'),
    card,
    ownerSeat: player.seatIndex,
    plotIndex,
    exhausted: false, // Landmarks enter play Ready!
    frozenRounds: 0,
    damage: 0,
    inkCounters: 0,
    guardDisabledUntilDusk: false,
    indestructibleFromSpellsUntilDusk: false,
    attachedRelics: [],
  };
  player.plots[plotIndex] = lm;
  return lm;
}

// ── Ward Trigger Engine ───────────────────────────────────────────────────────

function fireWardSideEffects(state: MatchState, defender: PlayerState): void {
  // Shrouded Lantern Sanctum (once/round): Repair 1 Hearth & draw 1
  if (
    defender.hearth.card.id === 'hearth-shrouded-lantern-sanctum' &&
    !defender.hearth.triggeredThisRound
  ) {
    defender.hearth.triggeredThisRound = true;
    repairHearth(defender, 1);
    drawCards(state, defender, 1);
    addLog(state, 'ward', `Shrouded Lantern Sanctum Repairs 1 and draws 1.`, defender.seatIndex);
  }
  // Lanternjaw Mistlure
  for (const u of defender.battlefield) {
    if (u.card.id === 'lanternjaw-mistlure') {
      u.exhausted = false;
      u.tempPower += 2;
      addLog(state, 'ward', `Lanternjaw Mistlure readies and gains +2 Power!`, defender.seatIndex);
    }
  }
  // Blackglass Smuggling Den
  const denCount = defender.plots.filter((p) => p?.card.id === 'cb-black-glass-smuggling-den').length;
  if (denCount > 0) {
    const rival = state.players.find((p) => !p.eliminated && p.seatIndex !== defender.seatIndex);
    if (rival) {
      for (let i = 0; i < denCount; i++) {
        const lm = rival.plots.find((p) => p !== null);
        if (lm) damageLandmark(state, rival, lm, 2, defender.seatIndex);
        else damageHearth(state, rival, 2, defender.seatIndex, 'Blackglass Smuggling Den');
      }
    }
  }
}

function consumeWard(state: MatchState, defender: PlayerState): CardDefinition | null {
  if (!defender.wardSlot) return null;
  const wardCard = defender.wardSlot.card;
  defender.wardSlot = null;
  defender.discard.push(wardCard);
  addLog(state, 'ward', `${defender.name}'s [Ward] flips face-up: ${wardCard.name}!`, defender.seatIndex);
  fireWardSideEffects(state, defender);
  return wardCard;
}

function checkOverbuildWards(
  state: MatchState,
  builder: PlayerState,
  newLandmark: LandmarkInstance,
): void {
  for (const opp of state.players) {
    if (opp.eliminated || opp.seatIndex === builder.seatIndex || !opp.wardSlot) continue;
    if (opp.wardSlot.card.id === 'salt-the-ember-core') {
      consumeWard(state, opp);
      newLandmark.exhausted = true;
      damageLandmark(state, builder, newLandmark, 3, opp.seatIndex, false, true);
    } else if (opp.wardSlot.card.id === 'cb-false-beacon-flare') {
      consumeWard(state, opp);
      damageHearth(state, builder, 2, opp.seatIndex, 'False Beacon Flare [Ward]');
      autoScryOne(state, opp);
    }
  }
}

function checkLandmarkOrRelicPlayWards(state: MatchState, actor: PlayerState): void {
  for (const opp of state.players) {
    if (opp.eliminated || opp.seatIndex === actor.seatIndex || !opp.wardSlot) continue;
    if (opp.wardSlot.card.id === 'cb-false-beacon-flare') {
      consumeWard(state, opp);
      damageHearth(state, actor, 2, opp.seatIndex, 'False Beacon Flare [Ward]');
      autoScryOne(state, opp);
    }
  }
}

function checkSpellWards(
  state: MatchState,
  caster: PlayerState,
  targetPlayer: PlayerState | null,
): number {
  let prevent = 0;
  if (
    targetPlayer &&
    targetPlayer.seatIndex !== caster.seatIndex &&
    targetPlayer.wardSlot?.card.id === 'cb-margin-note-unwriting'
  ) {
    consumeWard(state, targetPlayer);
    prevent = 3;
    if (spendInkFromPlayer(state, targetPlayer, 1)) {
      drawCards(state, targetPlayer, 1);
      addLog(state, 'ward', `Margin Unwriting spends [Ink 1] to draw 1 card.`, targetPlayer.seatIndex);
    }
  }
  return prevent;
}

// ── Legal Attack & Intercept Target Queries ───────────────────────────────────

export function getLegalAttackTargets(
  state: MatchState,
  attackerSeat: number,
  attackerUid: string,
): TargetRef[] {
  const atkPlayer = state.players[attackerSeat];
  if (!atkPlayer || atkPlayer.eliminated) return [];
  const attacker = atkPlayer.battlefield.find((u) => u.uid === attackerUid);
  if (!attacker || attacker.exhausted) return [];

  const atkKws = getUnitKeywords(atkPlayer, attacker);
  const ignoresGuard =
    (attacker.card.id === 'cb-cinder-veil-wraith' && atkPlayer.wardSlot !== null) ||
    (atkPlayer.plots.some((p) => p?.card.id === 'cb-smugglers-hidden-flue') &&
      (attacker.card.power ?? 0) <= 2);
  const isAirborne = atkKws.has('Airborne');

  const targets: TargetRef[] = [];

  for (const opp of state.players) {
    if (opp.eliminated || opp.seatIndex === attackerSeat) continue;

    const mustHitGuard = !ignoresGuard && hasGuardPermanent(opp, isAirborne);
    if (mustHitGuard) {
      for (const u of opp.battlefield) {
        const ukws = getUnitKeywords(opp, u);
        if (
          ukws.has('Guard') &&
          (!isAirborne || opp.airborneGuardBlockUntilNextDawn || ukws.has('Airborne') || ukws.has('Ranged'))
        ) {
          targets.push({ kind: 'unit', seat: opp.seatIndex, uid: u.uid });
        }
      }
      for (const lm of opp.plots) {
        if (!lm) continue;
        const lkws = getLandmarkKeywords(lm);
        if (
          lkws.has('Guard') &&
          (!isAirborne || opp.airborneGuardBlockUntilNextDawn || lkws.has('Airborne') || lkws.has('Ranged'))
        ) {
          targets.push({ kind: 'landmark', seat: opp.seatIndex, uid: lm.uid });
        }
      }
    } else {
      for (const u of opp.battlefield) {
        targets.push({ kind: 'unit', seat: opp.seatIndex, uid: u.uid });
      }
      for (const lm of opp.plots) {
        if (lm) targets.push({ kind: 'landmark', seat: opp.seatIndex, uid: lm.uid });
      }
      if (!attacker.cannotAttackHearthThisRound) {
        targets.push({ kind: 'hearth', seat: opp.seatIndex });
      }
    }
  }

  return targets;
}

export function getLegalInterceptors(
  state: MatchState,
  attackerSeat: number,
  attacker: UnitInstance,
  defender: PlayerState,
  targetKind: 'unit' | 'landmark' | 'hearth',
  targetUid?: string,
): UnitInstance[] {
  // Already hitting a Guard permanent? No intercept allowed
  if (targetKind === 'unit' && targetUid) {
    const tgt = defender.battlefield.find((u) => u.uid === targetUid);
    if (tgt && getUnitKeywords(defender, tgt).has('Guard')) return [];
  }
  if (targetKind === 'landmark' && targetUid) {
    const lm = defender.plots.find((p) => p?.uid === targetUid);
    if (lm && getLandmarkKeywords(lm).has('Guard')) return [];
  }

  const atkPlayer = state.players[attackerSeat];
  const atkKws = getUnitKeywords(atkPlayer, attacker);
  const atkPower = getEffectiveUnitPower(state, atkPlayer, attacker);

  return defender.battlefield.filter((u) => {
    if (u.exhausted) return false;
    if (targetKind === 'unit' && u.uid === targetUid) return false;
    const ukws = getUnitKeywords(defender, u);
    const upow = getEffectiveUnitPower(state, defender, u, true);

    if (atkKws.has('Airborne') && !ukws.has('Airborne') && !ukws.has('Ranged')) {
      return false;
    }
    if (attacker.card.id === 'rook-sunken-pass' && targetKind === 'landmark' && upow < atkPower) {
      return false;
    }
    if (attacker.card.id === 'chimney-ashsprites' && !ukws.has('Guard') && upow >= 3) {
      return false;
    }
    if (attacker.card.id === 'the-pale-cartographer' && !ukws.has('Guard')) {
      return false;
    }
    return true;
  });
}

// ── Match Initialization & Turn-0 Setup ───────────────────────────────────────

const MIST_TIDE_DECK: MistTideWeather[] = [
  { id: 'clear-rim', name: 'Clear Rim-Sky', summary: 'Normal frontier conditions.' },
  { id: 'ember-gale', name: 'Ember Gale', summary: 'All Airborne Units get +1 Power until next Mist Tide.' },
  { id: 'fog-bank', name: 'Deep Fog Bank', summary: 'Players start Dusk with +1 Repair on their Hearth if they hold a Ward.' },
  { id: 'kiln-surge', name: 'Kiln Surge', summary: 'All players gain +1 damage on attacks targeting Landmarks.' },
];

function emptyDiscounts() {
  return {
    nextLandmarkOrRelicOrOverbuild: 0,
    nextOverbuildExtra: 0,
    nextUnitOrRelic: 0,
    nextLandmark: 0,
    nextWard: 0,
    nextWildsUnit: 0,
    nextWildsUnitNextRound: 0,
    firstRelicOrOverbuildUsed: false,
  };
}

export function createMatch(
  seats: SeatSetupConfig[],
  options: MatchOptions = {},
): MatchState {
  if (seats.length < 2 || seats.length > 4) {
    throw new Error('Ink & Ember supports 2 to 4 players.');
  }

  const state: MatchState = {
    phase: 'MULLIGAN',
    round: 1,
    uidCounter: 0,
    logCounter: 0,
    players: [],
    activeSeat: 0,
    bellHolderSeat: 0,
    bellClaimedThisRound: false,
    anyLandmarkDestroyedThisRound: false,
    enemyLandmarkDamagedBySeatThisRound: {},
    rivalSettlementsDamagedBySeatThisRound: {},
    awakeningBonusUsedBySeat: {},
    mistTideVariant: Boolean(options.mistTideVariant),
    mistTideWeather: options.mistTideVariant ? MIST_TIDE_DECK[0] : null,
    pendingPrompt: null,
    winnerSeat: null,
    victoryReason: null,
    rngState: (options.seed ?? 1337) >>> 0,
    log: [],
  };

  const seatCount = seats.length;
  const seat2Mode = options.seat2BonusMode2p ?? 'hand6';

  seats.forEach((cfg, idx) => {
    const deckSpec = getStarterDeckById(cfg.deckId);
    const protCard = getAnyCardById(cfg.customProtagonistId ?? deckSpec.protagonistId);
    const hearthCard = getAnyCardById(cfg.customHearthId ?? deckSpec.hearthId);
    const fdnIds = cfg.customFoundationIds ?? deckSpec.foundationIds;
    const fdn0 = getAnyCardById(fdnIds[0]);
    const fdn1 = getAnyCardById(fdnIds[1]);

    // Seat Catch-Up Table (docs/core_mechanics_spec.md §4.4)
    let openingHand = 5;
    let stabilityBonus = 0;
    if (seatCount === 2) {
      if (idx === 1) {
        if (seat2Mode === 'stability2') stabilityBonus = 2;
        else openingHand = 6;
      }
    } else {
      if (idx === 1) {
        openingHand = 5;
        stabilityBonus = 2;
      } else if (idx >= 2) {
        openingHand = 6;
        stabilityBonus = 2;
      }
    }

    const baseStability = hearthCard.stability ?? 23;
    const player: PlayerState = {
      seatIndex: idx,
      name: cfg.name ?? `Seat ${idx + 1} · ${protCard.name.split(',')[0]}`,
      deckId: deckSpec.id,
      deckLabel: deckSpec.shortLabel,
      controller: cfg.controller,
      eliminated: false,
      prosperity: 0,
      passiveProsperityEarned: 0,
      activeProsperityEarned: 0,
      overbuildsPerformed: 0,
      cardsDrawn: 0,
      maxEmber: 0,
      currentEmber: 0,
      hearth: {
        card: hearthCard,
        stability: baseStability + stabilityBonus,
        maxStability: baseStability + stabilityBonus,
        attachedRelics: [],
        triggeredThisRound: false,
      },
      protagonist: {
        card: protCard,
        zone: 'haven',
        exhausted: false,
        redeployTax: 0,
        lockedUntilRound: 0,
        battlefieldUid: null,
      },
      plots: [null, null, null, null],
      battlefield: [],
      wardSlot: null,
      hand: [],
      deck: shuffleInPlace(state, expandDeckList(deckSpec.entries)),
      discard: [],
      passedThisRound: false,
      mulliganDone: false,
      queuedDawnDraws: 0,
      discounts: emptyDiscounts(),
      selfLandmarkDamagedThisRound: false,
      overbuiltThisRound: false,
      inkSpentCountThisRound: 0,
      maeveTriggersThisRound: 0,
      fennTriggeredThisRound: false,
      bramTriggersThisRound: 0,
      airborneGuardBlockUntilNextDawn: false,
      breakFogLineActiveThisRound: false,
      galeCanvasTriggeredThisRound: false,
      rimeThreadTriggeredUids: [],
    };

    // Place Turn-0 Tier-1 Foundations active in Plots 1 & 2
    spawnLandmark(state, player, fdn0, 0);
    spawnLandmark(state, player, fdn1, 1);

    // Draw opening hand
    drawCards(state, player, openingHand);
    state.players.push(player);
  });

  addLog(
    state,
    'system',
    `New ${seatCount}-player match started! Seat 1 holds the Bell-Court Initiative. Submit opening mulligans.`,
  );
  return state;
}

// ── Phase Transitions: Dawn & Dusk ────────────────────────────────────────────

export function runDawnPhase(state: MatchState): void {
  if (isGameOver(state)) return;
  state.phase = 'DAWN';
  state.bellClaimedThisRound = false;
  state.anyLandmarkDestroyedThisRound = false;
  state.enemyLandmarkDamagedBySeatThisRound = {};
  state.rivalSettlementsDamagedBySeatThisRound = {};
  state.awakeningBonusUsedBySeat = {};

  addLog(state, 'dawn', `── Round ${state.round} · Dawn Phase ──`);

  const order = getClockwiseSeats(state, state.bellHolderSeat);

  // 1. Kindle, 2. Ready, 3. Draw (simultaneous rules order)
  for (const seat of order) {
    const p = state.players[seat];
    if (p.eliminated) continue;

    // 1. Kindle
    p.maxEmber = Math.min(10, p.maxEmber + 1);
    p.currentEmber = p.maxEmber;
    p.passedThisRound = false;
    p.selfLandmarkDamagedThisRound = false;
    p.overbuiltThisRound = false;
    p.inkSpentCountThisRound = 0;
    p.maeveTriggersThisRound = 0;
    p.fennTriggeredThisRound = false;
    p.bramTriggersThisRound = 0;
    p.airborneGuardBlockUntilNextDawn = false;
    p.breakFogLineActiveThisRound = false;
    p.galeCanvasTriggeredThisRound = false;
    p.rimeThreadTriggeredUids = [];
    p.hearth.triggeredThisRound = false;

    const carryWildsDiscount = p.discounts.nextWildsUnitNextRound;
    p.discounts = emptyDiscounts();
    p.discounts.nextWildsUnit = carryWildsDiscount;

    // 2. Ready
    p.protagonist.exhausted = false;
    for (const r of p.hearth.attachedRelics) r.exhausted = false;

    for (const u of p.battlefield) {
      u.cannotAttackHearthThisRound = false;
      if (u.frozenRounds > 0) {
        if (u.frozenCanThawEmber && p.controller === 'ai' && p.currentEmber >= 2) {
          p.currentEmber -= 2;
          u.frozenRounds = 0;
          u.frozenCanThawEmber = false;
          u.exhausted = false;
        } else {
          u.frozenRounds -= 1;
          if (u.frozenRounds === 0) u.frozenCanThawEmber = false;
          continue;
        }
      } else {
        u.exhausted = false;
      }
      for (const r of u.attachedRelics) r.exhausted = false;
    }

    for (const lm of p.plots) {
      if (!lm) continue;
      if (lm.frozenRounds > 0) {
        lm.frozenRounds -= 1;
      } else {
        lm.exhausted = false;
      }
      for (const r of lm.attachedRelics) r.exhausted = false;
    }

    // 3. Draw 1 (+ queued Dawn draws from First Ember of the Hearth)
    const toDraw = 1 + p.queuedDawnDraws;
    p.queuedDawnDraws = 0;
    drawCards(state, p, toDraw);
  }

  if (isGameOver(state)) return;

  // 4. Harvest Prosperity Pips & Resolve "At Dawn" Triggers (clockwise from Bell-Holder)
  for (const seat of order) {
    const p = state.players[seat];
    if (p.eliminated) continue;

    let dawnProsperity = 0;
    for (const lm of p.plots) {
      if (!lm) continue;
      const pips = getLandmarkProsperity(lm);
      dawnProsperity += pips;

      // Relic Dawn Ink triggers
      for (const r of lm.attachedRelics) {
        if (r.card.id === 'oath-ground-indigo' || r.card.id === 'guildhall-sun-orrery') {
          addInkToPermanent(state, p, lm, 1, true);
        }
      }

      // Landmark Dawn triggers
      if (lm.card.id === 'kilnspire-smelter-terrace') {
        damageHearth(state, p, 1, p.seatIndex, 'Kilnspire Smelter-Terrace');
      } else if (lm.card.id === 'cb-sunlit-garrison-plaza' && lm.damage === 0 && p.battlefield.length > 0) {
        p.battlefield[0].resolveCounters += 1;
      } else if (lm.card.id === 'cb-hall-of-unbroken-charters' && getLandmarkCount(p) === 4) {
        dawnProsperity += 1;
      } else if (lm.card.id === 'cb-sunken-threshold-stones' && p.wardSlot !== null) {
        dawnProsperity += 1;
      }
    }

    for (const u of p.battlefield) {
      dawnProsperity += u.card.prosperity ?? 0;

      for (const r of u.attachedRelics) {
        if (r.card.id === 'oath-ground-indigo') {
          addInkToPermanent(state, p, u, 1, false);
        }
      }

      if (u.card.id === 'cb-ridge-stag-grazer' && getLandmarkCount(p) >= 3) {
        mendUnit(p, u, 1);
      } else if (u.card.id === 'gideon-sun-orchard') {
        const undamagedWilds = p.plots.filter(
          (lm) => lm && lm.damage === 0 && lm.card.domain === 'Wilds',
        ).length;
        if (undamagedWilds > 0) repairHearth(p, undamagedWilds);
        if (getLandmarkCount(p) === 4) drawCards(state, p, 1);
      } else if (u.isProtagonist && u.card.id === 'tomas-hearth-keep') {
        for (const other of p.battlefield) {
          if (other.uid !== u.uid) mendUnit(p, other, 1);
        }
      } else if (u.isProtagonist && u.card.id === 'orrin-ash-boughs' && getUndamagedLandmarkCount(p) >= 3) {
        dawnProsperity += 1;
        const hurt = p.battlefield.find((x) => x.damage > 0);
        if (hurt) mendUnit(p, hurt, 2);
      }
    }

    // The Hearth-Keep passive
    if (p.hearth.card.id === 'hearth-the-hearth-keep' && hasControlOfUndamagedLandmark(p)) {
      const hurtUnit = p.battlefield.find((u) => u.damage > 0);
      if (hurtUnit) {
        mendUnit(p, hurtUnit, 1);
      } else {
        const hurtLm = p.plots.find((lm) => lm && lm.damage > 0);
        if (hurtLm) repairLandmark(state, p, hurtLm, 1);
      }
    }

    if (dawnProsperity > 0) {
      addProsperity(state, p, dawnProsperity, 'passive', 'Dawn Harvest');
    }
  }

  // Check Prosperity victory simultaneously after Dawn Harvest (tiebreak: Bell-Holder, then clockwise)
  const winners = order
    .map((s) => state.players[s])
    .filter((p) => !p.eliminated && p.prosperity >= 20);
  if (winners.length > 0) {
    winners.sort((a, b) => b.prosperity - a.prosperity);
    const bestScore = winners[0].prosperity;
    const tied = winners.filter((w) => w.prosperity === bestScore);
    finishGame(state, tied[0].seatIndex, 'PROSPERITY');
    return;
  }

  if (isGameOver(state)) return;
  state.phase = 'ACTION';
  state.activeSeat = state.bellHolderSeat;
  if (state.players[state.activeSeat].eliminated) {
    advanceActiveSeat(state);
  }
}

export function runDuskPhase(state: MatchState): void {
  if (isGameOver(state)) return;
  state.phase = 'DUSK';
  addLog(state, 'dusk', `── Round ${state.round} · Dusk Phase ──`);

  for (const p of state.players) {
    if (p.eliminated) continue;

    // Break the Fog Line end-of-round draw
    if (p.breakFogLineActiveThisRound) {
      const hitCount = Math.min(2, (state.rivalSettlementsDamagedBySeatThisRound[p.seatIndex] ?? []).length);
      if (hitCount > 0) {
        drawCards(state, p, hitCount);
        addLog(state, 'dusk', `Break the Fog Line draws ${hitCount} card(s).`, p.seatIndex);
      }
    }

    // Mist Tide Fog Bank bonus
    if (state.mistTideWeather?.id === 'fog-bank' && p.wardSlot !== null) {
      repairHearth(p, 1);
    }

    // Inkwrought upkeep checks
    const toSacrifice: UnitInstance[] = [];
    for (const u of p.battlefield) {
      if (u.card.id === 'unbound-inkwrought' || u.card.id === 'token-inkwrought-stag') {
        if (!spendInkFromPlayer(state, p, 1, u.uid)) {
          toSacrifice.push(u);
        } else {
          addLog(state, 'dusk', `${u.card.name} consumes [Ink 1] to stay manifested.`, p.seatIndex);
        }
      }
    }
    for (const u of toSacrifice) {
      addLog(state, 'dusk', `${u.card.name} dissipates (no Ink counter available).`, p.seatIndex);
      defeatUnit(state, p, u, null);
    }

    // Clear "until Dusk" modifiers
    for (const u of p.battlefield) {
      u.tempPower = 0;
      u.tempKeywords = [];
      u.guardDisabledUntilDusk = false;
    }
    for (const lm of p.plots) {
      if (!lm) continue;
      lm.guardDisabledUntilDusk = false;
      lm.indestructibleFromSpellsUntilDusk = false;
    }
  }

  // Optional Mist Tide weather shift every 2 rounds
  if (state.mistTideVariant && state.round % 2 === 0) {
    const idx = Math.floor(nextRandom(state) * MIST_TIDE_DECK.length);
    state.mistTideWeather = MIST_TIDE_DECK[idx];
    addLog(
      state,
      'dusk',
      `Mist Tide shifts to ${state.mistTideWeather.name}: ${state.mistTideWeather.summary}`,
    );
  }

  state.round += 1;
  runDawnPhase(state);
}

function getClockwiseSeats(state: MatchState, startSeat: number): number[] {
  const n = state.players.length;
  const order: number[] = [];
  for (let i = 0; i < n; i++) {
    order.push((startSeat + i) % n);
  }
  return order;
}

function advanceActiveSeat(state: MatchState): void {
  if (isGameOver(state)) return;
  const n = state.players.length;
  for (let step = 1; step <= n; step++) {
    const candidate = (state.activeSeat + step) % n;
    const p = state.players[candidate];
    if (!p.eliminated && !p.passedThisRound) {
      state.activeSeat = candidate;
      return;
    }
  }
  // All living players have passed -> Dusk Phase -> next Dawn
  runDuskPhase(state);
}

// ── Combat Resolution Pipeline ────────────────────────────────────────────────

function finalizeCombat(state: MatchState, combat: CombatContext): void {
  const atkPlayer = state.players[combat.attackerSeat];
  const defPlayer = state.players[combat.defenderSeat];
  if (!atkPlayer || !defPlayer || defPlayer.eliminated) return;

  const attacker = atkPlayer.battlefield.find((u) => u.uid === combat.attackerUid);
  if (!attacker) return;

  const rawPower = getEffectiveUnitPower(state, atkPlayer, attacker) + (combat.attackerPowerPenalty ?? 0);
  const atkPower = Math.max(0, rawPower);

  // Determine final target (intercept overrides original target)
  if (combat.interceptedByUid) {
    const interceptor = defPlayer.battlefield.find((u) => u.uid === combat.interceptedByUid);
    if (interceptor) {
      interceptor.exhausted = true;
      const intPower = getEffectiveUnitPower(state, defPlayer, interceptor, true);
      let bonusToAtk = 0;
      let bonusToInt = 0;

      // Gorge Driftkin airborne/ranged bonus
      const intKws = getUnitKeywords(defPlayer, interceptor);
      if (attacker.card.id === 'gorge-driftkin' && (intKws.has('Airborne') || intKws.has('Ranged'))) {
        bonusToInt += 1;
      }
      if (attacker.card.id === 'cb-canyon-scavenger-hound' && interceptor.damage > 0) {
        bonusToInt += 1;
      }
      if (interceptor.card.id === 'gorge-driftkin' && getUnitKeywords(atkPlayer, attacker).has('Airborne')) {
        bonusToAtk += 1;
      }

      addLog(
        state,
        'combat',
        `${interceptor.card.name} intercepts ${attacker.card.name}! (${atkPower + bonusToInt} vs ${intPower + bonusToAtk})`,
        defenderSeatOf(defPlayer),
      );

      // Simultaneous strike
      damageUnit(state, defPlayer, interceptor, atkPower + bonusToInt, atkPlayer.seatIndex, true, attacker);
      damageUnit(state, atkPlayer, attacker, intPower + bonusToAtk, defPlayer.seatIndex, true, interceptor);

      // Field-Book of the Outer Reaches draw trigger
      if (interceptor.attachedRelics.some((r) => r.card.id === 'field-book-outer-reaches')) {
        const book = interceptor.attachedRelics.find((r) => r.card.id === 'field-book-outer-reaches')!;
        if (!book.triggeredThisRound) {
          book.triggeredThisRound = true;
          drawCards(state, defPlayer, 1);
          addLog(state, 'action', `Field-Book draws 1 card on intercept!`, defPlayer.seatIndex);
        }
      }
      // Mason's Oath Chisel repair trigger
      if (
        interceptor.damage < getEffectiveUnitResolve(defPlayer, interceptor) &&
        interceptor.attachedRelics.some((r) => r.card.id === 'cb-masons-oath-chisel')
      ) {
        const hurtLm = defPlayer.plots.find((p) => p && p.damage > 0);
        if (hurtLm) repairLandmark(state, defPlayer, hurtLm, 2);
      }
      return;
    }
  }

  if (combat.targetKind === 'unit' && combat.targetUid) {
    const targetUnit = defPlayer.battlefield.find((u) => u.uid === combat.targetUid);
    if (!targetUnit) return;
    const defPower = getEffectiveUnitPower(state, defPlayer, targetUnit);
    let bonus = 0;
    const defKws = getUnitKeywords(defPlayer, targetUnit);
    if (attacker.card.id === 'gorge-driftkin' && (defKws.has('Airborne') || defKws.has('Ranged'))) bonus += 1;
    if (attacker.card.id === 'cb-canyon-scavenger-hound' && targetUnit.damage > 0) bonus += 1;

    addLog(
      state,
      'combat',
      `${attacker.card.name} strikes ${targetUnit.card.name} (${atkPower + bonus} vs ${defPower}).`,
      atkPlayer.seatIndex,
    );
    damageUnit(state, defPlayer, targetUnit, atkPower + bonus, atkPlayer.seatIndex, true, attacker);
    damageUnit(state, atkPlayer, attacker, defPower, defPlayer.seatIndex, true, targetUnit);
  } else if (combat.targetKind === 'landmark' && combat.targetUid) {
    const lm = defPlayer.plots.find((p) => p?.uid === combat.targetUid);
    if (!lm) return;

    let bonus = 0;
    if (attacker.card.id === 'saltflat-tidebeast') bonus += 2;
    if (attacker.card.id === 'chimney-ashsprites') {
      bonus += 1;
      if (lm.inkCounters > 0) lm.inkCounters -= 1;
    }
    if (attacker.card.id === 'cb-canyon-scavenger-hound' && lm.damage > 0) bonus += 1;
    if (
      attacker.attachedRelics.some((r) => r.card.id === 'cb-crucible-slag-hammer') &&
      getLandmarkKeywords(lm).has('Guard')
    ) {
      bonus += 2;
    }
    if (state.mistTideWeather?.id === 'kiln-surge') bonus += 1;

    const totalDmg = Math.max(0, atkPower + bonus - (combat.preventDamageToLandmark ?? 0));
    addLog(
      state,
      'combat',
      `${attacker.card.name} raids ${lm.card.name} (${defPlayer.name}) for ${totalDmg} damage.`,
      atkPlayer.seatIndex,
    );

    const beforeDur = getEffectiveLandmarkDurability(defPlayer, lm) - lm.damage;
    damageLandmark(state, defPlayer, lm, totalDmg, atkPlayer.seatIndex, true, false);
    const razed = beforeDur <= totalDmg && defPlayer.plots[lm.plotIndex] === null;

    // Saltiron Battering Ram bonus Prosperity on Landmark raze
    if (razed && attacker.attachedRelics.some((r) => r.card.id === 'cb-ironclad-siege-ram')) {
      drawCards(state, atkPlayer, 1);
      addProsperity(state, atkPlayer, 1, 'active', 'Saltiron Battering Ram');
    }

    // Thorns counter-damage
    if (lm.card.thorns && lm.card.thorns > 0) {
      damageUnit(state, atkPlayer, attacker, lm.card.thorns, defPlayer.seatIndex, true);
    }

    // Mire Lantern Shrine freeze attacker
    if (lm.card.id === 'cb-mire-lantern-shrine') {
      attacker.frozenRounds = Math.max(attacker.frozenRounds, 1);
    }

    // Hearthroot Warden retaliation
    for (const defU of defPlayer.battlefield) {
      if (defU.card.id === 'hearthroot-warden') {
        damageUnit(state, atkPlayer, attacker, 2, defPlayer.seatIndex, true);
      }
    }
  } else {
    // Direct attack on Hearth
    let bonus = 0;
    if (attacker.attachedRelics.some((r) => r.card.id === 'cb-crucible-slag-hammer')) bonus += 2;
    const totalDmg = Math.max(0, atkPower + bonus);
    damageHearth(state, defPlayer, totalDmg, atkPlayer.seatIndex, `attacked by ${attacker.card.name}`);

    if (
      totalDmg > 0 &&
      !atkPlayer.galeCanvasTriggeredThisRound &&
      attacker.attachedRelics.some((r) => r.card.id === 'cb-gale-canvas-wings')
    ) {
      atkPlayer.galeCanvasTriggeredThisRound = true;
      addProsperity(state, atkPlayer, 1, 'active', 'Gale Canvas Wings');
    }
  }
}

function defenderSeatOf(p: PlayerState): number {
  return p.seatIndex;
}

function proceedCombatAfterKestrel(state: MatchState, combat: CombatContext): void {
  const atkPlayer = state.players[combat.attackerSeat];
  const defPlayer = state.players[combat.defenderSeat];
  const attacker = atkPlayer.battlefield.find((u) => u.uid === combat.attackerUid);
  if (!attacker || defPlayer.eliminated) return;

  // Check face-down Ward trigger on Defender before Intercept
  const atkPower = getEffectiveUnitPower(state, atkPlayer, attacker);
  if (defPlayer.wardSlot && !combat.wardTriggered) {
    const wardId = defPlayer.wardSlot.card.id;
    const hitsSettlement = combat.targetKind === 'landmark' || combat.targetKind === 'hearth';

    if (wardId === 'counterfeit-wax-and-mistlure' && hitsSettlement) {
      consumeWard(state, defPlayer);
      combat.wardTriggered = true;
      const validTargets: Array<{ kind: 'unit' | 'landmark'; seat: number; uid: string; label: string }> = [];
      for (const p of state.players) {
        if (p.eliminated) continue;
        for (const u of p.battlefield) {
          if (u.uid !== attacker.uid) {
            validTargets.push({ kind: 'unit', seat: p.seatIndex, uid: u.uid, label: `${p.name}: ${u.card.name}` });
          }
        }
        for (const lm of p.plots) {
          if (lm && !(p.seatIndex === defPlayer.seatIndex && lm.uid === combat.targetUid)) {
            validTargets.push({ kind: 'landmark', seat: p.seatIndex, uid: lm.uid, label: `${p.name}: ${lm.card.name}` });
          }
        }
      }
      if (validTargets.length > 0) {
        state.pendingPrompt = {
          kind: 'ward_redirect',
          defenderSeat: defPlayer.seatIndex,
          attackerSeat: atkPlayer.seatIndex,
          attackerUid: attacker.uid,
          validTargets,
          combat,
        };
        return;
      }
    } else if (wardId === 'cb-chartered-cobble-post' && combat.targetKind === 'landmark') {
      consumeWard(state, defPlayer);
      combat.wardTriggered = true;
      combat.preventDamageToLandmark = (combat.preventDamageToLandmark ?? 0) + 3;
      damageUnit(state, atkPlayer, attacker, 2, defPlayer.seatIndex, false);
    } else if (wardId === 'cb-rigged-cinder-charge' && hitsSettlement) {
      consumeWard(state, defPlayer);
      combat.wardTriggered = true;
      damageUnit(state, atkPlayer, attacker, 3, defPlayer.seatIndex, false);
    } else if (wardId === 'cb-seal-of-sanctuary-stone' && hitsSettlement) {
      consumeWard(state, defPlayer);
      combat.wardTriggered = true;
      combat.attackerPowerPenalty = (combat.attackerPowerPenalty ?? 0) - 2;
      repairHearth(defPlayer, 1);
    } else if (wardId === 'cb-snare-of-the-shifting-bog' && hitsSettlement && atkPower >= 3) {
      consumeWard(state, defPlayer);
      combat.wardTriggered = true;
      combat.attackerPowerPenalty = (combat.attackerPowerPenalty ?? 0) - atkPower;
      drawCards(state, defPlayer, 1);
    }
  }

  // If attacker died to Ward, stop combat
  if (!atkPlayer.battlefield.some((u) => u.uid === attacker.uid)) {
    advanceActiveSeat(state);
    return;
  }

  // Check Defender Exhaust-to-Intercept choice
  const candidates = getLegalInterceptors(
    state,
    combat.attackerSeat,
    attacker,
    defPlayer,
    combat.targetKind,
    combat.targetUid,
  );
  if (candidates.length > 0) {
    state.pendingPrompt = {
      kind: 'intercept',
      defenderSeat: defPlayer.seatIndex,
      attackerSeat: atkPlayer.seatIndex,
      attackerUid: attacker.uid,
      targetKind: combat.targetKind,
      targetUid: combat.targetUid,
      candidateUnitUids: candidates.map((u) => u.uid),
      combat,
    };
    return;
  }

  finalizeCombat(state, combat);
  if (!isGameOver(state)) advanceActiveSeat(state);
}

// ── Play Card Resolution ──────────────────────────────────────────────────────

function applyOnEnterTriggers(
  state: MatchState,
  player: PlayerState,
  unit: UnitInstance,
  target?: TargetRef,
): void {
  const cid = unit.card.id;
  if (cid === 'pip-lantern-runner') {
    if (target?.kind === 'landmark') {
      const tp = state.players[target.seat];
      const lm = tp?.plots.find((p) => p?.uid === target.uid);
      if (lm) {
        if (tp.seatIndex === player.seatIndex) repairLandmark(state, player, lm, 1);
        else damageLandmark(state, tp, lm, 1, player.seatIndex);
        return;
      }
    }
    const enemyLm = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex)?.plots.find((p) => p !== null);
    if (enemyLm) {
      damageLandmark(state, state.players[enemyLm.ownerSeat], enemyLm, 1, player.seatIndex);
    } else {
      const hurtLm = player.plots.find((p) => p && p.damage > 0);
      if (hurtLm) repairLandmark(state, player, hurtLm, 1);
    }
  } else if (cid === 'maren-cliff-herbalist') {
    const hurtWilds = player.plots.find((p) => p && p.damage > 0 && p.card.domain === 'Wilds');
    const hurtUnit = player.battlefield.find((u) => u.uid !== unit.uid && u.damage > 0);
    if (hurtUnit) mendUnit(player, hurtUnit, 2);
    else if (hurtWilds) repairLandmark(state, player, hurtWilds, 2);
  } else if (cid === 'toby-dispatch-page') {
    const holder = player.plots.find((p) => p !== null) ?? unit;
    if (holder) addInkToPermanent(state, player, holder, 1, holder !== unit);
    autoScryOne(state, player);
  } else if (cid === 'davos-provisioner') {
    const hurtUnit = player.battlefield.find((u) => u.damage > 0);
    const hurtLm = player.plots.find((p) => p && p.damage > 0);
    if (hurtUnit) mendUnit(player, hurtUnit, 2);
    else if (hurtLm) repairLandmark(state, player, hurtLm, 2);
  } else if (cid === 'cb-bell-tower-mason') {
    player.discounts.nextLandmark += 1;
  } else if (cid === 'cb-vault-stone-archivist') {
    const hurtLm = player.plots.find((p) => p && p.damage > 0);
    if (hurtLm) repairLandmark(state, player, hurtLm, 1);
    autoScryOne(state, player);
  } else if (cid === 'barnaby-dusk-courier') {
    drawCards(state, player, 1);
    if (getLandmarkCount(player) < 3 && player.hand.length > 0) {
      // Auto-discard highest-cost card if forced (simplified tabletop ergonomics)
      const discIdx = player.hand.reduce(
        (best, c, i, arr) => (getEmberCost(c) > getEmberCost(arr[best]) ? i : best),
        0,
      );
      const [removed] = player.hand.splice(discIdx, 1);
      player.discard.push(removed);
    }
  } else if (cid === 'cb-veiled-border-broker') {
    if (player.wardSlot !== null) drawCards(state, player, 1);
  } else if (cid === 'elowen-ward-binder') {
    addInkToPermanent(state, player, unit, 1);
  } else if (cid === 'unbound-inkwrought') {
    addInkToPermanent(state, player, unit, 1);
  } else if (cid === 'aurelia-first-scribe') {
    addInkToPermanent(state, player, unit, 2);
  } else if (cid === 'vessil-salt-glass-broker') {
    addInkToPermanent(state, player, unit, 1);
  } else if (cid === 'vesper-flame-shaper') {
    fireEnemyDamagePing(state, player, 2, target);
  } else if (cid === 'sable-wing-yaro') {
    for (const opp of state.players) {
      if (opp.eliminated || opp.seatIndex === player.seatIndex) continue;
      const guardUnit = opp.battlefield.find((u) => getUnitKeywords(opp, u).has('Guard') && !u.exhausted);
      if (guardUnit) {
        guardUnit.exhausted = true;
        guardUnit.guardDisabledUntilDusk = true;
        return;
      }
      const guardLm = opp.plots.find((lm) => lm && lm.card.rarity !== 'mythic' && getLandmarkKeywords(lm).has('Guard') && !lm.exhausted);
      if (guardLm) {
        guardLm.exhausted = true;
        guardLm.guardDisabledUntilDusk = true;
        return;
      }
    }
  } else if (cid === 'vaelor-frost-bell-remnant') {
    for (const opp of state.players) {
      if (opp.eliminated || opp.seatIndex === player.seatIndex) continue;
      for (const lm of opp.plots) {
        if (lm && (lm.card.prosperity ?? 0) >= 2) {
          lm.frozenRounds = Math.max(lm.frozenRounds, 1);
          lm.exhausted = true;
        }
      }
    }
  } else if (cid === 'solenne-and-kestrel') {
    drawCards(state, player, 1);
    if (state.bellHolderSeat === player.seatIndex) {
      addProsperity(state, player, 1, 'active', 'Solenne & Kestrel (Bell-Holder)');
    }
  } else if (cid === 'cb-cinder-veil-wraith') {
    // Free ward from hand or discard
    const tIdx = player.hand.findIndex((c) => getCardCategory(c) === 'Tactic');
    if (tIdx >= 0) {
      const [tactic] = player.hand.splice(tIdx, 1);
      if (player.wardSlot) player.discard.push(player.wardSlot.card);
      player.wardSlot = { card: tactic, peekedBySeats: [] };
    } else {
      const dIdx = player.discard.findIndex((c) => getCardCategory(c) === 'Tactic');
      if (dIdx >= 0) {
        const [tactic] = player.discard.splice(dIdx, 1);
        if (player.wardSlot) player.discard.push(player.wardSlot.card);
        player.wardSlot = { card: tactic, peekedBySeats: [] };
      }
    }
  }
}

function fireEnemyDamagePing(
  state: MatchState,
  player: PlayerState,
  amount: number,
  target?: TargetRef,
): void {
  if (target) {
    const tp = state.players[target.seat];
    if (tp && !tp.eliminated && tp.seatIndex !== player.seatIndex) {
      if (target.kind === 'unit' && target.uid) {
        const u = tp.battlefield.find((x) => x.uid === target.uid);
        if (u) {
          damageUnit(state, tp, u, amount, player.seatIndex);
          return;
        }
      } else if (target.kind === 'landmark' && target.uid) {
        const lm = tp.plots.find((x) => x?.uid === target.uid);
        if (lm) {
          damageLandmark(state, tp, lm, amount, player.seatIndex);
          return;
        }
      } else if (target.kind === 'hearth') {
        damageHearth(state, tp, amount, player.seatIndex);
        return;
      }
    }
  }
  const opp = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
  if (!opp) return;
  const lm = opp.plots.find((p) => p !== null);
  if (lm) damageLandmark(state, opp, lm, amount, player.seatIndex);
  else damageHearth(state, opp, amount, player.seatIndex);
}

function applyOverbuildBonus(state: MatchState, player: PlayerState, landmark: LandmarkInstance): void {
  const cid = landmark.card.id;
  addLog(state, 'overbuild', `${player.name} Overbuilds onto ${landmark.card.name}!`, player.seatIndex);

  if (cid === 'crossroads-bell-court' || cid === 'cb-waystation-trading-post') {
    drawCards(state, player, 1);
  } else if (cid === 'cb-hall-of-unbroken-charters') {
    drawCards(state, player, 2);
  } else if (cid === 'cb-ridge-signal-beacon' && player.battlefield.length > 0) {
    player.battlefield[0].tempKeywords.push('Swift');
    player.battlefield[0].exhausted = false;
  } else if (cid === 'cb-sky-pier-glider-dock') {
    spawnUnit(state, player, getAnyCardById('token-glider-scout'), { grantSwift: true });
  } else if (cid === 'cb-ancient-seed-vault-grove') {
    spawnUnit(state, player, getAnyCardById('token-bark-hound'));
  } else if (cid === 'cb-sunlit-garrison-plaza') {
    const exh = player.battlefield.find((u) => u.exhausted && !u.isProtagonist);
    if (exh) exh.exhausted = false;
  } else if (cid === 'cb-grand-citadel-of-the-bell') {
    player.battlefield.filter((u) => u.exhausted).slice(0, 2).forEach((u) => {
      u.exhausted = false;
    });
  } else if (cid === 'kilnspire-smelter-terrace') {
    player.battlefield.slice(0, 2).forEach((u) => {
      u.plusOneCounters += 1;
    });
  } else if (cid === 'cb-towering-brass-blast-kiln') {
    fireEnemyDamagePing(state, player, 3);
  } else if (cid === 'cb-smugglers-hidden-flue') {
    const dIdx = player.discard.findIndex((c) => getCardCategory(c) === 'Tactic');
    if (dIdx >= 0) {
      const [tactic] = player.discard.splice(dIdx, 1);
      player.hand.push(tactic);
    }
  } else if (cid === 'cb-mire-lantern-shrine') {
    player.discounts.nextWard += 1;
  } else if (cid === 'cb-sun-sap-greenhouse') {
    repairHearth(player, 2);
    const hurt = player.battlefield.find((u) => u.damage > 0);
    if (hurt) mendUnit(player, hurt, 1);
  } else if (cid === 'cb-terraced-study-colonnade') {
    for (const u of player.battlefield) {
      if (getUnitKeywords(player, u).has('Guard')) mendUnit(player, u, 2);
    }
  } else if (cid === 'cb-illuminated-script-vault') {
    addInkToPermanent(state, player, landmark, 2, true);
  } else if (cid === 'cb-living-monument-of-the-founders') {
    addInkToPermanent(state, player, landmark, 2, true);
    drawCards(state, player, 1);
  }

  // Overbuild passives on Protagonists, Hearths, Units
  if (
    player.hearth.card.id === 'hearth-kilnspire-crucible-heart' &&
    !player.hearth.triggeredThisRound
  ) {
    player.hearth.triggeredThisRound = true;
    drawCards(state, player, 1);
    fireEnemyDamagePing(state, player, 1);
  }
  for (const u of player.battlefield) {
    if (u.card.id === 'kethra-kilnspire-factor' || u.card.id === 'vesper-flame-shaper') {
      fireEnemyDamagePing(state, player, 2);
    }
    if (u.card.id === 'cb-barkfolk-root-weaver') {
      repairHearth(player, 1);
    }
  }
}

function resolveNonUnitCard(
  state: MatchState,
  player: PlayerState,
  card: CardDefinition,
  target?: TargetRef,
): void {
  const cid = card.id;
  const targetPlayer = target ? state.players[target.seat] : null;
  const spellPrevent = checkSpellWards(state, player, targetPlayer);

  // Bell-Court Scriptorium & Aurelia triggers
  for (const lm of player.plots) {
    if (lm?.card.id === 'fdn-bell-court-scriptorium') addInkToPermanent(state, player, lm, 1, true);
  }
  for (const u of player.battlefield) {
    if (u.card.id === 'aurelia-first-scribe') addInkToPermanent(state, player, u, 1);
  }

  if (cid === 'first-ember-of-the-hearth') {
    const hurtLm = player.plots.find((p) => p && p.damage > 0);
    if (hurtLm) repairLandmark(state, player, hurtLm, 2);
    else repairHearth(player, 2);
    player.queuedDawnDraws += 1;
  } else if (cid === 'to-those-still-on-the-road') {
    const hurt = player.battlefield.filter((u) => u.damage > 0).slice(0, 2);
    hurt.forEach((u) => mendUnit(player, u, 2));
    const toReady = hurt[0] ?? player.battlefield.find((u) => u.exhausted);
    if (toReady) {
      toReady.exhausted = false;
      toReady.cannotAttackHearthThisRound = true;
    }
  } else if (cid === 'charter-of-the-open-road') {
    drawCards(state, player, 2);
    if (!spendInkFromPlayer(state, player, 1) && player.hand.length > 0) {
      const idx = player.hand.reduce((b, c, i, a) => (getEmberCost(c) > getEmberCost(a[b]) ? i : b), 0);
      const [disc] = player.hand.splice(idx, 1);
      player.discard.push(disc);
    }
  } else if (cid === 'cb-thermal-updraft') {
    const targetUnit = player.battlefield.find((u) => u.uid === target?.uid) ?? player.battlefield[0];
    if (targetUnit) {
      if (targetUnit.card.domain === 'Horizon' && targetUnit.exhausted) {
        targetUnit.exhausted = false;
      } else {
        targetUnit.tempKeywords.push('Airborne');
        targetUnit.tempPower += 1;
      }
    }
  } else if (cid === 'cb-break-the-fog-line') {
    for (const u of player.battlefield) {
      u.tempKeywords.push('Airborne');
      u.tempPower += 1;
    }
    player.breakFogLineActiveThisRound = true;
  } else if (cid === 'cb-ring-the-dawn-chimes') {
    if (!state.bellClaimedThisRound) {
      state.bellHolderSeat = player.seatIndex;
      state.bellClaimedThisRound = true;
      fireClaimBellTriggers(state, player);
    }
    for (const lm of player.plots) {
      if (lm) repairLandmark(state, player, lm, 2);
    }
    drawCards(state, player, 1);
  } else if (cid === 'cb-sanctuary-bell-truce') {
    repairHearth(player, 3);
    for (const lm of player.plots) {
      if (lm) repairLandmark(state, player, lm, 3);
    }
    player.airborneGuardBlockUntilNextDawn = true;
  } else if (cid === 'cb-stoke-the-blast-flue') {
    const boosted = player.overbuiltThisRound || player.selfLandmarkDamagedThisRound;
    const dmg = Math.max(0, (boosted ? 4 : 3) - spellPrevent);
    fireEnemyDamagePing(state, player, dmg, target);
    if (boosted) drawCards(state, player, 1);
  } else if (cid === 'cb-molten-pour') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    const lm = opp?.plots.find((p) => p?.uid === target?.uid) ?? opp?.plots.find((p) => p !== null);
    if (opp && lm) {
      const dmg = Math.max(0, 4 - spellPrevent);
      const beforeDur = getEffectiveLandmarkDurability(opp, lm) - lm.damage;
      damageLandmark(state, opp, lm, dmg, player.seatIndex, false, true);
      if (beforeDur <= dmg && opp.plots[lm.plotIndex] === null) {
        addProsperity(state, player, 1, 'active', 'Molten Pour bonus');
        damageHearth(state, opp, 2, player.seatIndex, 'Molten Pour excess');
      }
    }
  } else if (cid === 'salt-the-ember-core') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    const lm = opp?.plots.find((p) => p?.uid === target?.uid) ?? opp?.plots.find((p) => p !== null);
    if (opp && lm) {
      damageLandmark(state, opp, lm, Math.max(0, 3 - spellPrevent), player.seatIndex, false, true);
    }
  } else if (cid === 'counterfeit-wax-and-mistlure') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    const u = opp?.battlefield.find((x) => !x.isProtagonist && (x.uid === target?.uid || true));
    if (u) {
      u.exhausted = true;
      triggerSeamstalkers(state, opp!, u);
    }
  } else if (cid === 'cb-chartered-cobble-post') {
    const hurt = player.plots.filter((p) => p && p.damage > 0) as LandmarkInstance[];
    let left = 3;
    for (const lm of hurt) {
      if (left <= 0) break;
      const used = repairLandmark(state, player, lm, left);
      left -= used;
    }
    if (state.bellHolderSeat === player.seatIndex) drawCards(state, player, 1);
  } else if (cid === 'cb-seal-of-sanctuary-stone') {
    const hurtLm = player.plots.find((p) => p && p.damage > 0) ?? player.plots.find((p) => p !== null);
    if (hurtLm) {
      repairLandmark(state, player, hurtLm, 3);
      addInkToPermanent(state, player, hurtLm, 1, true);
    } else {
      repairHearth(player, 3);
    }
  } else if (cid === 'cb-rigged-cinder-charge') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    if (opp) {
      const dmg = Math.max(0, 2 - spellPrevent);
      if (opp.battlefield[0]) damageUnit(state, opp, opp.battlefield[0], dmg, player.seatIndex);
      const lm = opp.plots.find((p) => p !== null);
      if (lm) damageLandmark(state, opp, lm, dmg, player.seatIndex, false, true);
    }
  } else if (cid === 'cb-false-beacon-flare') {
    const opp = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    if (opp) {
      const gu = opp.battlefield.find((u) => getUnitKeywords(opp, u).has('Guard'));
      if (gu) {
        gu.exhausted = true;
        gu.guardDisabledUntilDusk = true;
      } else {
        const glm = opp.plots.find((lm) => lm && getLandmarkKeywords(lm).has('Guard'));
        if (glm) {
          glm.exhausted = true;
          glm.guardDisabledUntilDusk = true;
        }
      }
    }
  } else if (cid === 'cb-snare-of-the-shifting-bog') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    const u = opp?.battlefield.find((x) => x.uid === target?.uid) ?? opp?.battlefield[0];
    if (opp && u) {
      u.exhausted = true;
      u.frozenRounds = Math.max(u.frozenRounds, 1);
      triggerSeamstalkers(state, opp, u);
    }
  } else if (cid === 'cb-whiteout-mist-surge') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    if (opp) {
      opp.battlefield.slice(0, 2).forEach((u) => {
        u.exhausted = true;
        u.frozenRounds = Math.max(u.frozenRounds, 1);
        u.frozenCanThawEmber = true;
        triggerSeamstalkers(state, opp, u);
      });
    }
  } else if (cid === 'cb-margin-note-unwriting') {
    const opp = targetPlayer && targetPlayer.seatIndex !== player.seatIndex ? targetPlayer : state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    const u = opp?.battlefield.find((x) => x.uid === target?.uid) ?? opp?.battlefield[0];
    if (opp && u) {
      u.plusOneCounters = 0;
      u.tempPower = 0;
      u.exhausted = true;
      triggerSeamstalkers(state, opp, u);
    }
  } else if (cid === 'cb-sabotage-the-supply-train') {
    const opp = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    if (opp) {
      let hitRelic = false;
      for (const u of opp.battlefield) {
        if (u.attachedRelics.length > 0) {
          const [rel] = u.attachedRelics.splice(0, 1);
          discardRelic(opp, rel);
          damageUnit(state, opp, u, Math.max(0, 3 - spellPrevent), player.seatIndex);
          hitRelic = true;
          break;
        }
      }
      if (!hitRelic) {
        const lm = opp.plots.find((p) => p !== null);
        if (lm) damageLandmark(state, opp, lm, Math.max(0, 3 - spellPrevent), player.seatIndex, false, true);
        drawCards(state, player, 1);
      }
    }
  } else if (cid === 'cb-reclaim-the-overgrowth') {
    const opp = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
    if (opp) {
      const lm = opp.plots.find((p) => p && p.damage > 0 && getEffectiveLandmarkDurability(opp, p) - p.damage <= 3);
      if (lm) destroyLandmark(state, opp, lm.plotIndex, player.seatIndex);
    }
    repairHearth(player, 2);
  } else if (cid === 'cb-awakening-of-the-rim-pack') {
    for (const u of player.battlefield) {
      if (u.card.typeLine.includes('Creature') || u.card.typeLine.includes('Spirit')) {
        u.exhausted = false;
        u.tempPower += 2;
      }
    }
    state.awakeningBonusUsedBySeat[player.seatIndex] = 0;
  } else if (cid === 'flare-of-the-molten-ledger') {
    const top5 = player.deck.splice(0, 5);
    const pickIdx = top5.findIndex(
      (c) =>
        (getCardCategory(c) === 'Unit' || getCardCategory(c) === 'Hero') &&
        getEmberCost(c) <= 4,
    );
    if (pickIdx >= 0) {
      const [picked] = top5.splice(pickIdx, 1);
      spawnUnit(state, player, picked, { grantSwift: true });
      if (getEmberCost(picked) === 4) {
        damageHearth(state, player, 2, player.seatIndex, 'Flare of the Molten Ledger');
      }
      addLog(state, 'action', `Flare of the Molten Ledger deploys ${picked.name} Ready!`, player.seatIndex);
    }
    player.deck.push(...top5);
  }
}

function triggerSeamstalkers(state: MatchState, victimOwner: PlayerState, exhaustedUnit: UnitInstance): void {
  for (const p of state.players) {
    if (p.eliminated || p.seatIndex === victimOwner.seatIndex) continue;
    for (const u of p.battlefield) {
      if (u.card.id === 'cb-seamstalker-pack-alpha') {
        damageUnit(state, victimOwner, exhaustedUnit, 2, p.seatIndex);
      }
    }
  }
}

function fireClaimBellTriggers(state: MatchState, player: PlayerState): void {
  if (player.hearth.card.id === 'hearth-sun-spire-aerie') {
    if (player.battlefield[0]) player.battlefield[0].tempPower += 1;
    const hurtLm = player.plots.find((p) => p && p.damage > 0);
    if (hurtLm) repairLandmark(state, player, hurtLm, 1);
  }
  for (const u of player.battlefield) {
    if (u.card.id === 'nori-horizon-scout') {
      drawCards(state, player, 1);
      addLog(state, 'action', `Nori draws 1 card on Claiming the Bell!`, player.seatIndex);
    }
  }
  for (const lm of player.plots) {
    if (lm?.card.id === 'crossroads-bell-court') {
      addProsperity(state, player, 1, 'active', 'The Crossroads Bell-Court');
    }
  }
}

// ── Main Action Dispatcher ────────────────────────────────────────────────────

export function applyAction(state: MatchState, action: MatchAction): { ok: boolean; error?: string } {
  if (state.phase === 'GAME_OVER') return { ok: false, error: 'Match is already over.' };
  if (state.pendingPrompt) return { ok: false, error: 'Resolve pending prompt first.' };

  if (action.type === 'SUBMIT_MULLIGAN') {
    if (state.phase !== 'MULLIGAN') return { ok: false, error: 'Not in Mulligan phase.' };
    const player = state.players[action.seat];
    if (!player || player.mulliganDone) return { ok: false, error: 'Mulligan already completed.' };

    const uniqueSorted = Array.from(new Set(action.handIndices))
      .filter((i) => i >= 0 && i < player.hand.length)
      .sort((a, b) => b - a);
    const setAside: CardDefinition[] = [];
    for (const idx of uniqueSorted) {
      setAside.push(player.hand.splice(idx, 1)[0]);
    }
    drawCards(state, player, setAside.length);
    player.deck.push(...setAside);
    shuffleInPlace(state, player.deck);
    player.mulliganDone = true;
    addLog(state, 'system', `${player.name} redrew ${setAside.length} card(s).`, player.seatIndex);

    if (state.players.every((p) => p.mulliganDone)) {
      runDawnPhase(state);
    }
    return { ok: true };
  }

  if (state.phase !== 'ACTION') return { ok: false, error: 'Not in Action phase.' };
  if (action.seat !== state.activeSeat) return { ok: false, error: 'Not this seat’s turn.' };
  const player = state.players[action.seat];
  if (!player || player.eliminated || player.passedThisRound) {
    return { ok: false, error: 'Seat cannot act.' };
  }

  if (action.type === 'CLAIM_BELL_PASS') {
    player.passedThisRound = true;
    if (!state.bellClaimedThisRound) {
      state.bellClaimedThisRound = true;
      state.bellHolderSeat = player.seatIndex;
      addLog(state, 'action', `${player.name} Claims the Bell & Passes! (Acts first next Dawn)`, player.seatIndex);
      fireClaimBellTriggers(state, player);
    } else {
      addLog(state, 'action', `${player.name} passes for the round.`, player.seatIndex);
    }
    if (!isGameOver(state)) advanceActiveSeat(state);
    return { ok: true };
  }

  if (action.type === 'DEPLOY_PROTAGONIST') {
    const prot = player.protagonist;
    if (prot.zone !== 'haven') return { ok: false, error: 'Protagonist is already on the Battlefield.' };
    if (state.round < prot.lockedUntilRound) {
      return { ok: false, error: `Protagonist is recovering until Round ${prot.lockedUntilRound}.` };
    }
    const cost = getEmberCost(prot.card) + prot.redeployTax;
    if (player.currentEmber < cost) return { ok: false, error: `Need ${cost} Ember to deploy Protagonist.` };
    player.currentEmber -= cost;
    const unit = spawnUnit(state, player, prot.card, {
      isProtagonist: true,
      startingInk: prot.card.id === 'nimu-moth-singer' ? 1 : 0,
    });
    prot.zone = 'battlefield';
    prot.battlefieldUid = unit.uid;
    addLog(state, 'action', `${player.name} deploys ${prot.card.name} to the Frontier (${cost} Ember)!`, player.seatIndex);
    advanceActiveSeat(state);
    return { ok: true };
  }

  if (action.type === 'SET_WARD') {
    const card = player.hand[action.handIndex];
    if (!card || getCardCategory(card) !== 'Tactic') {
      return { ok: false, error: 'Only Tactic cards can be set into the Ward Slot.' };
    }
    const cost = getEffectivePlayCost(player, card, { isWard: true });
    if (player.currentEmber < cost) return { ok: false, error: `Need ${cost} Ember to set Ward.` };
    player.currentEmber -= cost;
    player.discounts.nextWard = 0;
    player.hand.splice(action.handIndex, 1);
    if (player.wardSlot) {
      player.discard.push(player.wardSlot.card);
    }
    player.wardSlot = { card, peekedBySeats: [] };
    addLog(state, 'ward', `${player.name} sets a face-down [Ward] Tactic (${cost} Ember).`, player.seatIndex);
    advanceActiveSeat(state);
    return { ok: true };
  }

  if (action.type === 'PLAY_CARD') {
    const card = player.hand[action.handIndex];
    if (!card) return { ok: false, error: 'Invalid hand index.' };
    const cat = getCardCategory(card);
    const targetPlayer = action.target ? state.players[action.target.seat] : undefined;

    if (cat === 'Landmark') {
      const plotIdx =
        action.plotIndex !== undefined
          ? action.plotIndex
          : player.plots.findIndex((p) => p === null);
      if (plotIdx < 0 || plotIdx > 3) {
        return { ok: false, error: 'Choose one of the 4 District Plots.' };
      }
      const existing = player.plots[plotIdx];
      const isOverbuild = existing !== null;
      const cost = getEffectivePlayCost(player, card, { isOverbuild });
      if (player.currentEmber < cost) return { ok: false, error: `Need ${cost} Ember.` };

      player.currentEmber -= cost;
      player.discounts.nextLandmark = 0;
      player.discounts.nextLandmarkOrRelicOrOverbuild = 0;
      if (isOverbuild) {
        player.discounts.nextOverbuildExtra = 0;
        player.discounts.nextUnitOrRelic = 0;
        player.discounts.firstRelicOrOverbuildUsed = true;
      }

      player.hand.splice(action.handIndex, 1);
      if (isOverbuild) {
        destroyLandmark(state, player, plotIdx, player.seatIndex, true);
        player.overbuildsPerformed += 1;
        player.overbuiltThisRound = true;
      }
      const lm = spawnLandmark(state, player, card, plotIdx);
      addLog(
        state,
        isOverbuild ? 'overbuild' : 'action',
        `${player.name} ${isOverbuild ? `Overbuilds ${existing.card.name} →` : 'builds'} ${card.name} in Plot ${plotIdx + 1} (${cost} Ember).`,
        player.seatIndex,
      );

      // Sora passive
      for (const u of player.battlefield) {
        if (u.card.id === 'sora-sun-ink-cartographer') {
          addInkToPermanent(state, player, u, 1);
          addInkToPermanent(state, player, lm, 1, true);
        }
      }
      if (isOverbuild) {
        applyOverbuildBonus(state, player, lm);
        checkOverbuildWards(state, player, lm);
      } else {
        checkLandmarkOrRelicPlayWards(state, player);
      }
      if (!isGameOver(state)) advanceActiveSeat(state);
      return { ok: true };
    }

    const cost = getEffectivePlayCost(player, card, { targetPlayer });
    if (player.currentEmber < cost) return { ok: false, error: `Need ${cost} Ember.` };

    if (cat === 'Unit' || cat === 'Hero') {
      player.currentEmber -= cost;
      player.discounts.nextUnitOrRelic = 0;
      if (card.domain === 'Wilds') player.discounts.nextWildsUnit = 0;
      player.hand.splice(action.handIndex, 1);

      const grantSwift =
        (card.id === 'linnea-glider-courier' && state.bellHolderSeat === player.seatIndex) ||
        (card.id === 'saltflat-tidebeast' && state.anyLandmarkDestroyedThisRound) ||
        (card.id === 'cb-rift-salvage-wreckers' && Boolean(state.enemyLandmarkDamagedBySeatThisRound[player.seatIndex]));

      const unit = spawnUnit(state, player, card, { grantSwift });
      addLog(state, 'action', `${player.name} deploys ${card.name} (${cost} Ember)${grantSwift ? ' [Swift]' : ''}.`, player.seatIndex);
      applyOnEnterTriggers(state, player, unit, action.target);
      if (!isGameOver(state)) advanceActiveSeat(state);
      return { ok: true };
    }

    if (cat === 'Relic') {
      const isEnemyBait = card.id === 'cb-jarred-mistlure-bait';
      const holderOwner = isEnemyBait
        ? state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex && (p.seatIndex === action.target?.seat || true))
        : player;
      if (!holderOwner) return { ok: false, error: 'No valid host for Relic.' };

      const relic: RelicInstance = {
        uid: nextUid(state, 'rel'),
        card,
        exhausted: false,
        inkCounters: card.id === 'hearth-keep-guest-ledger' ? 2 : 0,
        triggeredThisRound: false,
      };

      let attachedLabel = '';
      const preferLandmark =
        card.id === 'guildhall-sun-orrery' ||
        card.id === 'cb-surveyors-brass-plumb' ||
        card.id === 'brass-chronicle-of-kilnspire';
      if (preferLandmark) {
        const lm = holderOwner.plots.find((p) => p?.uid === action.target?.uid) ?? holderOwner.plots.find((p) => p !== null);
        if (!lm) return { ok: false, error: 'Requires a friendly Landmark.' };
        lm.attachedRelics.push(relic);
        attachedLabel = lm.card.name;
      } else if (card.id === 'hearth-keep-guest-ledger') {
        holderOwner.hearth.attachedRelics.push(relic);
        attachedLabel = holderOwner.hearth.card.name;
      } else if (isEnemyBait) {
        const lm = holderOwner.plots.find((p) => p && getLandmarkKeywords(p).has('Guard')) ?? holderOwner.plots.find((p) => p !== null);
        const u = holderOwner.battlefield.find((x) => getUnitKeywords(holderOwner, x).has('Guard')) ?? holderOwner.battlefield[0];
        if (lm) {
          lm.attachedRelics.push(relic);
          attachedLabel = lm.card.name;
        } else if (u) {
          u.attachedRelics.push(relic);
          attachedLabel = u.card.name;
        } else {
          return { ok: false, error: 'No enemy Unit or Landmark to attach Mistlure Bait.' };
        }
      } else {
        const u =
          holderOwner.battlefield.find((x) => x.uid === action.target?.uid) ??
          holderOwner.battlefield[0];
        if (u) {
          u.attachedRelics.push(relic);
          attachedLabel = u.card.name;
        } else if (card.id === 'oath-ground-indigo' || card.id === 'cb-rime-thread-shroud') {
          const lm = holderOwner.plots.find((p) => p !== null);
          if (!lm) return { ok: false, error: 'Requires a valid host.' };
          lm.attachedRelics.push(relic);
          attachedLabel = lm.card.name;
        } else {
          return { ok: false, error: 'Requires a friendly Unit.' };
        }
      }

      player.currentEmber -= cost;
      player.discounts.nextLandmarkOrRelicOrOverbuild = 0;
      player.discounts.nextUnitOrRelic = 0;
      player.discounts.firstRelicOrOverbuildUsed = true;
      player.hand.splice(action.handIndex, 1);

      for (const lm of player.plots) {
        if (lm?.card.id === 'fdn-bell-court-scriptorium') addInkToPermanent(state, player, lm, 1, true);
      }
      addLog(state, 'action', `${player.name} attaches ${card.name} to ${attachedLabel} (${cost} Ember).`, player.seatIndex);
      checkLandmarkOrRelicPlayWards(state, player);
      if (!isGameOver(state)) advanceActiveSeat(state);
      return { ok: true };
    }

    // Moment, Event, or face-up Tactic
    player.currentEmber -= cost;
    player.hand.splice(action.handIndex, 1);
    player.discard.push(card);
    addLog(state, 'action', `${player.name} plays ${card.name} (${cost} Ember).`, player.seatIndex);
    resolveNonUnitCard(state, player, card, action.target);
    if (!isGameOver(state)) advanceActiveSeat(state);
    return { ok: true };
  }

  if (action.type === 'DECLARE_ATTACK') {
    const attacker = player.battlefield.find((u) => u.uid === action.attackerUid);
    if (!attacker || attacker.exhausted) return { ok: false, error: 'Unit cannot attack.' };
    const legal = getLegalAttackTargets(state, player.seatIndex, attacker.uid);
    const match = legal.find(
      (t) =>
        t.kind === action.target.kind &&
        t.seat === action.target.seat &&
        (t.kind === 'hearth' || t.uid === action.target.uid),
    );
    if (!match) return { ok: false, error: 'Illegal attack target (check Guard/Airborne rules).' };

    attacker.exhausted = true;
    const defPlayer = state.players[match.seat];
    const combat: CombatContext = {
      attackerSeat: player.seatIndex,
      attackerUid: attacker.uid,
      defenderSeat: match.seat,
      targetKind: match.kind as 'unit' | 'landmark' | 'hearth',
      targetUid: match.uid,
    };

    // On-attack triggers
    if (getUnitKeywords(player, attacker).has('Airborne')) {
      for (const lm of player.plots) {
        if (lm?.card.id === 'cb-ridge-signal-beacon') repairLandmark(state, player, lm, 1);
      }
    }
    if (attacker.card.id === 'solenne-wind-rider' && (match.kind === 'landmark' || match.kind === 'hearth')) {
      drawCards(state, player, 1);
      if (state.bellHolderSeat !== player.seatIndex && player.hand.length > 0) {
        const disc = player.hand.pop()!;
        player.discard.push(disc);
      }
    } else if (attacker.card.id === 'solenne-and-kestrel' && (match.kind === 'landmark' || match.kind === 'hearth')) {
      drawCards(state, player, 1);
      if (state.bellHolderSeat === player.seatIndex) {
        addProsperity(state, player, 1, 'active', 'Solenne & Kestrel raid');
      }
    } else if (attacker.card.id === 'calder-unbroken-ember') {
      for (const gu of [...defPlayer.battlefield]) {
        if (getUnitKeywords(defPlayer, gu).has('Guard')) {
          damageUnit(state, defPlayer, gu, 2, player.seatIndex);
        }
      }
      for (const glm of defPlayer.plots) {
        if (glm && getLandmarkKeywords(glm).has('Guard')) {
          damageLandmark(state, defPlayer, glm, 2, player.seatIndex);
        }
      }
    } else if (attacker.card.id === 'vaelor-frost-bell-remnant') {
      const readyDef = defPlayer.battlefield.find((u) => !u.exhausted);
      if (readyDef) readyDef.exhausted = true;
    } else if (attacker.card.id === 'glasskiln-emberbound') {
      let stripped = false;
      if (match.kind === 'unit' && match.uid) {
        const u = defPlayer.battlefield.find((x) => x.uid === match.uid);
        if (u && u.attachedRelics.length > 0) {
          discardRelic(defPlayer, u.attachedRelics.pop()!);
          stripped = true;
        }
      } else if (match.kind === 'landmark' && match.uid) {
        const lm = defPlayer.plots.find((x) => x?.uid === match.uid);
        if (lm && lm.attachedRelics.length > 0) {
          discardRelic(defPlayer, lm.attachedRelics.pop()!);
          stripped = true;
        }
      }
      if (!stripped) damageHearth(state, defPlayer, 1, player.seatIndex, 'Glasskiln Emberbound splash');
    } else if (attacker.card.id === 'kestrel-sun-hawk' && defPlayer.wardSlot) {
      if (!defPlayer.wardSlot.peekedBySeats.includes(player.seatIndex)) {
        defPlayer.wardSlot.peekedBySeats.push(player.seatIndex);
      }
      if (player.currentEmber >= 1) {
        state.pendingPrompt = {
          kind: 'kestrel_disarm',
          attackerSeat: player.seatIndex,
          defenderSeat: defPlayer.seatIndex,
          wardCard: defPlayer.wardSlot.card,
          combat,
        };
        return { ok: true };
      }
    }

    proceedCombatAfterKestrel(state, combat);
    return { ok: true };
  }

  if (action.type === 'ACTIVATE_ABILITY') {
    if (action.sourceKind === 'haven') {
      const prot = player.protagonist;
      if (prot.zone !== 'haven' || prot.exhausted) return { ok: false, error: 'Haven Protagonist unavailable.' };
      const pid = prot.card.id;

      if (pid === 'solenne-wind-rider') {
        const u = player.battlefield.find((x) => x.uid === action.target?.uid) ?? player.battlefield[0];
        if (!u) return { ok: false, error: 'No friendly Unit to buff.' };
        prot.exhausted = true;
        if (state.bellHolderSeat === player.seatIndex) u.tempKeywords.push('Airborne');
        u.tempPower += 1;
        addLog(state, 'action', `Solenne (Haven) grants ${u.card.name} +1 Power${state.bellHolderSeat === player.seatIndex ? ' & Airborne' : ''}.`, player.seatIndex);
      } else if (pid === 'kethra-kilnspire-factor') {
        const lm = player.plots.find((p) => p && (p.uid === action.target?.uid || true));
        if (!lm) return { ok: false, error: 'No friendly Landmark to strain.' };
        prot.exhausted = true;
        damageLandmark(state, player, lm, 1, player.seatIndex);
        player.discounts.nextLandmarkOrRelicOrOverbuild += 1;
        addLog(state, 'action', `Kethra (Haven) strains ${lm.card.name}: next Landmark/Relic/Overbuild -1 Ember.`, player.seatIndex);
      } else if (pid === 'orrin-ash-boughs') {
        if (player.currentEmber < 1) return { ok: false, error: 'Need 1 Ember.' };
        const lm = player.plots.find((p) => p !== null);
        const u = player.battlefield.find((x) => !x.rootCounter) ?? player.battlefield[0];
        if (!lm && !u) return { ok: false, error: 'No valid target.' };
        player.currentEmber -= 1;
        prot.exhausted = true;
        if (lm) repairLandmark(state, player, lm, 1);
        if (u && !u.rootCounter) u.rootCounter = true;
        addLog(state, 'action', `Orrin (Haven) tends the grove (+1 Repair & Root counter).`, player.seatIndex);
      } else if (pid === 'nimu-moth-singer') {
        const lm = player.plots.find((p) => p !== null);
        const target = lm ?? player.battlefield[0];
        if (!target) return { ok: false, error: 'No permanent for Ink counter.' };
        prot.exhausted = true;
        addInkToPermanent(state, player, target, 1, Boolean(lm));
        addLog(state, 'action', `Nimu (Haven) places 1 Ink counter on ${target.card.name}.`, player.seatIndex);
      } else if (pid === 'tomas-hearth-keep') {
        prot.exhausted = true;
        const hurt = player.battlefield.find((u) => u.damage > 0);
        if (hurt) mendUnit(player, hurt, 1);
        else if (hasGuardPermanent(player)) repairHearth(player, 1);
        addLog(state, 'action', `Tomas (Haven) tends the hearth.`, player.seatIndex);
      } else if (pid === 'the-pale-cartographer') {
        prot.exhausted = true;
        player.discounts.nextWard += 1;
        addLog(state, 'action', `The Pale Cartographer (Haven) discounts your next Ward by 1 Ember.`, player.seatIndex);
      }
      advanceActiveSeat(state);
      return { ok: true };
    }

    if (action.sourceKind === 'landmark' && action.sourceUid) {
      const lm = player.plots.find((p) => p?.uid === action.sourceUid);
      if (!lm || lm.exhausted || lm.frozenRounds > 0) return { ok: false, error: 'Landmark unavailable.' };
      const lid = lm.card.id;

      // Relic actions on this landmark (e.g. Sun-Orrery, Brass Chronicle, Guest Ledger)
      if (action.relicUid) {
        const rel = lm.attachedRelics.find((r) => r.uid === action.relicUid);
        if (!rel || rel.exhausted) return { ok: false, error: 'Relic unavailable.' };
        if (rel.card.id === 'guildhall-sun-orrery') {
          if (!spendInkFromPlayer(state, player, 3, lm.uid)) return { ok: false, error: 'Need 3 Ink.' };
          lm.exhausted = true;
          addProsperity(state, player, 2, 'active', 'The Guildhall Sun-Orrery');
        } else if (rel.card.id === 'brass-chronicle-of-kilnspire') {
          rel.exhausted = true;
          const top3 = player.deck.splice(0, 3);
          if (top3.length > 0) {
            player.hand.push(top3.shift()!);
            player.cardsDrawn += 1;
            player.deck.push(...top3);
          }
          addLog(state, 'action', `Brass Chronicle draws 1 of top 3 cards.`, player.seatIndex);
        }
        if (!isGameOver(state)) advanceActiveSeat(state);
        return { ok: true };
      }

      if (lid === 'fdn-cliffside-glider-spar') {
        const u = player.battlefield.find((x) => x.uid === action.target?.uid) ?? player.battlefield[0];
        if (!u || player.currentEmber < 1) return { ok: false, error: 'Need 1 Ember and a friendly Unit.' };
        player.currentEmber -= 1;
        lm.exhausted = true;
        u.tempKeywords.push('Airborne');
      } else if (lid === 'fdn-open-pit-slag-kiln') {
        lm.exhausted = true;
        damageLandmark(state, player, lm, 1, player.seatIndex);
        player.discounts.nextUnitOrRelic += 1;
        addLog(state, 'action', `Open Slag Kiln strains 1 dmg for -1 Ember discount.`, player.seatIndex);
      } else if (lid === 'fdn-fog-bell-waypost') {
        lm.exhausted = true;
        if (player.wardSlot) autoScryOne(state, player);
        else player.discounts.nextWard += 1;
      } else if (lid === 'fdn-winter-clover-terrace') {
        if (player.currentEmber < 1) return { ok: false, error: 'Need 1 Ember.' };
        player.currentEmber -= 1;
        lm.exhausted = true;
        const hurtU = player.battlefield.find((u) => u.damage > 0);
        if (hurtU) mendUnit(player, hurtU, 2);
      } else if (lid === 'fdn-bell-court-scriptorium') {
        if (!spendInkFromPlayer(state, player, 2, lm.uid)) return { ok: false, error: 'Need [Ink 2].' };
        lm.exhausted = true;
        drawCards(state, player, 1);
      } else if (lid === 'fdn-crossroads-supply-depot' || lid === 'cb-waystation-trading-post') {
        if (player.currentEmber < 2) return { ok: false, error: 'Need 2 Ember.' };
        player.currentEmber -= 2;
        lm.exhausted = true;
        drawCards(state, player, 1);
        if (lid === 'cb-waystation-trading-post' && player.hand.length > 0) {
          player.discard.push(player.hand.pop()!);
        }
      } else if (lid === 'salt-rim-drift-market') {
        lm.exhausted = true;
        player.discounts.nextOverbuildExtra += 1;
        addLog(state, 'action', `Salt-Rim Drift Market grants -1 extra Overbuild discount.`, player.seatIndex);
      } else if (lid === 'cb-towering-brass-blast-kiln') {
        const u = player.battlefield[0];
        if (!u) return { ok: false, error: 'No friendly Unit.' };
        lm.exhausted = true;
        damageLandmark(state, player, lm, 1, player.seatIndex);
        u.tempPower += 2;
        u.tempKeywords.push('Swift');
        u.exhausted = false;
      } else if (lid === 'cb-sun-sap-greenhouse') {
        const u = player.battlefield.find((x) => x.card.typeLine.includes('Creature') || x.card.typeLine.includes('Spirit'));
        if (!u || player.currentEmber < 1) return { ok: false, error: 'Need 1 Ember & Creature/Spirit.' };
        player.currentEmber -= 1;
        lm.exhausted = true;
        u.plusOneCounters += 1;
      } else if (lid === 'cb-illuminated-script-vault') {
        if (!spendInkFromPlayer(state, player, 2, lm.uid)) return { ok: false, error: 'Need [Ink 2].' };
        lm.exhausted = true;
        spawnUnit(state, player, getAnyCardById('token-inkwrought-stag'), { grantSwift: true });
      } else if (lid === 'cb-living-monument-of-the-founders') {
        lm.exhausted = true;
        for (const other of player.plots) {
          if (other && other.uid !== lm.uid) other.indestructibleFromSpellsUntilDusk = true;
        }
      } else {
        return { ok: false, error: 'No activated ability on this Landmark.' };
      }
      if (!isGameOver(state)) advanceActiveSeat(state);
      return { ok: true };
    }

    if (action.sourceKind === 'unit' && action.sourceUid) {
      const u = player.battlefield.find((x) => x.uid === action.sourceUid);
      if (!u || u.exhausted) return { ok: false, error: 'Unit unavailable.' };
      const uidCard = u.card.id;

      if (uidCard === 'halima-glasswright') {
        u.exhausted = true;
        fireEnemyDamagePing(state, player, player.selfLandmarkDamagedThisRound ? 2 : 1, action.target);
      } else if (uidCard === 'aurelia-first-scribe') {
        if (!spendInkFromPlayer(state, player, 3, u.uid)) return { ok: false, error: 'Need [Ink 3].' };
        drawCards(state, player, 1);
        const hurtLm = player.plots.find((p) => p && p.damage > 0);
        if (hurtLm) repairLandmark(state, player, hurtLm, 2);
        addProsperity(state, player, 2, 'active', 'Aurelia, First Scribe');
      } else if (uidCard === 'nimu-moth-singer') {
        if (!spendInkFromPlayer(state, player, 2, u.uid)) return { ok: false, error: 'Need [Ink 2].' };
        const opp = state.players.find((p) => !p.eliminated && p.seatIndex !== player.seatIndex);
        const targetU = opp?.battlefield.find((x) => x.card.rarity !== 'mythic' && !x.exhausted);
        if (targetU) {
          targetU.exhausted = true;
          targetU.tempPower = 0;
          targetU.tempKeywords = [];
        }
      } else if (uidCard === 'sora-sun-ink-cartographer') {
        if (!spendInkFromPlayer(state, player, 2)) return { ok: false, error: 'Need [Ink 2].' };
        const targetU = player.battlefield.find((x) => x.uid === action.target?.uid) ?? player.battlefield[0];
        if (targetU) {
          targetU.tempKeywords.push('Airborne');
          targetU.tempPower += 2;
        }
      } else if (uidCard === 'vessil-salt-glass-broker') {
        if (player.currentEmber < 1) return { ok: false, error: 'Need 1 Ember.' };
        player.currentEmber -= 1;
        u.exhausted = true;
        if (state.players.some((o) => !o.eliminated && o.prosperity > player.prosperity)) {
          drawCards(state, player, 1);
        }
      } else {
        return { ok: false, error: 'No activated ability on this Unit.' };
      }
      if (!isGameOver(state)) advanceActiveSeat(state);
      return { ok: true };
    }
  }

  return { ok: false, error: 'Unsupported action.' };
}

export function applyPromptResponse(
  state: MatchState,
  response: PromptResponse,
): { ok: boolean; error?: string } {
  const prompt = state.pendingPrompt;
  if (!prompt || prompt.kind !== response.kind) {
    return { ok: false, error: 'Prompt mismatch.' };
  }

  state.pendingPrompt = null;

  if (prompt.kind === 'kestrel_disarm' && response.kind === 'kestrel_disarm') {
    const atkPlayer = state.players[prompt.attackerSeat];
    const defPlayer = state.players[prompt.defenderSeat];
    if (response.disarm && atkPlayer.currentEmber >= 1 && defPlayer.wardSlot) {
      atkPlayer.currentEmber -= 1;
      defPlayer.discard.push(defPlayer.wardSlot.card);
      defPlayer.wardSlot = null;
      addLog(state, 'ward', `Kestrel disarms & discards ${defPlayer.name}'s Ward Tactic!`, atkPlayer.seatIndex);
    }
    proceedCombatAfterKestrel(state, prompt.combat);
    return { ok: true };
  }

  if (prompt.kind === 'ward_redirect' && response.kind === 'ward_redirect') {
    const nextCombat: CombatContext = {
      ...prompt.combat,
      defenderSeat: response.target.seat,
      targetKind: response.target.kind,
      targetUid: response.target.uid,
    };
    addLog(state, 'ward', `Counterfeit Wax & Mistlure redirects the attack!`, prompt.defenderSeat);
    finalizeCombat(state, nextCombat);
    if (!isGameOver(state)) advanceActiveSeat(state);
    return { ok: true };
  }

  if (prompt.kind === 'intercept' && response.kind === 'intercept') {
    const combat: CombatContext = {
      ...prompt.combat,
      interceptedByUid: response.interceptorUid ?? undefined,
    };
    finalizeCombat(state, combat);
    if (!isGameOver(state)) advanceActiveSeat(state);
    return { ok: true };
  }

  return { ok: true };
}
