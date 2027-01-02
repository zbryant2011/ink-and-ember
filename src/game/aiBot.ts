import { getCardCategory, getEmberCost } from '../data/types';
import {
  getEffectiveLandmarkDurability,
  getEffectivePlayCost,
  getEffectiveUnitPower,
  getEffectiveUnitResolve,
  getLandmarkProsperity,
  getLegalAttackTargets,
  getTotalInkOnPlayer,
} from './matchEngine';
import type {
  MatchAction,
  MatchState,
  PendingPrompt,
  PlayerState,
  PromptResponse,
} from './matchTypes';

export function chooseAiMulligan(player: PlayerState): number[] {
  const indices: number[] = [];
  let keptFourPlus = 0;
  player.hand.forEach((card, idx) => {
    const cost = getEmberCost(card);
    if (cost >= 5) {
      indices.push(idx);
    } else if (cost === 4) {
      if (keptFourPlus >= 1) indices.push(idx);
      else keptFourPlus += 1;
    }
  });
  return indices;
}

export function chooseAiPromptResponse(state: MatchState, prompt: PendingPrompt): PromptResponse {
  if (prompt.kind === 'kestrel_disarm') {
    const atk = state.players[prompt.attackerSeat];
    return { kind: 'kestrel_disarm', disarm: atk.currentEmber >= 1 };
  }

  if (prompt.kind === 'ward_redirect') {
    // Prefer redirecting to another player's unit or landmark (especially in 3-4p!)
    const nonDefender = prompt.validTargets.filter((t) => t.seat !== prompt.defenderSeat);
    const chosen = nonDefender[0] ?? prompt.validTargets[0];
    return {
      kind: 'ward_redirect',
      target: { kind: chosen.kind, seat: chosen.seat, uid: chosen.uid },
    };
  }

  if (prompt.kind === 'intercept') {
    const defender = state.players[prompt.defenderSeat];
    const attacker = state.players[prompt.attackerSeat]?.battlefield.find(
      (u) => u.uid === prompt.attackerUid,
    );
    if (!attacker || prompt.candidateUnitUids.length === 0) {
      return { kind: 'intercept', interceptorUid: null };
    }
    const atkPow = getEffectiveUnitPower(state, state.players[prompt.attackerSeat], attacker);
    const atkRem =
      getEffectiveUnitResolve(state.players[prompt.attackerSeat], attacker) - attacker.damage;

    const desperate =
      prompt.targetKind === 'hearth' && (defender.hearth.stability <= 8 || atkPow >= defender.hearth.stability);
    const protectHighProsperity =
      prompt.targetKind === 'landmark' &&
      Boolean(
        defender.plots.find(
          (p) => p !== null && p.uid === prompt.targetUid && (p.card.prosperity ?? 0) >= 2,
        ),
      );

    let bestUid: string | null = null;
    let bestScore = desperate ? -999 : protectHighProsperity ? -2 : 0;

    for (const uid of prompt.candidateUnitUids) {
      const u = defender.battlefield.find((x) => x.uid === uid);
      if (!u) continue;
      const uPow = getEffectiveUnitPower(state, defender, u, true);
      const uRem = getEffectiveUnitResolve(defender, u, true) - u.damage;
      const killsAtk = uPow >= atkRem;
      const survives = uRem > atkPow;
      let score = 0;
      if (killsAtk && survives) score = 10;
      else if (killsAtk) score = 5;
      else if (survives) score = 3;
      else if (u.card.id === 'cb-bog-wisp-decoy') score = 4;
      else if (desperate) score = 1;
      else score = -3;

      if (u.isProtagonist && !survives && !desperate) score -= 6;
      if (score > bestScore) {
        bestScore = score;
        bestUid = uid;
      }
    }
    return { kind: 'intercept', interceptorUid: bestUid };
  }

  return { kind: 'top_cards', pickIndex: 0, keepOnTop: true };
}

