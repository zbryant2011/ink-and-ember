import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  DOMAIN_META,
  formatFlavorQuote,
  getCardCategory,
  getCardGuildCircle,
  getEmberCost,
  type CardDefinition,
  type CardFrameTreatment,
} from '../data/types';
import {
  makeVariantKey,
  type BinderSlot,
  type CollectedVariantEntry,
} from '../state/collectionStore';
import { BinderCardCanvas } from './BinderCardCanvas';
import { evaluateInspectSwipe } from './inspectSwipe';

interface BinderCardInspectProps {
  slot: BinderSlot;
  ownedSlots: BinderSlot[];
  onSelectSlot: (slot: BinderSlot) => void;
  onClose: () => void;
}

interface VariantChoice {
  key: string;
  frameTreatment: CardFrameTreatment;
  isGildedFoil: boolean;
  label: string;
  ownedEntry: CollectedVariantEntry | null;
}

function formatTreatmentBadge(treatment: CardFrameTreatment, isFoil: boolean): string {
  const base =
    treatment === 'hero'
      ? 'Hero Portrait'
      : treatment === 'borderless'
        ? 'Full-Bleed Borderless'
        : treatment === 'showcase'
          ? 'Grimoire Showcase'
          : 'Standard Frame';
  return isFoil ? `${base} · Gilded Foil` : base;
}

function buildVariantChoices(
  card: CardDefinition,
  ownedVariants: CollectedVariantEntry[],
): VariantChoice[] {
  const ownedByKey = new Map<string, CollectedVariantEntry>();
  ownedVariants.forEach((v) => ownedByKey.set(v.variantKey, v));

  const candidates: Array<[CardFrameTreatment, boolean]> = [
    ['standard', false],
    ['standard', true],
  ];
  if (card.supportsBorderless) {
    candidates.push(['borderless', false], ['borderless', true]);
  }
  if (card.supportsShowcase) {
    candidates.push(['showcase', false], ['showcase', true]);
  }
  if (card.heroArtId) {
    candidates.push(['hero', false], ['hero', true]);
  }

  return candidates.map(([treatment, isFoil]) => {
    const key = makeVariantKey(card.id, treatment, isFoil);
    return {
      key,
      frameTreatment: treatment,
      isGildedFoil: isFoil,
      label: formatTreatmentBadge(treatment, isFoil),
      ownedEntry: ownedByKey.get(key) ?? null,
    };
  });
}

function formatShortDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Unknown date';
  }
}

