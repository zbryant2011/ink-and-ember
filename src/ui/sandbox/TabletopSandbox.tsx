import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getCardCategory,
  getEmberCost,
  type CardDefinition,
  type CardFrameTreatment,
} from '../../data/types';
import { getEffectivePlayCost, getLegalAttackTargets } from '../../game/matchEngine';
import { useMatchStore } from '../../state/matchStore';
import { BinderCardCanvas } from '../BinderCardCanvas';
import { PlayerBoardPanel } from './PlayerBoardPanel';
import { SandboxSetupModal } from './SandboxSetupModal';
import './sandbox.css';

export function TabletopSandbox() {
  const match = useMatchStore((s) => s.match);
  const setupOpen = useMatchStore((s) => s.setupOpen);
  const lastError = useMatchStore((s) => s.lastError);
  const aiPacing = useMatchStore((s) => s.aiPacing);
  const lastSeatSetup = useMatchStore((s) => s.lastSeatSetup);
  const lastOptions = useMatchStore((s) => s.lastOptions);

  const closeSandbox = useMatchStore((s) => s.closeSandbox);
  const setSetupOpen = useMatchStore((s) => s.setSetupOpen);
  const setAiPacing = useMatchStore((s) => s.setAiPacing);
  const startNewMatch = useMatchStore((s) => s.startNewMatch);
  const rematch = useMatchStore((s) => s.rematch);
  const dispatchAction = useMatchStore((s) => s.dispatchAction);
  const answerPrompt = useMatchStore((s) => s.answerPrompt);
  const stepAiTurn = useMatchStore((s) => s.stepAiTurn);
  const simulateFullRound = useMatchStore((s) => s.simulateFullRound);
  const simulateMatchToCompletion = useMatchStore((s) => s.simulateMatchToCompletion);
  const clearError = useMatchStore((s) => s.clearError);

  const [inspectedCard, setInspectedCard] = useState<CardDefinition | null>(null);
  const [inspectorTreatment, setInspectorTreatment] = useState<CardFrameTreatment>('standard');
  const [inspectorFoil, setInspectorFoil] = useState(false);
  const [selectedHandIdx, setSelectedHandIdx] = useState<number | null>(null);
  const [pendingLandmarkIdx, setPendingLandmarkIdx] = useState<number | null>(null);
  const [selectedAttackerUid, setSelectedAttackerUid] = useState<string | null>(null);
  const [mulliganSelected, setMulliganSelected] = useState<number[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Determine which seat the bottom view displays (active human seat, or Seat 0)
  const viewerSeat = useMemo(() => {
    if (!match) return 0;
    if (match.phase === 'MULLIGAN') {
      const pendingHuman = match.players.find((p) => p.controller === 'human' && !p.mulliganDone);
      if (pendingHuman) return pendingHuman.seatIndex;
    }
    if (match.pendingPrompt) {
      const p = match.pendingPrompt;
      const pSeat =
        p.kind === 'intercept' || p.kind === 'ward_redirect'
          ? p.defenderSeat
          : p.kind === 'kestrel_disarm'
            ? p.attackerSeat
            : p.seat;
      if (match.players[pSeat]?.controller === 'human') return pSeat;
    }
    const active = match.players[match.activeSeat];
    if (active?.controller === 'human' && !active.eliminated) return active.seatIndex;
    const firstHuman = match.players.find((p) => p.controller === 'human' && !p.eliminated);
    return firstHuman ? firstHuman.seatIndex : 0;
  }, [match]);

  // Auto-select first card on match start
  useEffect(() => {
    if (match && !inspectedCard) {
      setInspectedCard(match.players[viewerSeat]?.protagonist.card ?? null);
    }
  }, [match, inspectedCard, viewerSeat]);

  // Reset treatment toggle when inspecting a card without that treatment
  useEffect(() => {
    if (!inspectedCard) return;
    if (
      (inspectorTreatment === 'hero' && !inspectedCard.heroArtId) ||
      (inspectorTreatment === 'showcase' && !inspectedCard.supportsShowcase) ||
      (inspectorTreatment === 'borderless' && !inspectedCard.supportsBorderless)
    ) {
      setInspectorTreatment('standard');
    }
  }, [inspectedCard, inspectorTreatment]);

  // Clear targeting selections when active seat or phase changes
  useEffect(() => {
    setSelectedAttackerUid(null);
    setPendingLandmarkIdx(null);
    setSelectedHandIdx(null);
    setMulliganSelected([]);
  }, [match?.activeSeat, match?.phase, match?.round]);

  // Scroll log to bottom as actions resolve
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end' });
  }, [match?.log.length]);

  // Auto / Fast AI stepping
  useEffect(() => {
    if (!match || setupOpen || match.phase === 'GAME_OVER' || aiPacing === 'manual') return;

    const shouldAiAct = (() => {
      if (match.pendingPrompt) {
        const p = match.pendingPrompt;
        const pSeat =
          p.kind === 'intercept' || p.kind === 'ward_redirect'
            ? p.defenderSeat
            : p.kind === 'kestrel_disarm'
              ? p.attackerSeat
              : p.seat;
        return match.players[pSeat]?.controller === 'ai';
      }
      if (match.phase === 'MULLIGAN') {
        return match.players.some((p) => p.controller === 'ai' && !p.mulliganDone);
      }
      if (match.phase === 'ACTION') {
        return match.players[match.activeSeat]?.controller === 'ai';
      }
      return false;
    })();

    if (!shouldAiAct) return;
    const delayMs = aiPacing === 'fast' ? 110 : 520;
    const timer = window.setTimeout(() => {
      stepAiTurn();
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [match, setupOpen, aiPacing, stepAiTurn]);

  const humanPlayer = match?.players[viewerSeat] ?? null;
  const opponents = useMemo(
    () => (match ? match.players.filter((p) => p.seatIndex !== viewerSeat) : []),
    [match, viewerSeat],
  );

  const pendingLandmarkCard =
    humanPlayer && pendingLandmarkIdx !== null ? humanPlayer.hand[pendingLandmarkIdx] ?? null : null;

  const legalTargets = useMemo(() => {
    if (!match || !selectedAttackerUid || match.phase !== 'ACTION') return [];
    return getLegalAttackTargets(match, viewerSeat, selectedAttackerUid);
  }, [match, selectedAttackerUid, viewerSeat]);

  const isHumanActionTurn = Boolean(
    match &&
      humanPlayer &&
      match.phase === 'ACTION' &&
      match.activeSeat === viewerSeat &&
      humanPlayer.controller === 'human' &&
      !match.pendingPrompt,
  );

  const pendingHumanMulligan =
    match &&
    match.phase === 'MULLIGAN' &&
    humanPlayer &&
    humanPlayer.controller === 'human' &&
    !humanPlayer.mulliganDone;

  const activeHumanPrompt = useMemo(() => {
    if (!match?.pendingPrompt) return null;
    const p = match.pendingPrompt;
    const owner =
      p.kind === 'intercept' || p.kind === 'ward_redirect'
        ? p.defenderSeat
        : p.kind === 'kestrel_disarm'
          ? p.attackerSeat
          : p.seat;
    return match.players[owner]?.controller === 'human' ? p : null;
  }, [match]);

  const handleCancelSelection = () => {
    setPendingLandmarkIdx(null);
    setSelectedAttackerUid(null);
    setSelectedHandIdx(null);
  };

  return (
    <div className="sandbox-overlay" aria-label="Frontier Tabletop Rules Sandbox">
      {/* Top Bar */}
      <header className="sb-topbar">
        <div className="sb-topbar-left">
          <button
            id="btn-sandbox-exit"
            type="button"
            className="sb-btn"
            onClick={closeSandbox}
          >
            ← Pack Table
          </button>
          <div className="sb-title-block">
            <h1 className="sb-title">Frontier Sandbox</h1>
            <span className="sb-subtitle">2–4p Rules &amp; Pacing Playtest</span>
          </div>
        </div>

        {match && (
          <div className="sb-topbar-center">
            <span className="sb-pill is-phase" id="sb-round-phase">
              R{match.round} · {match.phase}
            </span>
            <span className="sb-pill">
              Active: {match.players[match.activeSeat]?.name ?? '—'}
            </span>
            <span className="sb-pill is-bell" title="Acts first next Dawn">
              🔔 {match.players[match.bellHolderSeat]?.name ?? '—'}
            </span>
            {match.mistTideWeather && (
              <span className="sb-pill is-weather" title={match.mistTideWeather.summary}>
                Mist: {match.mistTideWeather.name}
              </span>
            )}
          </div>
        )}

        <div className="sb-topbar-right">
          <select
            id="sel-ai-pacing"
            className="sb-select"
            value={aiPacing}
            onChange={(e) => setAiPacing(e.target.value as 'auto' | 'fast' | 'manual')}
            aria-label="AI Pacing"
          >
            <option value="auto">AI: Auto</option>
            <option value="fast">AI: Fast</option>
            <option value="manual">AI: Manual</option>
          </select>
          {aiPacing === 'manual' && match && match.phase !== 'GAME_OVER' && (
            <button
              id="btn-sandbox-step-ai"
              type="button"
              className="sb-btn"
              onClick={() => stepAiTurn()}
            >
              Step AI
            </button>
          )}
          <button
            id="btn-sandbox-sim-round"
            type="button"
            className="sb-btn"
            disabled={!match || match.phase === 'GAME_OVER'}
            onClick={simulateFullRound}
          >
            Sim 1 Round
          </button>
          <button
            id="btn-sandbox-sim-end"
            type="button"
            className="sb-btn"
            disabled={!match || match.phase === 'GAME_OVER'}
            onClick={simulateMatchToCompletion}
          >
            Sim to Finish
          </button>
          <button
            id="btn-sandbox-new-match"
            type="button"
            className="sb-btn is-primary"
            onClick={() => setSetupOpen(true)}
          >
            New Match
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="sb-body">
        <main className="sb-arena">
          {lastError && (
            <div className="sb-error-banner" role="alert">
              <span>{lastError}</span>
              <button type="button" className="sb-btn" onClick={clearError}>
                Dismiss
              </button>
            </div>
          )}

          {pendingLandmarkCard && (
            <div className="sb-target-banner">
              <span>
                Select a <strong>District Plot</strong> on your settlement to build{' '}
                <strong>{pendingLandmarkCard.name}</strong> (empty = full cost, occupied ={' '}
                <strong>Overbuild -2 Ember</strong>).
              </span>
              <button type="button" className="sb-btn" onClick={handleCancelSelection}>
                Cancel
              </button>
            </div>
          )}

          {selectedAttackerUid && humanPlayer && (
            <div className="sb-target-banner">
              <span>
                Attacking with{' '}
                <strong>
                  {humanPlayer.battlefield.find((u) => u.uid === selectedAttackerUid)?.card.name}
                </strong>{' '}
                — click a glowing rival Unit, Landmark, or Hearth ({legalTargets.length} legal targets).
              </span>
              <button type="button" className="sb-btn" onClick={handleCancelSelection}>
                Cancel
              </button>
            </div>
          )}

          {match && humanPlayer ? (
            <>
              {/* Opponents Grid */}
              <div className={`sb-opponents-grid cols-${Math.min(3, opponents.length)}`}>
                {opponents.map((opp) => (
                  <PlayerBoardPanel
                    key={opp.seatIndex}
                    match={match}
                    player={opp}
                    compact
                    isActiveSeat={match.activeSeat === opp.seatIndex && match.phase === 'ACTION'}
                    isHumanView={false}
                    pendingLandmarkCard={null}
                    selectedAttackerUid={null}
                    legalTargets={legalTargets}
                    onInspectCard={setInspectedCard}
                    onAttackSelectUnit={() => {}}
                    onSelectTarget={(target) => {
                      if (!selectedAttackerUid) return;
                      dispatchAction({
                        type: 'DECLARE_ATTACK',
                        seat: viewerSeat,
                        attackerUid: selectedAttackerUid,
                        target,
                      });
                      setSelectedAttackerUid(null);
                    }}
                    onSelectPlotForLandmark={() => {}}
                    onDeployProtagonist={() => {}}
                    onActivateHaven={() => {}}
                    onActivateLandmark={() => {}}
                    onActivateUnit={() => {}}
                  />
                ))}
              </div>

              {/* Active Human Board */}
              <PlayerBoardPanel
                match={match}
                player={humanPlayer}
                compact={false}
                isActiveSeat={match.activeSeat === humanPlayer.seatIndex && match.phase === 'ACTION'}
                isHumanView={humanPlayer.controller === 'human'}
                pendingLandmarkCard={pendingLandmarkCard}
                selectedAttackerUid={selectedAttackerUid}
                legalTargets={[]}
                onInspectCard={setInspectedCard}
                onAttackSelectUnit={(uid) => {
                  setPendingLandmarkIdx(null);
                  setSelectedAttackerUid((prev) => (prev === uid ? null : uid));
                }}
                onSelectTarget={() => {}}
                onSelectPlotForLandmark={(plotIndex) => {
                  if (pendingLandmarkIdx === null) return;
                  dispatchAction({
                    type: 'PLAY_CARD',
                    seat: viewerSeat,
                    handIndex: pendingLandmarkIdx,
                    plotIndex,
                  });
                  setPendingLandmarkIdx(null);
                }}
                onDeployProtagonist={() =>
                  dispatchAction({ type: 'DEPLOY_PROTAGONIST', seat: viewerSeat })
                }
                onActivateHaven={() =>
                  dispatchAction({
                    type: 'ACTIVATE_ABILITY',
                    seat: viewerSeat,
                    sourceKind: 'haven',
                  })
                }
                onActivateLandmark={(landmarkUid, relicUid) =>
                  dispatchAction({
                    type: 'ACTIVATE_ABILITY',
                    seat: viewerSeat,
                    sourceKind: 'landmark',
                    sourceUid: landmarkUid,
                    relicUid,
                  })
                }
                onActivateUnit={(unitUid) =>
                  dispatchAction({
                    type: 'ACTIVATE_ABILITY',
                    seat: viewerSeat,
                    sourceKind: 'unit',
                    sourceUid: unitUid,
                  })
                }
              />

              {/* Hand Bar */}
              <section className="sb-hand-panel" aria-label="Player Hand">
                <header className="sb-hand-header">
                  <span className="sb-row-label">
                    {humanPlayer.name}&rsquo;s Hand ({humanPlayer.hand.length}) · Ember{' '}
                    {humanPlayer.currentEmber}/{humanPlayer.maxEmber}
                  </span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {isHumanActionTurn && (
                      <button
                        id="btn-claim-bell-pass"
                        type="button"
                        className="sb-btn is-bell-btn"
                        onClick={() =>
                          dispatchAction({ type: 'CLAIM_BELL_PASS', seat: viewerSeat })
                        }
                      >
                        {match.bellClaimedThisRound ? 'Pass Round' : '🔔 Claim Bell & Pass'}
                      </button>
                    )}
                  </div>
                </header>

                <div className="sb-hand-strip">
                  {humanPlayer.hand.map((card, idx) => {
                    const cat = getCardCategory(card);
                    const fullCost = getEffectivePlayCost(humanPlayer, card, { isOverbuild: false });
                    const ovCost =
                      cat === 'Landmark'
                        ? getEffectivePlayCost(humanPlayer, card, { isOverbuild: true })
                        : fullCost;
                    const wardCost =
                      cat === 'Tactic'
                        ? getEffectivePlayCost(humanPlayer, card, { isWard: true })
                        : fullCost;
                    const canPlayNormal = isHumanActionTurn && humanPlayer.currentEmber >= fullCost;
                    const canOverbuild =
                      isHumanActionTurn &&
                      cat === 'Landmark' &&
                      humanPlayer.plots.some(Boolean) &&
                      humanPlayer.currentEmber >= ovCost;
                    const canSetWard =
                      isHumanActionTurn && cat === 'Tactic' && humanPlayer.currentEmber >= wardCost;

                    return (
                      <div
                        key={`${card.id}-${idx}`}
                        className={`sb-hand-card ${selectedHandIdx === idx ? 'is-selected' : ''} ${!canPlayNormal && !canOverbuild && !canSetWard ? 'is-unplayable' : ''}`}
                      >
                        <div
                          className="sb-hand-canvas-wrap"
                          onClick={() => {
                            setInspectedCard(card);
                            setSelectedHandIdx(idx);
                          }}
                        >
                          <BinderCardCanvas
                            card={card}
                            frameTreatment="standard"
                            isGildedFoil={false}
                            width={216}
                            height={302}
                          />
                        </div>
                        <div className="sb-hand-actions">
                          {cat === 'Landmark' ? (
                            <button
                              type="button"
                              className="sb-mini-action"
                              disabled={!canPlayNormal && !canOverbuild}
                              onClick={() => {
                                setSelectedAttackerUid(null);
                                setPendingLandmarkIdx(idx);
                                setInspectedCard(card);
                              }}
                            >
                              {canOverbuild ? `Build / Ov (${ovCost}E)` : `Build (${fullCost}E)`}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="sb-mini-action"
                              disabled={!canPlayNormal}
                              onClick={() =>
                                dispatchAction({
                                  type: 'PLAY_CARD',
                                  seat: viewerSeat,
                                  handIndex: idx,
                                })
                              }
                            >
                              Play ({fullCost}E)
                            </button>
                          )}
                          {cat === 'Tactic' && (
                            <button
                              type="button"
                              className="sb-mini-action"
                              disabled={!canSetWard}
                              onClick={() =>
                                dispatchAction({
                                  type: 'SET_WARD',
                                  seat: viewerSeat,
                                  handIndex: idx,
                                })
                              }
                            >
                              Set Ward ({wardCost}E)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          ) : (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--parchment-dim)' }}>
              Configure a 2–4 player match to begin playtesting.
            </div>
          )}
        </main>

        {/* Right Sidebar: Magnifier + Log */}
        <aside className="sb-sidebar">
          <div className="sb-inspector">
            <span className="sb-row-label">Card Magnifier</span>
            {inspectedCard ? (
              <>
                <div className="sb-inspector-card-box">
                  <BinderCardCanvas
                    card={inspectedCard}
                    frameTreatment={inspectorTreatment}
                    isGildedFoil={inspectorFoil}
                    width={420}
                    height={588}
                  />
                </div>
                <div className="sb-inspector-toggles" role="group" aria-label="Card frame treatment">
                  <button
                    type="button"
                    className={`sb-pill-btn ${inspectorTreatment === 'standard' ? 'is-active' : ''}`}
                    onClick={() => setInspectorTreatment('standard')}
                  >
                    Std
                  </button>
                  {inspectedCard.supportsShowcase && (
                    <button
                      type="button"
                      className={`sb-pill-btn ${inspectorTreatment === 'showcase' ? 'is-active' : ''}`}
                      onClick={() => setInspectorTreatment('showcase')}
                    >
                      Showcase
                    </button>
                  )}
                  {inspectedCard.supportsBorderless && (
                    <button
                      type="button"
                      className={`sb-pill-btn ${inspectorTreatment === 'borderless' ? 'is-active' : ''}`}
                      onClick={() => setInspectorTreatment('borderless')}
                    >
                      Borderless
                    </button>
                  )}
                  {inspectedCard.heroArtId && (
                    <button
                      type="button"
                      className={`sb-pill-btn ${inspectorTreatment === 'hero' ? 'is-active' : ''}`}
                      onClick={() => setInspectorTreatment('hero')}
                    >
                      Hero
                    </button>
                  )}
                  <button
                    type="button"
                    className={`sb-pill-btn ${inspectorFoil ? 'is-active' : ''}`}
                    onClick={() => setInspectorFoil((prev) => !prev)}
                  >
                    Foil
                  </button>
                </div>
                <div className="sb-inspector-detail">
                  <strong>{inspectedCard.name}</strong> ({inspectedCard.domain} · Cost{' '}
                  {getEmberCost(inspectedCard)})
                  {inspectedCard.havenAbilityText && (
                    <div style={{ marginTop: 4 }}>
                      <strong>Haven:</strong> {inspectedCard.havenAbilityText}
                    </div>
                  )}
                  {inspectedCard.battlefieldAbilityText && (
                    <div style={{ marginTop: 3 }}>
                      <strong>Battlefield:</strong> {inspectedCard.battlefieldAbilityText}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ fontSize: '0.78rem', fontStyle: 'italic', opacity: 0.7 }}>
                Click any card, unit, landmark, or hearth to inspect it here.
              </div>
            )}
          </div>

          <div className="sb-log-section">
            <span className="sb-row-label">Match Log &amp; Telemetry</span>
            <div className="sb-log-list" role="log" aria-live="polite">
              {(match?.log ?? []).slice(-60).map((entry) => (
                <div key={entry.id} className={`sb-log-entry tag-${entry.tag}`}>
                  <strong style={{ opacity: 0.72, fontSize: '0.62rem' }}>R{entry.round} </strong>
                  {entry.text}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </aside>
      </div>

      {/* Setup Modal */}
      {setupOpen && (
        <SandboxSetupModal
          initialSeats={lastSeatSetup}
          initialOptions={lastOptions}
          hasExistingMatch={match !== null}
          onStart={(seats, opts) => startNewMatch(seats, opts)}
          onCancel={() => setSetupOpen(false)}
        />
      )}

      {/* Mulligan Modal */}
      {!setupOpen && pendingHumanMulligan && humanPlayer && (
        <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Opening Mulligan">
          <div className="sb-modal">
            <h2>Opening Mulligan — {humanPlayer.name}</h2>
            <p>
              Select any cards to set aside, draw replacements, then shuffle the set-aside cards back into your deck.
            </p>
            <div className="sb-mulligan-grid">
              {humanPlayer.hand.map((card, idx) => {
                const flagged = mulliganSelected.includes(idx);
                return (
                  <button
                    key={`${card.id}-mul-${idx}`}
                    type="button"
                    className={`sb-mulligan-item ${flagged ? 'is-redraw' : ''}`}
                    onClick={() => {
                      setInspectedCard(card);
                      setMulliganSelected((prev) =>
                        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                      );
                    }}
                  >
                    <div className="sb-hand-canvas-wrap">
                      <BinderCardCanvas
                        card={card}
                        frameTreatment="standard"
                        isGildedFoil={false}
                        width={216}
                        height={302}
                      />
                    </div>
                    <span className="sb-kw" style={{ textAlign: 'center' }}>
                      {flagged ? 'Redraw' : 'Keep'}
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                id="btn-mulligan-keep-all"
                type="button"
                className="sb-btn"
                onClick={() =>
                  dispatchAction({
                    type: 'SUBMIT_MULLIGAN',
                    seat: humanPlayer.seatIndex,
                    handIndices: [],
                  })
                }
              >
                Keep All
              </button>
              <button
                id="btn-mulligan-confirm"
                type="button"
                className="sb-btn is-primary"
                onClick={() =>
                  dispatchAction({
                    type: 'SUBMIT_MULLIGAN',
                    seat: humanPlayer.seatIndex,
                    handIndices: mulliganSelected,
                  })
                }
              >
                Confirm Mulligan ({mulliganSelected.length} Redraw)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Combat / Ward Prompt Modal */}
      {!setupOpen && match && activeHumanPrompt && (
        <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Combat Response">
          <div className="sb-modal">
            {activeHumanPrompt.kind === 'intercept' && (
              <>
                <h2>Exhaust-to-Intercept?</h2>
                <p>
                  {match.players[activeHumanPrompt.attackerSeat].name} attacks your{' '}
                  <strong>{activeHumanPrompt.targetKind}</strong>. You may exhaust a Ready Unit to step in front:
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {activeHumanPrompt.candidateUnitUids.map((uid) => {
                    const u = match.players[activeHumanPrompt.defenderSeat].battlefield.find(
                      (x) => x.uid === uid,
                    );
                    if (!u) return null;
                    return (
                      <button
                        key={uid}
                        type="button"
                        className="sb-btn is-primary"
                        onClick={() =>
                          answerPrompt({ kind: 'intercept', interceptorUid: uid })
                        }
                      >
                        Intercept with {u.card.name}
                      </button>
                    );
                  })}
                  <button
                    id="btn-prompt-no-intercept"
                    type="button"
                    className="sb-btn"
                    onClick={() => answerPrompt({ kind: 'intercept', interceptorUid: null })}
                  >
                    No Intercept
                  </button>
                </div>
              </>
            )}

            {activeHumanPrompt.kind === 'kestrel_disarm' && (
              <>
                <h2>Kestrel Peeks at Enemy Ward!</h2>
                <p>
                  Hidden Tactic revealed: <strong>{activeHumanPrompt.wardCard.name}</strong>. Spend{' '}
                  <strong>1 Ember</strong> to disarm and discard it?
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="sb-btn is-primary"
                    onClick={() => answerPrompt({ kind: 'kestrel_disarm', disarm: true })}
                  >
                    Pay 1 Ember &amp; Disarm
                  </button>
                  <button
                    type="button"
                    className="sb-btn"
                    onClick={() => answerPrompt({ kind: 'kestrel_disarm', disarm: false })}
                  >
                    Leave Armed
                  </button>
                </div>
              </>
            )}

            {activeHumanPrompt.kind === 'ward_redirect' && (
              <>
                <h2>Counterfeit Wax &amp; Mistlure!</h2>
                <p>Redirect the incoming attack to another valid Unit or Landmark at the table:</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {activeHumanPrompt.validTargets.map((t) => (
                    <button
                      key={`${t.seat}-${t.uid}`}
                      type="button"
                      className="sb-btn is-primary"
                      onClick={() =>
                        answerPrompt({
                          kind: 'ward_redirect',
                          target: { kind: t.kind, seat: t.seat, uid: t.uid },
                        })
                      }
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Victory & Pacing Telemetry Overlay */}
      {!setupOpen && match && match.phase === 'GAME_OVER' && match.winnerSeat !== null && (
        <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Match Results">
          <div className="sb-modal">
            <h2>
              Match Complete — {match.players[match.winnerSeat].name} Wins!
            </h2>
            <p>
              Victory via{' '}
              <strong>
                {match.victoryReason === 'PROSPERITY'
                  ? 'Frontier Prosperity (20+ ✦)'
                  : 'Hearth Collapse (0 Stability)'}
              </strong>{' '}
              in <strong>{match.round} Rounds</strong>.
            </p>

            <table className="sb-telemetry-table">
              <thead>
                <tr>
                  <th>Seat / Deck</th>
                  <th>Prosperity</th>
                  <th>Passive ✦</th>
                  <th>Active / Spoils</th>
                  <th>Hearth HP</th>
                  <th>Overbuilds</th>
                  <th>Draws</th>
                </tr>
              </thead>
              <tbody>
                {match.players.map((p) => (
                  <tr
                    key={p.seatIndex}
                    className={p.seatIndex === match.winnerSeat ? 'is-winner' : ''}
                  >
                    <td>
                      {p.name}
                      <br />
                      <small style={{ opacity: 0.72 }}>{p.deckLabel}</small>
                    </td>
                    <td>{p.prosperity}</td>
                    <td>{p.passiveProsperityEarned}</td>
                    <td>{p.activeProsperityEarned}</td>
                    <td>
                      {p.hearth.stability}/{p.hearth.maxStability}
                    </td>
                    <td>{p.overbuildsPerformed}</td>
                    <td>{p.cardsDrawn}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                id="btn-victory-setup"
                type="button"
                className="sb-btn"
                onClick={() => setSetupOpen(true)}
              >
                Reconfigure Decks
              </button>
              <button
                id="btn-victory-rematch"
                type="button"
                className="sb-btn is-primary"
                onClick={rematch}
              >
                Rematch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
