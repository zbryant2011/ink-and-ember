import { DOMAIN_META, getEmberCost, type CardDefinition } from '../../data/types';
import {
  getEffectiveLandmarkDurability,
  getEffectivePlayCost,
  getEffectiveUnitPower,
  getEffectiveUnitResolve,
  getLandmarkKeywords,
  getLandmarkProsperity,
  getUnitKeywords,
} from '../../game/matchEngine';
import type { MatchState, PlayerState, TargetRef } from '../../game/matchTypes';

interface PlayerBoardPanelProps {
  match: MatchState;
  player: PlayerState;
  compact: boolean;
  isActiveSeat: boolean;
  isHumanView: boolean;
  pendingLandmarkCard: CardDefinition | null;
  selectedAttackerUid: string | null;
  legalTargets: TargetRef[];
  onInspectCard: (card: CardDefinition) => void;
  onAttackSelectUnit: (unitUid: string) => void;
  onSelectTarget: (target: TargetRef) => void;
  onSelectPlotForLandmark: (plotIndex: number) => void;
  onDeployProtagonist: () => void;
  onActivateHaven: () => void;
  onActivateLandmark: (landmarkUid: string, relicUid?: string) => void;
  onActivateUnit: (unitUid: string) => void;
}

const ACTIVATABLE_LANDMARKS = new Set([
  'fdn-cliffside-glider-spar',
  'fdn-open-pit-slag-kiln',
  'fdn-fog-bell-waypost',
  'fdn-winter-clover-terrace',
  'fdn-bell-court-scriptorium',
  'fdn-crossroads-supply-depot',
  'cb-waystation-trading-post',
  'salt-rim-drift-market',
  'cb-towering-brass-blast-kiln',
  'cb-sun-sap-greenhouse',
  'cb-illuminated-script-vault',
  'cb-living-monument-of-the-founders',
]);

const ACTIVATABLE_UNITS = new Set([
  'halima-glasswright',
  'aurelia-first-scribe',
  'nimu-moth-singer',
  'sora-sun-ink-cartographer',
  'vessil-salt-glass-broker',
]);

function isTargetLegal(legal: TargetRef[], kind: TargetRef['kind'], seat: number, uid?: string): boolean {
  return legal.some((t) => t.kind === kind && t.seat === seat && (kind === 'hearth' || t.uid === uid));
}

