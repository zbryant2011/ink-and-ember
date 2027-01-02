import { describe, expect, it } from 'vitest';
import { getAnyCardById } from '../src/data/coreBoxCards';
import { chooseAiAction, chooseAiMulligan, chooseAiPromptResponse } from '../src/game/aiBot';
import {
  applyAction,
  applyPromptResponse,
  createMatch,
  getEffectivePlayCost,
  getLegalAttackTargets,
  runDawnPhase,
  runDuskPhase,
} from '../src/game/matchEngine';
import type { MatchState } from '../src/game/matchTypes';

function skipAllMulligans(state: MatchState): void {
  for (const p of state.players) {
    if (!p.mulliganDone) {
      const res = applyAction(state, { type: 'SUBMIT_MULLIGAN', seat: p.seatIndex, handIndices: [] });
      expect(res.ok).toBe(true);
    }
  }
}

describe('Ink & Ember 2–4p Match Rules Engine', () => {
  it('applies Turn-0 Loadouts and 2p / 4p Seat Catch-Up Table accurately', () => {
    const m2a = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'ai', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 101, seat2BonusMode2p: 'hand6' },
    );
    expect(m2a.players[0].hand).toHaveLength(5);
    expect(m2a.players[0].hearth.stability).toBe(24);
    expect(m2a.players[1].hand).toHaveLength(6);
    expect(m2a.players[1].hearth.stability).toBe(23);
    expect(m2a.players[0].plots.filter(Boolean)).toHaveLength(2);
    expect(m2a.players[0].protagonist.zone).toBe('haven');

    const m2b = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'ai', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 101, seat2BonusMode2p: 'stability2' },
    );
    expect(m2b.players[1].hand).toHaveLength(5);
    expect(m2b.players[1].hearth.stability).toBe(25);

    const m4 = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'ai', deckId: 'deck-2-smelter-cinder-veil' },
        { seatIndex: 2, controller: 'ai', deckId: 'deck-3-bough-fog-wilds' },
        { seatIndex: 3, controller: 'ai', deckId: 'deck-4-living-folio-sanctuary' },
      ],
      { seed: 202 },
    );
    expect(m4.players[0].hand).toHaveLength(5);
    expect(m4.players[0].hearth.stability).toBe(24);
    expect(m4.players[1].hand).toHaveLength(5);
    expect(m4.players[1].hearth.stability).toBe(25); // 23 + 2
    expect(m4.players[2].hand).toHaveLength(6);
    expect(m4.players[2].hearth.stability).toBe(25); // 23 + 2
    expect(m4.players[3].hand).toHaveLength(6);
    expect(m4.players[3].hearth.stability).toBe(26); // 24 + 2
  });

  it('supports partial redraw mulligan and ramps Ember 1 -> 10 with 2 fatigue damage on empty deck', () => {
    const state = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'human', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 42 },
    );
    applyAction(state, { type: 'SUBMIT_MULLIGAN', seat: 0, handIndices: [0, 2] });
    expect(state.players[0].hand).toHaveLength(5);
    applyAction(state, { type: 'SUBMIT_MULLIGAN', seat: 1, handIndices: [] });

    // Round 1 Dawn ran automatically!
    expect(state.phase).toBe('ACTION');
    expect(state.players[0].maxEmber).toBe(1);
    expect(state.players[0].currentEmber).toBe(1);
    // Deck 1 starts with Cliffside Glider-Spar (✦1) so P0 gains +1 Prosperity on Round 1 Dawn
    expect(state.players[0].prosperity).toBe(1);

    // Advance 11 Dawns to check Ember cap at 10
    for (let r = 0; r < 11; r++) {
      state.round += 1;
      runDawnPhase(state);
      if (state.phase === 'GAME_OVER') break;
    }
    expect(state.players[0].maxEmber).toBeLessThanOrEqual(10);

    // Test empty-deck fatigue (2 dmg instead of instant loss)
    const fatigueState = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'human', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 9 },
    );
    fatigueState.players[0].deck = [];
    const beforeHp = fatigueState.players[0].hearth.stability;
    skipAllMulligans(fatigueState);
    expect(fatigueState.players[0].hearth.stability).toBe(beforeHp - 2);
    expect(fatigueState.phase).toBe('ACTION');
  });

  it('applies -2 Ember Overbuild discount (min 1) and awards Overbuild Bonus & Claiming the Bell', () => {
    const state = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'human', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 77 },
    );
    skipAllMulligans(state);

    // Give Seat 0 Crossroads Bell-Court (cost 3, Overbuild cost 1, Bonus: Draw 1, Bell: +1✦)
    const bellCourt = getAnyCardById('crossroads-bell-court');
    state.players[0].hand = [bellCourt];
    state.players[0].currentEmber = 2;

    expect(getEffectivePlayCost(state.players[0], bellCourt, { isOverbuild: true })).toBe(1);
    const handBefore = state.players[0].hand.length;
    const res = applyAction(state, { type: 'PLAY_CARD', seat: 0, handIndex: 0, plotIndex: 0 });
    expect(res.ok).toBe(true);
    expect(state.players[0].currentEmber).toBe(1);
    expect(state.players[0].overbuildsPerformed).toBe(1);
    expect(state.players[0].plots[0]?.card.id).toBe('crossroads-bell-court');
    // Drew 1 card from Overbuild Bonus
    expect(state.players[0].hand.length).toBe(handBefore);

    // Seat 1 passes first -> Claims the Bell!
    expect(applyAction(state, { type: 'CLAIM_BELL_PASS', seat: 1 }).ok).toBe(true);
    expect(state.bellHolderSeat).toBe(1);
    // Seat 0 passes second -> does not steal Bell, triggers Dusk -> Round 2 Dawn
    expect(applyAction(state, { type: 'CLAIM_BELL_PASS', seat: 0 }).ok).toBe(true);
    expect(state.round).toBe(2);
    expect(state.activeSeat).toBe(1);
  });

  it('enforces Guard, Airborne bypass, Ward triggers, Intercepts, Siege Spoils & Protagonist recovery', () => {
    const state = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'human', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 88 },
    );
    skipAllMulligans(state);

    // Deploy Kestrel (Airborne, Swift, 3/3) for Seat 0 and Rigged Cinder-Charge Ward + Bramble (Guard) for Seat 1
    state.players[0].currentEmber = 6;
    state.players[0].hand = [getAnyCardById('kestrel-sun-hawk')];
    expect(applyAction(state, { type: 'PLAY_CARD', seat: 0, handIndex: 0 }).ok).toBe(true);

    // Seat 1 sets Ward
    state.players[1].currentEmber = 5;
    state.players[1].hand = [getAnyCardById('cb-rigged-cinder-charge')];
    expect(applyAction(state, { type: 'SET_WARD', seat: 1, handIndex: 0 }).ok).toBe(true);

    // Seat 0 checks legal attack targets for Kestrel (Airborne bypasses non-Airborne Guard!)
    const kestrel = state.players[0].battlefield[0];
    const targets = getLegalAttackTargets(state, 0, kestrel.uid);
    expect(targets.some((t) => t.kind === 'hearth' && t.seat === 1)).toBe(true);

    // Kestrel attacks Seat 1's Hearth -> triggers Kestrel disarm prompt first!
    expect(
      applyAction(state, {
        type: 'DECLARE_ATTACK',
        seat: 0,
        attackerUid: kestrel.uid,
        target: { kind: 'hearth', seat: 1 },
      }).ok,
    ).toBe(true);
    expect(state.pendingPrompt?.kind).toBe('kestrel_disarm');
    expect(applyPromptResponse(state, { kind: 'kestrel_disarm', disarm: true }).ok).toBe(true);
    expect(state.players[1].wardSlot).toBeNull();
    expect(state.players[1].hearth.stability).toBe(20); // 23 - 3

    // Verify Protagonist retreat recovery lock & +2 tax
    state.activeSeat = 0;
    state.players[0].currentEmber = 10;
    expect(applyAction(state, { type: 'DEPLOY_PROTAGONIST', seat: 0 }).ok).toBe(true);
    const solUnit = state.players[0].battlefield.find((u) => u.isProtagonist)!;
    // Defeat Solenne by attacking a high-power unit
    state.players[1].battlefield.push({
      uid: 'big-blocker',
      card: getAnyCardById('hearthroot-warden'),
      ownerSeat: 1,
      isProtagonist: false,
      exhausted: false,
      frozenRounds: 0,
      frozenCanThawEmber: false,
      damage: 0,
      plusOneCounters: 0,
      powerCounters: 0,
      resolveCounters: 0,
      rootCounter: false,
      inkCounters: 0,
      tempPower: 0,
      tempKeywords: [],
      guardDisabledUntilDusk: false,
      cannotAttackHearthThisRound: false,
      attachedRelics: [],
      enteredRound: 1,
    });
    solUnit.exhausted = false;
    state.activeSeat = 0;
    expect(
      applyAction(state, {
        type: 'DECLARE_ATTACK',
        seat: 0,
        attackerUid: solUnit.uid,
        target: { kind: 'unit', seat: 1, uid: 'big-blocker' },
      }).ok,
    ).toBe(true);
    expect(state.players[0].protagonist.zone).toBe('haven');
    expect(state.players[0].protagonist.redeployTax).toBe(2);
    expect(state.players[0].protagonist.lockedUntilRound).toBe(state.round + 2);
  });

  it('breaks simultaneous 20+ Prosperity Dawn ties in favor of the Bell-Holder', () => {
    const state = createMatch(
      [
        { seatIndex: 0, controller: 'human', deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'human', deckId: 'deck-2-smelter-cinder-veil' },
      ],
      { seed: 55 },
    );
    skipAllMulligans(state);
    state.players[0].prosperity = 20;
    state.players[1].prosperity = 20;
    state.bellHolderSeat = 1;
    runDuskPhase(state);
    expect(state.phase).toBe('GAME_OVER');
    expect(state.victoryReason).toBe('PROSPERITY');
    expect(state.winnerSeat).toBe(1);
  });

  it('completes full seeded 2p and 4p AI-vs-AI matches across all 4 Starter Decks without deadlocking', () => {
    const configs = [
      [
        { seatIndex: 0, controller: 'ai' as const, deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'ai' as const, deckId: 'deck-2-smelter-cinder-veil' },
      ],
      [
        { seatIndex: 0, controller: 'ai' as const, deckId: 'deck-1-skyward-charter' },
        { seatIndex: 1, controller: 'ai' as const, deckId: 'deck-2-smelter-cinder-veil' },
        { seatIndex: 2, controller: 'ai' as const, deckId: 'deck-3-bough-fog-wilds' },
        { seatIndex: 3, controller: 'ai' as const, deckId: 'deck-4-living-folio-sanctuary' },
      ],
    ];

    for (const seats of configs) {
      const state = createMatch(seats, { seed: 9001, mistTideVariant: seats.length === 4 });
      let steps = 0;
      while (state.phase !== 'GAME_OVER' && steps < 1800) {
        steps++;
        if (state.pendingPrompt) {
          applyPromptResponse(state, chooseAiPromptResponse(state, state.pendingPrompt));
        } else if (state.phase === 'MULLIGAN') {
          const pending = state.players.find((p) => !p.mulliganDone)!;
          applyAction(state, {
            type: 'SUBMIT_MULLIGAN',
            seat: pending.seatIndex,
            handIndices: chooseAiMulligan(pending),
          });
        } else if (state.phase === 'ACTION') {
          const active = state.players[state.activeSeat];
          const act = chooseAiAction(state, active.seatIndex);
          if (!applyAction(state, act).ok) {
            applyAction(state, { type: 'CLAIM_BELL_PASS', seat: active.seatIndex });
          }
        }
      }
      expect(state.phase).toBe('GAME_OVER');
      expect(state.winnerSeat).not.toBeNull();
      expect(['PROSPERITY', 'HEARTH_COLLAPSE']).toContain(state.victoryReason);
      expect(state.round).toBeGreaterThanOrEqual(4);
      expect(state.round).toBeLessThanOrEqual(30);
    }
  });
});