export function chooseAiAction(state: MatchState, seat: number): MatchAction {
  const player = state.players[seat];
  if (!player || player.eliminated || player.passedThisRound) {
    return { type: 'CLAIM_BELL_PASS', seat };
  }

  // 1. Check lethal Hearth attacks or high-value Landmark/Unit attacks
  for (const unit of player.battlefield) {
    if (unit.exhausted) continue;
    const targets = getLegalAttackTargets(state, seat, unit.uid);
    if (targets.length === 0) continue;
    const uPow = getEffectiveUnitPower(state, player, unit);

    // Lethal on Hearth?
    const hearthTarget = targets.find((t) => {
      if (t.kind !== 'hearth') return false;
      const opp = state.players[t.seat];
      return opp.hearth.stability <= uPow;
    });
    if (hearthTarget) {
      return { type: 'DECLARE_ATTACK', seat, attackerUid: unit.uid, target: hearthTarget };
    }

    // Score remaining targets
    let bestTarget = targets[0];
    let bestScore = -100;
    for (const t of targets) {
      const opp = state.players[t.seat];
      let score = 0;
      if (t.kind === 'hearth') {
        score = 6 + (opp.prosperity >= 15 ? 4 : 0);
      } else if (t.kind === 'landmark' && t.uid) {
        const lm = opp.plots.find((p) => p?.uid === t.uid);
        if (lm) {
          const rem = getEffectiveLandmarkDurability(opp, lm) - lm.damage;
          const pips = getLandmarkProsperity(lm);
          score = 4 + pips * 2.5 + (rem <= uPow ? (lm.card.isFoundation ? 2 : 5) : 0);
        }
      } else if (t.kind === 'unit' && t.uid) {
        const tu = opp.battlefield.find((x) => x.uid === t.uid);
        if (tu) {
          const tRem = getEffectiveUnitResolve(opp, tu) - tu.damage;
          const tPow = getEffectiveUnitPower(state, opp, tu);
          const uRem = getEffectiveUnitResolve(player, unit) - unit.damage;
          if (tRem <= uPow && uRem > tPow) score = 7;
          else if (tRem <= uPow) score = 4;
          else score = 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestTarget = t;
      }
    }
    if (bestScore >= 3) {
      return { type: 'DECLARE_ATTACK', seat, attackerUid: unit.uid, target: bestTarget };
    }
  }

  // 2. High-value Ink / Prosperity activated abilities
  for (const lm of player.plots) {
    if (!lm || lm.exhausted || lm.frozenRounds > 0) continue;
    for (const rel of lm.attachedRelics) {
      if (rel.card.id === 'guildhall-sun-orrery' && !rel.exhausted && getTotalInkOnPlayer(player) >= 3) {
        return {
          type: 'ACTIVATE_ABILITY',
          seat,
          sourceKind: 'landmark',
          sourceUid: lm.uid,
          relicUid: rel.uid,
        };
      }
      if (rel.card.id === 'brass-chronicle-of-kilnspire' && !rel.exhausted) {
        return {
          type: 'ACTIVATE_ABILITY',
          seat,
          sourceKind: 'landmark',
          sourceUid: lm.uid,
          relicUid: rel.uid,
        };
      }
    }
    if (lm.card.id === 'fdn-bell-court-scriptorium' && getTotalInkOnPlayer(player) >= 2) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'landmark', sourceUid: lm.uid };
    }
    if (lm.card.id === 'cb-illuminated-script-vault' && getTotalInkOnPlayer(player) >= 2) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'landmark', sourceUid: lm.uid };
    }
    if (lm.card.id === 'fdn-open-pit-slag-kiln' && lm.damage <= 2) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'landmark', sourceUid: lm.uid };
    }
  }

  for (const u of player.battlefield) {
    if (u.exhausted) continue;
    if (u.card.id === 'aurelia-first-scribe' && getTotalInkOnPlayer(player) >= 3) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'unit', sourceUid: u.uid };
    }
    if (u.card.id === 'halima-glasswright') {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'unit', sourceUid: u.uid };
    }
    if (u.card.id === 'vessil-salt-glass-broker' && player.currentEmber >= 1) {
      if (state.players.some((o) => !o.eliminated && o.prosperity > player.prosperity)) {
        return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'unit', sourceUid: u.uid };
      }
    }
  }

  // 3. Play Landmark (prefer Overbuilding Foundation for -2 Ember discount!)
  for (let i = 0; i < player.hand.length; i++) {
    const card = player.hand[i];
    if (getCardCategory(card) !== 'Landmark') continue;

    // Look for an Overbuild upgrade pad (Foundation with lower prosperity, or damaged landmark)
    const upgradePlot = player.plots.findIndex(
      (p) =>
        p !== null &&
        ((p.card.isFoundation && (card.prosperity ?? 0) > (p.card.prosperity ?? 0)) ||
          p.damage >= getEffectiveLandmarkDurability(player, p) - 2),
    );
    const emptyPlot = player.plots.findIndex((p) => p === null);

    if (upgradePlot >= 0) {
      const ovCost = getEffectivePlayCost(player, card, { isOverbuild: true });
      if (player.currentEmber >= ovCost) {
        return { type: 'PLAY_CARD', seat, handIndex: i, plotIndex: upgradePlot };
      }
    }
    if (emptyPlot >= 0) {
      const fullCost = getEffectivePlayCost(player, card, { isOverbuild: false });
      if (player.currentEmber >= fullCost) {
        return { type: 'PLAY_CARD', seat, handIndex: i, plotIndex: emptyPlot };
      }
    }
    // Still Overbuild a Foundation even with same prosperity if hand has Landmark & can afford with discount
    const anyFoundation = player.plots.findIndex((p) => p !== null && p.card.isFoundation);
    if (anyFoundation >= 0 && (card.prosperity ?? 0) >= 1) {
      const ovCost = getEffectivePlayCost(player, card, { isOverbuild: true });
      if (player.currentEmber >= ovCost) {
        return { type: 'PLAY_CARD', seat, handIndex: i, plotIndex: anyFoundation };
      }
    }
  }

  // 4. Play highest-impact affordable card in hand
  let bestCardIdx = -1;
  let bestCardScore = -1;
  let bestMode: 'play' | 'ward' = 'play';
  for (let idx = 0; idx < player.hand.length; idx++) {
    const card = player.hand[idx];
    const cat = getCardCategory(card);
    if (cat === 'Landmark') continue;

    if (cat === 'Tactic' && !player.wardSlot) {
      const wCost = getEffectivePlayCost(player, card, { isWard: true });
      if (player.currentEmber >= wCost) {
        const score = 4 + wCost;
        if (score > bestCardScore) {
          bestCardScore = score;
          bestCardIdx = idx;
          bestMode = 'ward';
        }
      }
    }

    const cost = getEffectivePlayCost(player, card);
    if (player.currentEmber < cost) continue;
    if (
      cat === 'Relic' &&
      player.battlefield.length === 0 &&
      card.id !== 'hearth-keep-guest-ledger' &&
      card.id !== 'guildhall-sun-orrery' &&
      card.id !== 'brass-chronicle-of-kilnspire' &&
      card.id !== 'cb-surveyors-brass-plumb'
    ) {
      continue;
    }

    let score = cost * 2;
    if (cat === 'Unit' || cat === 'Hero') score += 4;
    if (cat === 'Relic') score += 3;
    if (cat === 'Moment' || cat === 'Event') score += 2;
    if (cat === 'Tactic') score += 1;

    if (score > bestCardScore) {
      bestCardScore = score;
      bestCardIdx = idx;
      bestMode = 'play';
    }
  }

  if (bestCardIdx >= 0) {
    if (bestMode === 'ward') {
      return { type: 'SET_WARD', seat, handIndex: bestCardIdx };
    }
    return { type: 'PLAY_CARD', seat, handIndex: bestCardIdx };
  }

  // 5. Deploy Protagonist from Haven if affordable and unlocked
  const prot = player.protagonist;
  if (prot.zone === 'haven' && state.round >= prot.lockedUntilRound) {
    const deployCost = getEmberCost(prot.card) + prot.redeployTax;
    if (player.currentEmber >= deployCost) {
      return { type: 'DEPLOY_PROTAGONIST', seat };
    }
  }

  // 6. Free Haven leadership activation if idle
  if (prot.zone === 'haven' && !prot.exhausted) {
    const pid = prot.card.id;
    if (pid === 'nimu-moth-singer' || pid === 'tomas-hearth-keep' || pid === 'the-pale-cartographer' || pid === 'kethra-kilnspire-factor') {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'haven' };
    }
    if (pid === 'solenne-wind-rider' && player.battlefield.length > 0) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'haven' };
    }
    if (pid === 'orrin-ash-boughs' && player.currentEmber >= 1 && (player.plots.some(Boolean) || player.battlefield.length > 0)) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'haven' };
    }
  }

  // 7. Cheap Landmark draw / utility if Ember remains
  for (const lm of player.plots) {
    if (!lm || lm.exhausted || lm.frozenRounds > 0) continue;
    if (lm.card.id === 'fdn-crossroads-supply-depot' && player.currentEmber >= 2) {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'landmark', sourceUid: lm.uid };
    }
    if (lm.card.id === 'fdn-fog-bell-waypost') {
      return { type: 'ACTIVATE_ABILITY', seat, sourceKind: 'landmark', sourceUid: lm.uid };
    }
  }

  // 8. Claim the Bell & Pass!
  return { type: 'CLAIM_BELL_PASS', seat };
}