export function PlayerBoardPanel({
  match,
  player,
  compact,
  isActiveSeat,
  isHumanView,
  pendingLandmarkCard,
  selectedAttackerUid,
  legalTargets,
  onInspectCard,
  onAttackSelectUnit,
  onSelectTarget,
  onSelectPlotForLandmark,
  onDeployProtagonist,
  onActivateHaven,
  onActivateLandmark,
  onActivateUnit,
}: PlayerBoardPanelProps) {
  const isBellHolder = match.bellHolderSeat === player.seatIndex;
  const hearthTargetable = isTargetLegal(legalTargets, 'hearth', player.seatIndex);
  const canActNow =
    isHumanView &&
    match.phase === 'ACTION' &&
    match.activeSeat === player.seatIndex &&
    !match.pendingPrompt;
  const prot = player.protagonist;
  const protDeployCost = getEmberCost(prot.card) + prot.redeployTax;
  const protLocked = match.round < prot.lockedUntilRound;

  return (
    <section
      className={`sb-board ${compact ? 'is-compact' : ''} ${isActiveSeat ? 'is-active-seat' : ''} ${player.eliminated ? 'is-eliminated' : ''}`}
      aria-label={`${player.name} settlement`}
    >
      <header className="sb-board-header">
        <div className="sb-board-identity">
          <span className="sb-seat-name">
            {isBellHolder && <span title="Bell-Court Initiative Holder">🔔 </span>}
            {player.name}
          </span>
          <span className="sb-seat-deck">
            {player.deckLabel} · {player.controller === 'human' ? 'Human' : 'AI'}
          </span>
          {player.passedThisRound && !player.eliminated && (
            <span className="sb-kw">Passed</span>
          )}
          {player.eliminated && <span className="sb-kw">Extinguished</span>}
        </div>

        <div className="sb-stats-strip">
          <button
            type="button"
            className={`sb-stat-chip is-hearth is-clickable ${hearthTargetable ? 'is-targetable' : ''}`}
            onClick={() => {
              if (hearthTargetable) {
                onSelectTarget({ kind: 'hearth', seat: player.seatIndex });
              } else {
                onInspectCard(player.hearth.card);
              }
            }}
            title="Home Hearth Stability (0 = Eliminated)"
          >
            🔥 {player.hearth.stability}/{player.hearth.maxStability}
          </button>
          <span className="sb-stat-chip is-prosperity" title="Frontier Prosperity (20 wins)">
            ✦ {player.prosperity}/20
          </span>
          <span className="sb-stat-chip is-ember" title="Ember Cores (Current / Max)">
            ● {player.currentEmber}/{player.maxEmber}
          </span>
          <span className="sb-stat-chip" title="Hand / Deck / Discard">
            Hand {player.hand.length} · Deck {player.deck.length} · Disc {player.discard.length}
          </span>
        </div>
      </header>

      {/* Settlement Row: Hearth + Haven, 4 District Plots, Ward Slot */}
      <div className="sb-row-label">Settlement Row · 4 District Plots &amp; Ward</div>
      <div className="sb-settlement-row">
        {/* Hearth & Protagonist Haven */}
        <div
          className="sb-slot-card"
          onClick={() => onInspectCard(prot.zone === 'haven' ? prot.card : player.hearth.card)}
          style={{
            borderColor: DOMAIN_META[prot.card.domain].badgeBorder,
          }}
        >
          <div className="sb-slot-title">
            {prot.zone === 'haven' ? prot.card.name : player.hearth.card.name}
          </div>
          <div className="sb-slot-meta">
            <span>{prot.zone === 'haven' ? 'In Haven' : 'Deployed'}</span>
            {prot.zone === 'haven' && prot.redeployTax > 0 && (
              <span>+{prot.redeployTax} Tax</span>
            )}
          </div>
          {canActNow && prot.zone === 'haven' && (
            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <button
                id={`btn-deploy-prot-${player.seatIndex}`}
                type="button"
                className="sb-mini-action"
                disabled={protLocked || player.currentEmber < protDeployCost}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeployProtagonist();
                }}
              >
                {protLocked ? `Lock R${prot.lockedUntilRound}` : `Deploy ${protDeployCost}`}
              </button>
              {!prot.exhausted && (
                <button
                  id={`btn-haven-ability-${player.seatIndex}`}
                  type="button"
                  className="sb-mini-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onActivateHaven();
                  }}
                >
                  Haven
                </button>
              )}
            </div>
          )}
        </div>

        {/* 4 District Plots */}
        {player.plots.map((lm, plotIdx) => {
          const isPlotChoice = isHumanView && canActNow && pendingLandmarkCard !== null;
          if (!lm) {
            const fullCost = pendingLandmarkCard
              ? getEffectivePlayCost(player, pendingLandmarkCard, { isOverbuild: false })
              : 0;
            return (
              <button
                key={`plot-${player.seatIndex}-${plotIdx}`}
                type="button"
                className={`sb-slot-card is-empty ${isPlotChoice ? 'is-targetable' : ''}`}
                disabled={!isPlotChoice}
                onClick={() => isPlotChoice && onSelectPlotForLandmark(plotIdx)}
              >
                <span>Plot {plotIdx + 1}</span>
                {isPlotChoice && (
                  <span style={{ fontSize: '0.56rem', color: '#ffe5a3' }}>
                    Build ({fullCost}E)
                  </span>
                )}
              </button>
            );
          }

          const maxDur = getEffectiveLandmarkDurability(player, lm);
          const curDur = Math.max(0, maxDur - lm.damage);
          const pips = getLandmarkProsperity(lm);
          const kws = Array.from(getLandmarkKeywords(lm));
          const targetable = isTargetLegal(legalTargets, 'landmark', player.seatIndex, lm.uid);
          const ovCost = pendingLandmarkCard
            ? getEffectivePlayCost(player, pendingLandmarkCard, { isOverbuild: true })
            : 0;
          const canActivateLm =
            canActNow &&
            !lm.exhausted &&
            lm.frozenRounds === 0 &&
            ACTIVATABLE_LANDMARKS.has(lm.card.id);
          const activatableRelic = canActNow
            ? lm.attachedRelics.find(
                (r) =>
                  !r.exhausted &&
                  (r.card.id === 'guildhall-sun-orrery' ||
                    r.card.id === 'brass-chronicle-of-kilnspire'),
              )
            : undefined;

          return (
            <div
              key={lm.uid}
              className={`sb-slot-card ${lm.exhausted ? 'is-exhausted' : ''} ${targetable || isPlotChoice ? 'is-targetable' : ''}`}
              style={{ borderTop: `3px solid ${DOMAIN_META[lm.card.domain].paletteAnchor}` }}
              onClick={() => {
                if (isPlotChoice) {
                  onSelectPlotForLandmark(plotIdx);
                } else if (targetable) {
                  onSelectTarget({ kind: 'landmark', seat: player.seatIndex, uid: lm.uid });
                } else {
                  onInspectCard(lm.card);
                }
              }}
            >
              <div className="sb-slot-title">{lm.card.name}</div>
              <div className="sb-kw-row">
                {pips > 0 && <span className="sb-kw">✦{pips}</span>}
                {kws.map((kw) => (
                  <span key={kw} className="sb-kw">
                    {kw}
                  </span>
                ))}
                {lm.inkCounters > 0 && <span className="sb-kw is-ink">Ink {lm.inkCounters}</span>}
                {lm.frozenRounds > 0 && <span className="sb-kw is-frozen">Frozen</span>}
                {lm.card.isFoundation && <span className="sb-kw">T1</span>}
              </div>
              <div className="sb-slot-meta">
                <span>⛨ {curDur}/{maxDur}</span>
                <span>{lm.exhausted ? 'Exh' : 'Ready'}</span>
              </div>
              {isPlotChoice && (
                <span className="sb-mini-action" style={{ textAlign: 'center' }}>
                  Overbuild ({ovCost}E)
                </span>
              )}
              {!isPlotChoice && canActivateLm && (
                <button
                  type="button"
                  className="sb-mini-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onActivateLandmark(lm.uid);
                  }}
                >
                  Action
                </button>
              )}
              {!isPlotChoice && activatableRelic && (
                <button
                  type="button"
                  className="sb-mini-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onActivateLandmark(lm.uid, activatableRelic.uid);
                  }}
                >
                  Relic
                </button>
              )}
            </div>
          );
        })}

        {/* Face-Down Ward Slot */}
        <div
          className={`sb-slot-card ${player.wardSlot ? 'is-ward-filled' : 'is-empty'}`}
          onClick={() => {
            if (!player.wardSlot) return;
            const visible = isHumanView || player.wardSlot.peekedBySeats.includes(match.activeSeat);
            if (visible) onInspectCard(player.wardSlot.card);
          }}
        >
          {player.wardSlot ? (
            <>
              <div className="sb-slot-title">
                {isHumanView || player.wardSlot.peekedBySeats.includes(match.activeSeat)
                  ? player.wardSlot.card.name
                  : 'Face-Down Ward'}
              </div>
              <div className="sb-slot-meta">
                <span>[Ward]</span>
              </div>
            </>
          ) : (
            <span>Ward</span>
          )}
        </div>
      </div>

      {/* Frontier Battlefield Row */}
      <div className="sb-row-label">Frontier Battlefield ({player.battlefield.length})</div>
      <div className="sb-battlefield-row">
        {player.battlefield.length === 0 ? (
          <div className="sb-empty-field">No deployed units</div>
        ) : (
          player.battlefield.map((unit) => {
            const pow = getEffectiveUnitPower(match, player, unit);
            const maxRes = getEffectiveUnitResolve(player, unit);
            const remRes = Math.max(0, maxRes - unit.damage);
            const kws = Array.from(getUnitKeywords(player, unit));
            const isSelected = selectedAttackerUid === unit.uid;
            const targetable = isTargetLegal(legalTargets, 'unit', player.seatIndex, unit.uid);
            const canActUnit =
              canActNow && !unit.exhausted && ACTIVATABLE_UNITS.has(unit.card.id);

            return (
              <div
                key={unit.uid}
                className={`sb-unit-card ${unit.exhausted ? 'is-exhausted' : 'is-ready'} ${isSelected ? 'is-selected' : ''} ${targetable ? 'is-targetable' : ''}`}
                style={{ borderTop: `3px solid ${DOMAIN_META[unit.card.domain].paletteAnchor}` }}
                onClick={() => {
                  onInspectCard(unit.card);
                  if (targetable) {
                    onSelectTarget({ kind: 'unit', seat: player.seatIndex, uid: unit.uid });
                  } else if (canActNow && !unit.exhausted) {
                    onAttackSelectUnit(unit.uid);
                  }
                }}
              >
                <div className="sb-slot-title">{unit.card.name}</div>
                <div className="sb-kw-row">
                  {(unit.card.prosperity ?? 0) > 0 && (
                    <span className="sb-kw">✦{unit.card.prosperity}</span>
                  )}
                  {kws.map((kw) => (
                    <span key={kw} className="sb-kw">
                      {kw}
                    </span>
                  ))}
                  {unit.inkCounters > 0 && <span className="sb-kw is-ink">Ink {unit.inkCounters}</span>}
                  {unit.frozenRounds > 0 && <span className="sb-kw is-frozen">Frozen</span>}
                  {unit.attachedRelics.length > 0 && (
                    <span className="sb-kw">+{unit.attachedRelics.length} Relic</span>
                  )}
                </div>
                <div className="sb-slot-meta">
                  <span>
                    ⚔ {pow} · ♥ {remRes}/{maxRes}
                  </span>
                  <span>{unit.exhausted ? 'Exh' : 'Ready'}</span>
                </div>
                {canActUnit && (
                  <button
                    type="button"
                    className="sb-mini-action"
                    onClick={(e) => {
                      e.stopPropagation();
                      onActivateUnit(unit.uid);
                    }}
                  >
                    Ability
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
