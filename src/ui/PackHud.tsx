import { useCallback, useEffect, useMemo } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { useFullscreenState } from '../pwa/displayManager';
import { getCollectionStats, useCollectionStore } from '../state/collectionStore';
import { getInspectOrderCards, usePackStore } from '../state/packStore';
import { runtimeRefs } from '../state/runtimeRefs';
import { evaluateInspectSwipe } from './inspectSwipe';

interface PackHudProps {
  tuningOpen: boolean;
  onToggleTuning: () => void;
  onReturnToEntry: () => void;
  onOpenCollection: () => void;
  onOpenSandbox: () => void;
}

function formatTreatmentLabel(treatment: string, isFoil: boolean): string {
  const parts: string[] = [];
  if (treatment === 'hero') {
    parts.push('Hero Portrait');
  } else if (treatment === 'borderless') {
    parts.push('Full-Bleed Borderless');
  } else if (treatment === 'showcase') {
    parts.push('Grimoire Showcase');
  } else {
    parts.push('Standard Frame');
  }
  if (isFoil) parts.push('Gilded Foil');
  return parts.join(' · ');
}

export function PackHud({
  tuningOpen,
  onToggleTuning,
  onReturnToEntry,
  onOpenCollection,
  onOpenSandbox,
}: PackHudProps) {
  const phase = usePackStore((s) => s.phase);
  const totalPacksInBox = usePackStore((s) => s.totalPacksInBox);
  const remainingPacks = usePackStore((s) => s.remainingPacks);
  const openedPackCount = usePackStore((s) => s.openedPackCount);
  const activeCards = usePackStore((s) => s.activeCards);
  const revealedCardIds = usePackStore((s) => s.revealedCardIds);
  const doubleHitRevealed = usePackStore((s) => s.doubleHitRevealed);
  const inspectedCardId = usePackStore((s) => s.inspectedCardId);
  const showcasedCardId = usePackStore((s) => s.showcasedCardId);
  const pendingShowcaseCardId = usePackStore((s) => s.pendingShowcaseCardId);
  const revealCallout = usePackStore((s) => s.revealCallout);
  const tuning = usePackStore((s) => s.tuning);

  const variants = useCollectionStore((s) => s.variants);
  const unseenCount = useCollectionStore((s) => s.unseenCardIds.length);
  const collectionStats = useMemo(() => getCollectionStats(variants), [variants]);

  const updateTuning = usePackStore((s) => s.updateTuning);
  const setInspectedCard = usePackStore((s) => s.setInspectedCard);
  const placeShowcasedCard = usePackStore((s) => s.placeShowcasedCard);
  const stepInspectedCard = usePackStore((s) => s.stepInspectedCard);
  const dismissFinalSummary = usePackStore((s) => s.dismissFinalSummary);
  const resetBox = usePackStore((s) => s.resetBox);

  const {
    isFullscreen,
    isStandalone,
    supported: fullscreenSupported,
    toggle: toggleFullscreen,
  } = useFullscreenState();

  const orderedInspectCards = getInspectOrderCards(activeCards);
  const inspectedInstance = inspectedCardId
    ? activeCards.find((c) => c.instanceId === inspectedCardId) ?? null
    : null;
  const showcasedInstance = showcasedCardId
    ? activeCards.find((c) => c.instanceId === showcasedCardId) ?? null
    : null;
  const inspectedOrderIndex = inspectedInstance
    ? orderedInspectCards.findIndex((c) => c.instanceId === inspectedInstance.instanceId)
    : -1;

  const navigateInspected = useCallback(
    (delta: 1 | -1) => {
      soundEngine.unlock();
      if (stepInspectedCard(delta)) {
        soundEngine.playCardSlide();
      }
    },
    [stepInspectedCard],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const st = usePackStore.getState();
      if (st.collectionOpen) return;
      const isFormControl =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement;
      if (
        st.phase === 'CARDS_REVEALING' &&
        st.showcasedCardId !== null &&
        (e.key === ' ' || e.code === 'Space' || e.key === 'Enter' || e.key === 'Escape')
      ) {
        if (e.key !== 'Escape' && isFormControl) return;
        if (performance.now() >= runtimeRefs.showcaseLockedUntilMs) {
          e.preventDefault();
          e.stopPropagation();
          st.placeShowcasedCard();
        }
        return;
      }
      if (e.key === 'Escape') {
        setInspectedCard(null);
        return;
      }
      if (isFormControl) return;
      if (
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
        st.phase === 'PACK_SUMMARY' &&
        st.inspectedCardId !== null
      ) {
        e.preventDefault();
        e.stopPropagation();
        navigateInspected(e.key === 'ArrowRight' ? 1 : -1);
      } else if (e.key === 'b' || e.key === 'B' || e.code === 'KeyB') {
        e.preventDefault();
        onOpenCollection();
      } else if (e.key === 'g' || e.key === 'G' || e.code === 'KeyG') {
        e.preventDefault();
        onOpenSandbox();
      } else if (e.key === 't' || e.key === 'T' || e.code === 'KeyT') {
        e.preventDefault();
        onToggleTuning();
      } else if (e.key === 'm' || e.key === 'M' || e.code === 'KeyM') {
        e.preventDefault();
        const nextMuted = !st.tuning.muted;
        updateTuning({ muted: nextMuted });
        soundEngine.setVolume(st.tuning.masterVolume, nextMuted);
      } else if ((e.key === 'f' || e.key === 'F' || e.code === 'KeyF') && fullscreenSupported && !isStandalone) {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    fullscreenSupported,
    isStandalone,
    navigateInspected,
    onOpenCollection,
    onOpenSandbox,
    onToggleTuning,
    placeShowcasedCard,
    setInspectedCard,
    toggleFullscreen,
    updateTuning,
  ]);

  const inspectSwipeEnabled =
    phase === 'PACK_SUMMARY' && inspectedCardId !== null && activeCards.length > 1;

  // Left/right touch & mouse swipe navigation when inspecting a card
  useEffect(() => {
    if (!inspectSwipeEnabled) {
      runtimeRefs.inspectDragging = false;
      runtimeRefs.inspectDragOffsetX = 0;
      return;
    }

    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastMs = 0;
    let smoothVx = 0;
    let horizontalLocked = false;
    let moved = false;

    const resetGesture = () => {
      activePointerId = null;
      runtimeRefs.inspectDragging = false;
      runtimeRefs.inspectDragOffsetX = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as Element | null;
      if (
        target?.closest(
          'button, input, select, a, #tuning-panel-root, .hud-controls, .hud-clear-btn, .hud-inspect-nav',
        )
      ) {
        return;
      }
      runtimeRefs.suppressInspectClickUntilMs = 0;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastMs = performance.now();
      smoothVx = 0;
      horizontalLocked = false;
      moved = false;
    };

    const onPointerMove = (mv: PointerEvent) => {
      if (activePointerId === null || mv.pointerId !== activePointerId) return;
      const now = performance.now();
      const dtSec = Math.max(0.008, (now - lastMs) / 1000);
      const dx = mv.clientX - startX;
      const dy = mv.clientY - startY;
      const dist = Math.hypot(dx, dy);

      if (dist >= 10) moved = true;
      if (!horizontalLocked && Math.abs(dx) >= 10 && Math.abs(dx) > Math.abs(dy) * 1.1) {
        horizontalLocked = true;
      }

      const instVx = (mv.clientX - lastX) / dtSec;
      smoothVx = smoothVx * 0.45 + instVx * 0.55;
      lastX = mv.clientX;
      lastMs = now;

      if (horizontalLocked) {
        const swipeSpanPx = Math.min(220, Math.max(110, window.innerWidth * 0.28));
        runtimeRefs.inspectDragging = true;
        runtimeRefs.inspectDragOffsetX = Math.max(-1.35, Math.min(1.35, dx / swipeSpanPx));
      }
    };

    const onPointerUp = (up: PointerEvent) => {
      if (activePointerId === null || up.pointerId !== activePointerId) return;
      const dx = up.clientX - startX;
      const dy = up.clientY - startY;
      const shouldSuppressClick = moved || horizontalLocked;
      const idleSec = Math.max(0, (performance.now() - lastMs) / 1000);
      const vx = smoothVx * Math.exp(-idleSec / 0.08);
      resetGesture();

      if (shouldSuppressClick) {
        runtimeRefs.suppressInspectClickUntilMs = performance.now() + 260;
      }
      const dir = evaluateInspectSwipe({
        dx,
        dy,
        vx,
        viewportWidth: window.innerWidth,
      });
      if (dir !== 0) {
        navigateInspected(dir);
      }
    };

    const onPointerCancel = (ev: PointerEvent) => {
      if (activePointerId === null || ev.pointerId !== activePointerId) return;
      resetGesture();
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      resetGesture();
    };
  }, [inspectSwipeEnabled, navigateInspected]);

  let counterText = `${remainingPacks} / ${totalPacksInBox} SEALED`;
  if (phase === 'PACK_TEARING' || phase === 'CARDS_REVEALING' || phase === 'PACK_SUMMARY') {
    counterText = `PACK ${openedPackCount} OF ${totalPacksInBox} · ${remainingPacks} LEFT`;
  } else if (phase === 'BOX_EMPTY') {
    counterText = `BOX COMPLETE · ${totalPacksInBox} OPENED`;
  }

  let hintPrimary = '';
  let hintSub = '';

  if (phase === 'BOX_IDLE') {
    hintPrimary = 'Tap or lift the brass-inlaid lid to unseal the collector’s box.';
    hintSub = 'Set 01: First Pour · 8 gilded foil-parchment packs';
  } else if (phase === 'BOX_OPENING') {
    hintPrimary = 'Dealing sealed packs to the corner tray…';
  } else if (phase === 'STACK_READY') {
    hintPrimary = 'Tap the corner pack to pull it forward, or drag it onto the center mat.';
    hintSub = 'Upper-right stack';
  } else if (phase === 'PACK_DRAGGING') {
    hintPrimary = 'Release inside the glowing brass circle to prepare the tear.';
  } else if (phase === 'PACK_TEARING') {
    hintPrimary = 'Pull the right-edge gilded tab downward — or flick briskly to rip it free.';
    hintSub = 'Side-zip tear seam · release carries momentum';
  } else if (phase === 'CARDS_REVEALING') {
    if (showcasedInstance) {
      hintPrimary = showcasedInstance.card.name;
      hintSub = `${showcasedInstance.card.rarity.toUpperCase()} · ${formatTreatmentLabel(
        showcasedInstance.frameTreatment,
        showcasedInstance.isGildedFoil,
      )} · Tap anywhere or press Space to place on table`;
    } else if (pendingShowcaseCardId) {
      hintPrimary = 'Revealing pull…';
    } else {
      const nextIdx = revealedCardIds.length;
      const total = activeCards.length;
      if (nextIdx < total) {
        hintPrimary = 'Tap to flip, or swipe right / up to slow-roll peek.';
        hintSub = `Card ${nextIdx + 1} of ${total} · pull further or flick to flip`;
      } else {
        hintPrimary = 'Settling cards onto the playmat…';
      }
    }
  } else if (phase === 'PACK_SUMMARY') {
    if (inspectedInstance) {
      hintPrimary = inspectedInstance.card.name;
      hintSub = `Card ${inspectedOrderIndex + 1} of ${orderedInspectCards.length} · ${inspectedInstance.card.rarity.toUpperCase()} · ${formatTreatmentLabel(
        inspectedInstance.frameTreatment,
        inspectedInstance.isGildedFoil,
      )} · Swipe or Arrows · Tap to close`;
    } else if (remainingPacks > 0) {
      hintPrimary = doubleHitRevealed
        ? 'Double-Hit revealed! Hover cards to tilt, tap to inspect, or pull the next pack.'
        : 'Tilt cards for foil sheen, tap to inspect, or tap the corner stack for the next pack.';
      hintSub = `${remainingPacks} sealed ${remainingPacks === 1 ? 'pack' : 'packs'} remaining`;
    } else {
      hintPrimary = 'Final pack opened! Inspect your pulls or clear the table for a new box.';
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
              id="btn-open-collection"
              type="button"
              className="hud-icon-btn hud-binder-btn"
              onClick={onOpenCollection}
              aria-label={`Open collector's binder (${collectionStats.uniqueCardsOwned} of ${collectionStats.totalSetCards} unique)`}
              title={`Collection: ${collectionStats.uniqueCardsOwned}/${collectionStats.totalSetCards} unique cards`}
            >
              <span>Binder</span>
              {unseenCount > 0 && (
                <span className="hud-unseen-pill" aria-label={`${unseenCount} new cards`}>
                  {unseenCount}
                </span>
              )}
              <span className="hud-keycap">B</span>
            </button>

            <button
              id="btn-open-sandbox"
              type="button"
              className="hud-icon-btn"
              onClick={onOpenSandbox}
              aria-label="Open 2-4p Frontier Match Sandbox"
              title="Open playable 2–4 player rules & pacing sandbox (G)"
            >
              <span>Match</span>
              <span className="hud-keycap">G</span>
            </button>

            <button
              id="btn-return-tavern"
              type="button"
              className="hud-icon-btn"
              onClick={onReturnToEntry}
              aria-label="Return to tavern entrance"
            >
              <span>Tavern</span>
            </button>

            {fullscreenSupported && !isStandalone && (
              <button
                id="btn-toggle-fullscreen"
                type="button"
                className={`hud-icon-btn ${isFullscreen ? 'is-active' : ''}`}
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                <span>{isFullscreen ? 'Exit Full' : 'Full'}</span>
                <span className="hud-keycap">F</span>
              </button>
            )}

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

        {phase === 'PACK_SUMMARY' && inspectedInstance && activeCards.length > 1 && (
          <>
            <button
              id="btn-inspect-prev"
              type="button"
              className="hud-inspect-nav hud-inspect-nav-prev"
              aria-label="Previous card"
              onClick={(e) => {
                e.stopPropagation();
                navigateInspected(-1);
              }}
            >
              ‹
            </button>
            <button
              id="btn-inspect-next"
              type="button"
              className="hud-inspect-nav hud-inspect-nav-next"
              aria-label="Next card"
              onClick={(e) => {
                e.stopPropagation();
                navigateInspected(1);
              }}
            >
              ›
            </button>
          </>
        )}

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

      {revealCallout && inspectedCardId === null && (
        <>
          {revealCallout.isSpecial && (
            <div
              key={`flash-${revealCallout.id}`}
              className={`reveal-vignette-flash is-${revealCallout.tier}`}
              aria-hidden="true"
            />
          )}
          <div
            key={`callout-${revealCallout.id}`}
            className={`reveal-callout is-${revealCallout.tier}${revealCallout.isSpecial ? '' : ' is-plain'}${showcasedCardId ? ' is-showcased' : ''}`}
            aria-live="polite"
          >
            {revealCallout.isSpecial ? (
              <>
                <div className="reveal-callout-banner">
                  <span className="reveal-callout-rule" aria-hidden="true" />
                  <span className="reveal-callout-badge">{revealCallout.badge}</span>
                  <span className="reveal-callout-rule" aria-hidden="true" />
                </div>
                <p className="reveal-callout-name">{revealCallout.cardName}</p>
                {revealCallout.treatment && (
                  <p className="reveal-callout-treatment">{revealCallout.treatment}</p>
                )}
              </>
            ) : (
              <div className="reveal-callout-plain-row">
                <span className="reveal-callout-plain-badge">{revealCallout.badge}</span>
                <span className="reveal-callout-plain-sep" aria-hidden="true">·</span>
                <span className="reveal-callout-plain-name">{revealCallout.cardName}</span>
              </div>
            )}
          </div>
        </>
      )}

      {phase === 'BOX_EMPTY' && (
        <div className="hud-empty-cta">
          <h2 className="hud-empty-heading">Collector&rsquo;s Box Unsealed</h2>
          <p className="hud-empty-sub">Eight folios poured from the Hearth-Keep table.</p>
          <div className="hud-empty-actions">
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
            <button
              id="btn-empty-open-collection"
              type="button"
              className="entry-binder-btn"
              onClick={onOpenCollection}
            >
              <span>View Collection Binder</span>
              <span className="entry-binder-count">
                {collectionStats.uniqueCardsOwned}/{collectionStats.totalSetCards}
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
