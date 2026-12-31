import { useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { usePackStore } from '../state/packStore';

interface PackHudProps {
  tuningOpen: boolean;
  onToggleTuning: () => void;
}

function formatTreatmentLabel(treatment: string, isFoil: boolean): string {
  const parts: string[] = [];
  if (treatment === 'borderless') parts.push('Full-Bleed Borderless');
  else if (treatment === 'showcase') parts.push('Grimoire Showcase');
  else parts.push('Standard Frame');
  if (isFoil) parts.push('Gilded Foil');
  return parts.join(' · ');
}

export function PackHud({ tuningOpen, onToggleTuning }: PackHudProps) {
  const phase = usePackStore((s) => s.phase);
  const totalPacksInBox = usePackStore((s) => s.totalPacksInBox);
  const remainingPacks = usePackStore((s) => s.remainingPacks);
  const openedPackCount = usePackStore((s) => s.openedPackCount);
  const activeCards = usePackStore((s) => s.activeCards);
  const revealedCardIds = usePackStore((s) => s.revealedCardIds);
  const doubleHitRevealed = usePackStore((s) => s.doubleHitRevealed);
  const inspectedCardId = usePackStore((s) => s.inspectedCardId);
  const tuning = usePackStore((s) => s.tuning);

  const updateTuning = usePackStore((s) => s.updateTuning);
  const setInspectedCard = usePackStore((s) => s.setInspectedCard);
  const dismissFinalSummary = usePackStore((s) => s.dismissFinalSummary);
  const resetBox = usePackStore((s) => s.resetBox);

  const inspectedInstance = inspectedCardId
    ? activeCards.find((c) => c.instanceId === inspectedCardId) ?? null
    : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'Escape') {
        setInspectedCard(null);
      } else if (e.key === 't' || e.key === 'T' || e.code === 'KeyT') {
        e.preventDefault();
        onToggleTuning();
      } else if (e.key === 'm' || e.key === 'M' || e.code === 'KeyM') {
        e.preventDefault();
        const nextMuted = !usePackStore.getState().tuning.muted;
        updateTuning({ muted: nextMuted });
        soundEngine.setVolume(usePackStore.getState().tuning.masterVolume, nextMuted);
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [onToggleTuning, setInspectedCard, updateTuning]);

  let counterText = `${remainingPacks} / ${totalPacksInBox} SEALED`;
  if (phase === 'PACK_TEARING' || phase === 'CARDS_REVEALING' || phase === 'PACK_SUMMARY') {
    counterText = `PACK ${openedPackCount} OF ${totalPacksInBox} · ${remainingPacks} LEFT`;
  } else if (phase === 'BOX_EMPTY') {
    counterText = `BOX COMPLETE · ${totalPacksInBox} OPENED`;
  }

  let hintPrimary = '';
  let hintSub = '';

  if (phase === 'BOX_IDLE') {
    hintPrimary = 'Click or lift the brass-inlaid lid to unseal the collector’s box.';
    hintSub = '8 gilded foil-parchment packs inside';
  } else if (phase === 'BOX_OPENING') {
    hintPrimary = 'Dealing sealed packs to the corner tray…';
  } else if (phase === 'STACK_READY') {
    hintPrimary = 'Click the corner pack to pull it forward, or drag it onto the center mat.';
    hintSub = 'Upper-right stack';
  } else if (phase === 'PACK_DRAGGING') {
    hintPrimary = 'Release inside the glowing brass circle to prepare the tear.';
  } else if (phase === 'PACK_TEARING') {
    hintPrimary = 'Pull the right-edge gilded tab downward — or flick briskly to rip it free.';
    hintSub = 'Side-zip tear seam · release carries momentum';
  } else if (phase === 'CARDS_REVEALING') {
    const nextIdx = revealedCardIds.length;
    const total = activeCards.length;
    const nextCard = activeCards[nextIdx];
    if (nextCard?.slotRole === 'double_hit') {
      hintPrimary = 'A shimmering eighth card lies tucked beneath the bonus slot!';
      hintSub = 'Surprise double-hit · drag to slow-roll peek or click to flip';
    } else if (nextIdx < total) {
      hintPrimary = 'Click the top card to flip, or drag a corner to slow-roll peek.';
      hintSub = `Card ${nextIdx + 1} of ${total} · release under 45° snaps back`;
    } else {
      hintPrimary = 'Settling cards onto the playmat…';
    }
  } else if (phase === 'PACK_SUMMARY') {
    if (inspectedInstance) {
      hintPrimary = inspectedInstance.card.name;
      hintSub = `${inspectedInstance.card.rarity.toUpperCase()} · ${formatTreatmentLabel(
        inspectedInstance.frameTreatment,
        inspectedInstance.isGildedFoil,
      )} · Click card or press Esc to return`;
    } else if (remainingPacks > 0) {
      hintPrimary = doubleHitRevealed
        ? 'Double-Hit revealed! Hover cards to tilt, click to inspect, or pull the next pack.'
        : 'Hover cards to tilt foil sheen, click to inspect, or click the corner stack for the next pack.';
      hintSub = `${remainingPacks} sealed ${remainingPacks === 1 ? 'pack' : 'packs'} remaining`;
    } else {
      hintPrimary = 'Final pack opened! Inspect your pulls or clear the table to unseal a new box.';
      hintSub = 'Collector’s box empty';
    }
  }

  return (
    <>
      <div className="hud-layer">
        <div className="hud-top-row">
          <div className="hud-brand">
            <h1 className="hud-title">
              Ink <span className="hud-title-amp">&amp;</span> Ember
            </h1>
            <div id="hud-pack-counter" className="hud-pack-counter">
              {counterText}
            </div>
          </div>

          <div className="hud-controls">
            <button
              id="btn-toggle-mute"
              type="button"
              className={`hud-icon-btn ${tuning.muted ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.unlock();
                const nextMuted = !tuning.muted;
                updateTuning({ muted: nextMuted });
                soundEngine.setVolume(tuning.masterVolume, nextMuted);
              }}
              aria-label={tuning.muted ? 'Unmute audio' : 'Mute audio'}
            >
              <span>{tuning.muted ? 'Muted' : 'Audio'}</span>
              <span className="hud-keycap">M</span>
            </button>

            <button
              id="btn-toggle-tuning"
              type="button"
              className={`hud-icon-btn ${tuningOpen ? 'is-active' : ''}`}
              onClick={onToggleTuning}
              aria-label="Toggle tuning panel"
            >
              <span>Tuning</span>
              <span className="hud-keycap">T</span>
            </button>
          </div>
        </div>

        <div className="hud-bottom-row">
          {hintPrimary && phase !== 'BOX_EMPTY' && (
            <div className="hud-hint">
              <p className="hud-hint-primary">{hintPrimary}</p>
              {hintSub && <p className="hud-hint-sub">{hintSub}</p>}
            </div>
          )}

          {phase === 'PACK_SUMMARY' && remainingPacks === 0 && (
            <button
              id="btn-clear-table"
              type="button"
              className="hud-clear-btn"
              onClick={() => {
                soundEngine.unlock();
                dismissFinalSummary();
              }}
            >
              Clear Table
            </button>
          )}
        </div>
      </div>

      {phase === 'BOX_EMPTY' && (
        <div className="hud-empty-cta">
          <h2 className="hud-empty-heading">Archive Box Unsealed</h2>
          <p className="hud-empty-sub">Eight folios drawn from the candlelit desk.</p>
          <button
            id="btn-new-box"
            type="button"
            className="hud-wax-btn"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playBoxOpen();
              resetBox();
            }}
          >
            New Collector&rsquo;s Box
          </button>
        </div>
      )}
    </>
  );
}