export function BinderCardInspect({
  slot,
  ownedSlots,
  onSelectSlot,
  onClose,
}: BinderCardInspectProps) {
  const card = slot.card;
  const circle = getCardGuildCircle(card);
  const ownedVariants = slot.summary.ownedVariants;
  const variantChoices = useMemo(
    () => buildVariantChoices(card, ownedVariants),
    [card, ownedVariants],
  );

  const initialVariantKey = slot.variant?.variantKey ?? ownedVariants[0]?.variantKey ?? '';
  const [selectedVariantKey, setSelectedVariantKey] = useState(initialVariantKey);
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState<[number, number]>([0, 0]);
  const [foilPos, setFoilPos] = useState<[number, number]>([0.35, 0.32]);
  const swipeRef = useRef<{ id: number | null; startX: number; startY: number; lastX: number; lastMs: number; vx: number }>({
    id: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastMs: 0,
    vx: 0,
  });

  useEffect(() => {
    setSelectedVariantKey(slot.variant?.variantKey ?? ownedVariants[0]?.variantKey ?? '');
    setIsFlipped(false);
    setTilt([0, 0]);
  }, [slot.key, slot.variant?.variantKey, ownedVariants]);

  const activeVariant = useMemo(() => {
    return (
      ownedVariants.find((v) => v.variantKey === selectedVariantKey) ??
      slot.variant ??
      ownedVariants[0] ??
      null
    );
  }, [ownedVariants, selectedVariantKey, slot.variant]);

  const currentIdx = ownedSlots.findIndex((s) => s.key === slot.key);
  const canStep = ownedSlots.length > 1 && currentIdx >= 0;

  const stepSlot = useCallback(
    (delta: 1 | -1) => {
      if (!canStep) return;
      const nextIdx = (currentIdx + delta + ownedSlots.length) % ownedSlots.length;
      soundEngine.playSleevePull();
      onSelectSlot(ownedSlots[nextIdx]);
    },
    [canStep, currentIdx, ownedSlots, onSelectSlot],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        stepSlot(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        stepSlot(-1);
      } else if (e.key === ' ' || e.code === 'Space' || e.key === 'Enter') {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        e.stopPropagation();
        soundEngine.playCardSlide();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose, stepSlot]);

  const handleStageMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt([(0.5 - ny) * 20, (nx - 0.5) * 22]);
    setFoilPos([Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, ny))]);
  };

  const handleStageLeave = () => {
    setTilt([0, 0]);
    setFoilPos([0.35, 0.32]);
  };

  const handleOverlayPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest('button, .binder-inspect-ledger')) return;
    swipeRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastMs: performance.now(),
      vx: 0,
    };
  };

  const handleOverlayPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (sw.id !== e.pointerId) return;
    const now = performance.now();
    const dtSec = Math.max(0.008, (now - sw.lastMs) / 1000);
    sw.vx = sw.vx * 0.45 + ((e.clientX - sw.lastX) / dtSec) * 0.55;
    sw.lastX = e.clientX;
    sw.lastMs = now;
  };

  const handleOverlayPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (sw.id !== e.pointerId) return;
    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    const vx = sw.vx;
    sw.id = null;
    const dir = evaluateInspectSwipe({
      dx,
      dy,
      vx,
      viewportWidth: window.innerWidth,
    });
    if (dir !== 0) {
      stepSlot(dir);
    }
  };

  const frameTreatment: CardFrameTreatment = activeVariant?.frameTreatment ?? 'standard';
  const isGildedFoil = activeVariant?.isGildedFoil ?? false;

  const firstPulled = ownedVariants.length > 0
    ? Math.min(...ownedVariants.map((v) => v.firstPulledAt))
    : null;

  return (
    <div
      className="binder-inspect-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspecting ${card.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={handleOverlayPointerDown}
      onPointerMove={handleOverlayPointerMove}
      onPointerUp={handleOverlayPointerUp}
      onPointerCancel={() => {
        swipeRef.current.id = null;
      }}
    >
      {canStep && (
        <>
          <button
            id="btn-binder-inspect-prev"
            type="button"
            className="binder-inspect-step is-prev"
            aria-label="Previous collected card"
            onClick={() => stepSlot(-1)}
          >
            ‹
          </button>
          <button
            id="btn-binder-inspect-next"
            type="button"
            className="binder-inspect-step is-next"
            aria-label="Next collected card"
            onClick={() => stepSlot(1)}
          >
            ›
          </button>
        </>
      )}

      <div className="binder-inspect-shell">
        <div className="binder-inspect-stage-col">
          <div
            className="binder-inspect-card-stage"
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
            onClick={() => {
              soundEngine.playCardSlide();
              setIsFlipped((prev) => !prev);
            }}
          >
            <div
              className={`binder-inspect-card-3d ${isFlipped ? 'is-flipped' : ''}`}
              style={{
                transform: `rotateX(${tilt[0].toFixed(2)}deg) rotateY(${(tilt[1] + (isFlipped ? 180 : 0)).toFixed(2)}deg)`,
              }}
            >
              <div className="binder-inspect-face is-front">
                <BinderCardCanvas
                  card={card}
                  frameTreatment={frameTreatment}
                  isGildedFoil={isGildedFoil}
                  side="front"
                  width={768}
                  height={1076}
                  foilX={foilPos[0]}
                  foilY={foilPos[1]}
                />
              </div>
              <div className="binder-inspect-face is-back">
                <BinderCardCanvas
                  card={card}
                  frameTreatment={frameTreatment}
                  isGildedFoil={false}
                  side="back"
                  width={768}
                  height={1076}
                />
              </div>
            </div>
          </div>

          <div className="binder-inspect-stage-actions">
            <button
              id="btn-binder-flip-card"
              type="button"
              className="binder-small-btn"
              onClick={() => {
                soundEngine.playCardSlide();
                setIsFlipped((prev) => !prev);
              }}
            >
              {isFlipped ? 'Show Front' : 'Flip Card'}
            </button>
            {canStep && (
              <span className="binder-inspect-pos">
                {currentIdx + 1} / {ownedSlots.length}
              </span>
            )}
          </div>
        </div>

        <aside className="binder-inspect-ledger">
          <button
            id="btn-binder-inspect-close"
            type="button"
            className="binder-inspect-close"
            aria-label="Return card to binder"
            onClick={onClose}
          >
            ×
          </button>

          <div className="binder-ledger-meta">
            <span className="binder-ledger-num">{card.setNumber}</span>
            <span className={`binder-rarity-pill is-${card.rarity}`}>{card.rarity}</span>
            <span
              className="binder-circle-pill"
              style={{
                backgroundColor: DOMAIN_META[card.domain].badgeBg,
                borderColor: DOMAIN_META[card.domain].badgeBorder,
                color: '#FBF2DF',
              }}
              title={DOMAIN_META[card.domain].philosophy}
            >
              {card.domain}
            </span>
            <span className="binder-circle-pill">{circle}</span>
            {getCardCategory(card) === 'Hearth' ? (
              <span className="binder-essence-pill" title="Home Hearth">
                {card.stability ?? 24} HP
              </span>
            ) : (
              <span className="binder-essence-pill" title="Ember cost">
                {getEmberCost(card)}
              </span>
            )}
            {(card.prosperity ?? 0) > 0 && (
              <span className="binder-circle-pill" title="Passive Dawn Prosperity">
                ✦ {card.prosperity}
              </span>
            )}
            {card.power !== undefined && card.resolve !== undefined && (
              <span className="binder-circle-pill" title="Power / Resolve">
                ⚔ {card.power} / ♥ {card.resolve}
              </span>
            )}
            {card.durability !== undefined && (
              <span className="binder-circle-pill" title="Landmark Durability">
                ⛨ {card.durability}
              </span>
            )}
          </div>

          <h2 className="binder-ledger-title">{card.name}</h2>
          <p className="binder-ledger-type">{card.typeLine}</p>

          <div className="binder-ledger-rule" />

          {card.rulesText?.trim() && (
            <p className="binder-ledger-rules">{card.rulesText}</p>
          )}
          <p className={`binder-ledger-flavor${card.rulesText?.trim() ? '' : ' is-featured'}`}>
            {formatFlavorQuote(card.flavorText)}
          </p>

          <div className="binder-ledger-rule" />

          <div className="binder-ledger-section">
            <div className="binder-ledger-section-head">
              <h3>Collected Printings</h3>
              <span>{slot.summary.totalCount} total {slot.summary.totalCount === 1 ? 'copy' : 'copies'}</span>
            </div>
            <div className="binder-variant-grid">
              {variantChoices.map((choice) => {
                const isOwned = Boolean(choice.ownedEntry);
                const isActive = isOwned && activeVariant?.variantKey === choice.key;
                return (
                  <button
                    key={choice.key}
                    type="button"
                    className={`binder-variant-btn ${isOwned ? 'is-owned' : 'is-locked'} ${isActive ? 'is-active' : ''}`}
                    disabled={!isOwned}
                    onClick={() => {
                      if (!choice.ownedEntry) return;
                      soundEngine.playCardSlide();
                      setIsFlipped(false);
                      setSelectedVariantKey(choice.key);
                    }}
                  >
                    <span className="binder-variant-label">{choice.label}</span>
                    <span className="binder-variant-count">
                      {isOwned ? `×${choice.ownedEntry!.count}` : 'Uncollected'}
                    </span>
                  </button>
                );
              })}
            </div>
            {(card.altArtId || card.borderlessArtId || card.heroArtId) && (
              <p className="binder-ledger-alt-note">
                {card.borderlessArtId && card.heroArtId ? (
                  <>
                    Features two <em>Living Ink</em> illustrations (Grimoire Showcase &amp; Full-Bleed Borderless) plus a flagship <em>Stylized Hero Portrait</em> chase plate.
                  </>
                ) : card.heroArtId && card.altArtId && card.heroArtId !== card.altArtId ? (
                  <>
                    Features both a <em>Living Ink</em> illustration (Grimoire Showcase &amp; Borderless) and a flagship <em>Stylized Hero Portrait</em> chase plate.
                  </>
                ) : card.heroArtId ? (
                  <>
                    Flagship <em>Stylized Hero Portrait</em> chase illustration available in Hero Portrait, Borderless &amp; Grimoire Showcase pulls.
                  </>
                ) : card.altArtId === card.artId ? (
                  <>
                    Painted in the <em>Living Ink</em> showcase style — full-bleed vertical plate shines in Borderless &amp; Grimoire Showcase pulls.
                  </>
                ) : (
                  <>
                    Featured <em>Living Ink</em> alternate illustration available in Borderless &amp; Grimoire Showcase pulls.
                  </>
                )}
              </p>
            )}
          </div>

          {firstPulled !== null && (
            <p className="binder-ledger-date">
              First unsealed {formatShortDate(firstPulled)}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