export function stepMatchWithAi(state: MatchState): boolean {
  if (state.phase === 'GAME_OVER') return false;

  if (state.pendingPrompt) {
    const p = state.pendingPrompt;
    const ownerSeat =
      p.kind === 'intercept'
        ? p.defenderSeat
        : p.kind === 'ward_redirect'
          ? p.defenderSeat
          : p.kind === 'kestrel_disarm'
            ? p.attackerSeat
            : p.seat;
    if (state.players[ownerSeat]?.controller !== 'ai') return false;
    const resp = chooseAiPromptResponse(state, p);
    return applyAiPrompt(state, resp);
  }

  if (state.phase === 'MULLIGAN') {
    const pendingAi = state.players.find((p) => !p.mulliganDone && p.controller === 'ai');
    if (!pendingAi) return false;
    return applyAiAction(state, {
      type: 'SUBMIT_MULLIGAN',
      seat: pendingAi.seatIndex,
      handIndices: chooseAiMulligan(pendingAi),
    });
  }

  if (state.phase === 'ACTION') {
    const active = state.players[state.activeSeat];
    if (!active || active.controller !== 'ai') return false;
    const action = chooseAiAction(state, active.seatIndex);
    const res = applyAiAction(state, action);
    if (!res) {
      // Safety fallback: never deadlock on an invalid AI move
      return applyAiAction(state, { type: 'CLAIM_BELL_PASS', seat: active.seatIndex });
    }
    return true;
  }

  return false;
}

import { applyAction, applyPromptResponse } from './matchEngine';

function applyAiAction(state: MatchState, action: MatchAction): boolean {
  return applyAction(state, action).ok;
}

function applyAiPrompt(state: MatchState, response: PromptResponse): boolean {
  return applyPromptResponse(state, response).ok;
}
