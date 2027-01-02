import { type CSSProperties, type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveAssetUrl } from '../assets/assetManifest';
import { soundEngine } from '../audio/soundEngine';
import { CORE_BOX_ALL_NON_SET_CARDS } from '../data/coreBoxCards';
import {
  GUILD_CIRCLES,
  getCardGuildCircle,
  type CardDefinition,
  type CardFrameTreatment,
  type GuildCircle,
} from '../data/types';
import {
  buildBinderSlots,
  getCollectionStats,
  makeVariantKey,
  useCollectionStore,
  type BinderSlot,
  type BinderTab,
  type BinderViewMode,
  type CollectedVariantEntry,
} from '../state/collectionStore';
import { usePackStore } from '../state/packStore';
import { BinderCardCanvas } from './BinderCardCanvas';
import { BinderCardInspect } from './BinderCardInspect';
import { evaluateInspectSwipe } from './inspectSwipe';

const BINDER_TABS: Array<{ id: BinderTab; label: string; shortLabel: string; tone: string }> = [
  { id: 'all', label: 'All', shortLabel: 'All', tone: 'all' },
  { id: 'common', label: 'Common', shortLabel: 'C', tone: 'common' },
  { id: 'uncommon', label: 'Uncommon', shortLabel: 'U', tone: 'uncommon' },
  { id: 'rare', label: 'Rare', shortLabel: 'R', tone: 'rare' },
  { id: 'mythic', label: 'Mythic', shortLabel: 'M', tone: 'mythic' },
  { id: 'special', label: 'Special', shortLabel: 'Alt', tone: 'special' },
];

type BinderGalleryMode = BinderViewMode | 'corebox';

function makeSyntheticVariant(
  card: CardDefinition,
  frameTreatment: CardFrameTreatment,
  isGildedFoil: boolean,
): CollectedVariantEntry {
  return {
    variantKey: makeVariantKey(card.id, frameTreatment, isGildedFoil),
    cardId: card.id,
    frameTreatment,
    isGildedFoil,
    count: 1,
    firstPulledAt: 0,
    lastPulledAt: 0,
  };
}

function buildCoreBoxSlots(tab: BinderTab): BinderSlot[] {
  const filtered = CORE_BOX_ALL_NON_SET_CARDS.filter((card) => {
    if (tab === 'all') return true;
    if (tab === 'special') return Boolean(card.altArtId || card.borderlessArtId || card.heroArtId);
    return card.rarity === tab;
  });

  return filtered.map((card) => {
    const ownedVariants: CollectedVariantEntry[] = [
      makeSyntheticVariant(card, 'standard', false),
      makeSyntheticVariant(card, 'standard', true),
    ];
    if (card.supportsBorderless) {
      ownedVariants.push(
        makeSyntheticVariant(card, 'borderless', false),
        makeSyntheticVariant(card, 'borderless', true),
      );
    }
    if (card.supportsShowcase) {
      ownedVariants.push(
        makeSyntheticVariant(card, 'showcase', false),
        makeSyntheticVariant(card, 'showcase', true),
      );
    }
    if (card.heroArtId) {
      ownedVariants.push(
        makeSyntheticVariant(card, 'hero', false),
        makeSyntheticVariant(card, 'hero', true),
      );
    }
    const defaultTreatment: CardFrameTreatment =
      tab === 'special' && card.altArtId ? 'borderless' : 'standard';
    const previewVariant =
      ownedVariants.find(
        (v) => v.frameTreatment === defaultTreatment && !v.isGildedFoil,
      ) ?? ownedVariants[0];

    return {
      key: `corebox-${card.id}-${defaultTreatment}`,
      kind: 'owned',
      card,
      variant: previewVariant,
      summary: {
        owned: true,
        totalCount: 1,
        ownedVariants,
        bestVariant: previewVariant,
        hasAltArt: Boolean(card.altArtId || card.borderlessArtId || card.heroArtId),
        hasFoil: true,
      },
      isUnseen: false,
      isSpecialChase: Boolean(card.altArtId || card.borderlessArtId || card.heroArtId),
    };
  });
}

interface BinderLayoutSpec {
  pagesPerSpread: 1 | 2;
  cols: 2 | 3;
  rows: 2 | 3;
  slotsPerPage: number;
  slotsPerSpread: number;
  isShortLandscape: boolean;
  isPortrait: boolean;
}

function computeBinderLayout(width: number, height: number): BinderLayoutSpec {
  const isPortrait = height >= width;
  if (isPortrait) {
    return {
      pagesPerSpread: 1,
      cols: 3,
      rows: 3,
      slotsPerPage: 9,
      slotsPerSpread: 9,
      isShortLandscape: false,
      isPortrait: true,
    };
  }
  const isShortLandscape = height <= 520 || width < 760;
  if (isShortLandscape) {
    return {
      pagesPerSpread: 2,
      cols: 2,
      rows: 2,
      slotsPerPage: 4,
      slotsPerSpread: 8,
      isShortLandscape: true,
      isPortrait: false,
    };
  }
  return {
    pagesPerSpread: 2,
    cols: 3,
    rows: 3,
    slotsPerPage: 9,
    slotsPerSpread: 18,
    isShortLandscape: false,
    isPortrait: false,
  };
}

function useBinderLayout(): BinderLayoutSpec {
  const [layout, setLayout] = useState<BinderLayoutSpec>(() =>
    typeof window !== 'undefined'
      ? computeBinderLayout(window.innerWidth, window.innerHeight)
      : computeBinderLayout(1280, 720),
  );

  useEffect(() => {
    const onResize = () => {
      setLayout(computeBinderLayout(window.innerWidth, window.innerHeight));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return layout;
}

function CircleGlyph({ circle }: { circle: GuildCircle }) {
  switch (circle) {
    case 'Hearth':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M12 3c2.5 3.6 5.5 6.4 5.5 10.2A5.5 5.5 0 0 1 6.5 13.2C6.5 9.8 9.2 7 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 10.5c1.1 1.6 2.2 2.8 2.2 4.3a2.2 2.2 0 1 1-4.4 0c0-1.4 1-2.6 2.2-4.3Z" fill="currentColor" opacity="0.55" />
        </svg>
      );
    case 'Emberwright':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M4 12h16M7 8l10 8M17 8L7 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <polygon points="12,3 14.8,9.2 21,12 14.8,14.8 12,21 9.2,14.8 3,12 9.2,9.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'Scribe':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M18 4C12 4.5 7.5 9 6 15l3 3c6-1.5 10.5-6 11-12L18 4Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M6 15l-2 5 5-2M9 12l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="11.5" cy="12.5" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'Herbalist':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M12 20V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12 14c-4-0.5-6-3.2-6-6 3.2 0 5.5 1.8 6 6ZM12 12c4-0.5 6-3.2 6-6-3.2 0-5.5 1.8-6 6Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="12" cy="5.5" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'Artificer':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="7.5" ry="3.2" transform="rotate(-32 12 12)" fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.8" />
          <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case 'Wayfarer':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
          <polygon points="12,4 14.5,12 12,20 9.5,12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
        </svg>
      );
    case 'Kilnspire':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M5 20h14M7 20v-4h10v4M8.5 16l1-7h5l1 7M10 9l2-5 2 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="12" cy="14" r="1.8" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case 'Freebooter':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M6 20V5M6 6h12l-3.2 4L18 14H6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 18c2-1.4 4.5-1.4 7 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'Wild':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <path d="M12 19v-5M12 14c-3.2 0-5.5-2.6-6-6M12 14c3.2 0 5.5-2.6 6-6M7.5 10.5l-2.5-2M16.5 10.5l2.5-2M9.5 12V7.5M14.5 12V7.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.5 19.5c2.2-1.4 4.4-1.4 6.6 0 2.2 1.4 4.4 1.4 6.6 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'Subterfuge':
      return (
        <svg viewBox="0 0 24 24" className="binder-glyph" aria-hidden="true">
          <circle cx="12" cy="12" r="6.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 7.5v9M8 12l4-2.5 4 2.5-4 2.5-4-2.5Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" opacity="0.8" />
          <path d="M9 18.2l-1.4 2.8 4.4-1.5 4.4 1.5-1.4-2.8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );
  }
}

function BrassCorner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg
      viewBox="0 0 56 56"
      className={`binder-corner is-${pos}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`brass-corner-${pos}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0CE86" />
          <stop offset="48%" stopColor="#B98738" />
          <stop offset="100%" stopColor="#6D4B1D" />
        </linearGradient>
      </defs>
      <path
        d="M2,2 L48,2 L42,10 L18,10 Q10,10 10,18 L10,42 L2,48 Z"
        fill={`url(#brass-corner-${pos})`}
        stroke="#3E2812"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="16" r="3" fill="#4A3015" stroke="#F4D897" strokeWidth="1" />
      <circle cx="34" cy="6" r="1.8" fill="#4A3015" />
      <circle cx="6" cy="34" r="1.8" fill="#4A3015" />
    </svg>
  );
}

function BrassRings({ count = 4 }: { count?: number }) {
  return (
    <div className="binder-rings-column" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <svg key={idx} viewBox="0 0 76 46" className="binder-ring-svg">
          <defs>
            <linearGradient id={`ring-metal-${idx}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F7DBA0" />
              <stop offset="32%" stopColor="#C99846" />
              <stop offset="68%" stopColor="#775220" />
              <stop offset="100%" stopColor="#E4BE74" />
            </linearGradient>
          </defs>
          {/* Soft shadow cast onto facing parchment gutters */}
          <ellipse cx="38" cy="29" rx="30" ry="9" fill="rgba(26,14,6,0.34)" />
          {/* Spine mounting rivet plate */}
          <rect x="29" y="6" width="18" height="34" rx="4" fill="#3B2918" stroke="#D5A85C" strokeWidth="1" opacity="0.9" />
          <circle cx="38" cy="13" r="3" fill="#CFA14E" stroke="#2D1C0D" strokeWidth="0.9" />
          <circle cx="38" cy="33" r="3" fill="#CFA14E" stroke="#2D1C0D" strokeWidth="0.9" />
          {/* Rounded D-ring bar arcing across both pages */}
          <path
            d="M8,25 C8,12 68,12 68,25"
            fill="none"
            stroke="#2B190A"
            strokeWidth="10.5"
            strokeLinecap="round"
          />
          <path
            d="M8,25 C8,12 68,12 68,25"
            fill="none"
            stroke={`url(#ring-metal-${idx})`}
            strokeWidth="7.4"
            strokeLinecap="round"
          />
          <path
            d="M14,20 C22,15.5 54,15.5 62,20"
            fill="none"
            stroke="rgba(255,246,220,0.68)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

interface PageSurfaceProps {
  slots: Array<BinderSlot | null>;
  side: 'left' | 'right' | 'single';
  cols: 2 | 3;
  rows: 2 | 3;
  pageNumber: number;
  totalPages: number;
  viewMode: BinderGalleryMode;
  onCardClick: (slot: BinderSlot) => void;
  onEmptyClick: (slot: BinderSlot) => void;
  showCornerCurl?: 'left' | 'right' | null;
  onCornerTurn?: () => void;
  renderCanvases?: boolean;
}

function PageSurface({
  slots,
  side,
  cols,
  rows,
  pageNumber,
  totalPages,
  viewMode,
  onCardClick,
  onEmptyClick,
  showCornerCurl = null,
  onCornerTurn,
  renderCanvases = true,
}: PageSurfaceProps) {
  return (
    <div
      className={`binder-page is-${side} cols-${cols} rows-${rows}`}
      aria-label={`Folio page ${pageNumber} of ${totalPages}`}
    >
      <div className="binder-page-punch-holes" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} className="binder-punch-hole" />
        ))}
      </div>

      <div
        className="binder-pocket-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {slots.map((slot, idx) => {
          if (!slot) {
            return (
              <div key={`blank-${pageNumber}-${idx}`} className="binder-pocket is-blank" aria-hidden="true">
                <div className="binder-pocket-sleeve-lip" />
              </div>
            );
          }

          if (slot.kind === 'empty') {
            const circle = getCardGuildCircle(slot.card);
            return (
              <button
                key={slot.key}
                type="button"
                className={`binder-pocket is-empty rarity-${slot.card.rarity} ${slot.isSpecialChase ? 'is-chase' : ''}`}
                onClick={() => onEmptyClick(slot)}
                aria-label={`${slot.card.setNumber} ${slot.card.name}, uncollected`}
              >
                <div className="binder-pocket-sleeve-lip" />
                <div className="binder-empty-plate">
                  <span className="binder-empty-num">{slot.card.setNumber}</span>
                  <div className="binder-empty-sigil">
                    <CircleGlyph circle={circle} />
                  </div>
                  <span className={`binder-empty-diamond is-${slot.card.rarity}`} />
                  <span className="binder-empty-name">
                    {slot.isSpecialChase
                      ? slot.card.heroArtId
                        ? 'Hero Portrait Chase'
                        : 'Living Ink Chase'
                      : slot.card.name}
                  </span>
                </div>
              </button>
            );
          }

          const treatment = slot.variant?.frameTreatment ?? 'standard';
          const isFoil = slot.variant?.isGildedFoil ?? false;
          const badgeCount =
            viewMode === 'collected'
              ? slot.variant?.count ?? 1
              : slot.summary.totalCount;

          return (
            <button
              key={slot.key}
              type="button"
              className={`binder-pocket is-owned ${isFoil ? 'is-foil-pocket' : ''}`}
              onClick={() => onCardClick(slot)}
              aria-label={`Inspect ${slot.card.name}${isFoil ? ', gilded foil' : ''}${badgeCount > 1 ? `, ${badgeCount} copies` : ''}`}
            >
              <div className="binder-pocket-card-slot">
                {renderCanvases ? (
                  <BinderCardCanvas
                    card={slot.card}
                    frameTreatment={treatment}
                    isGildedFoil={isFoil}
                    width={360}
                    height={504}
                  />
                ) : (
                  <div className="binder-card-frame-placeholder" />
                )}

                {slot.isUnseen && <span className="binder-new-pip">New</span>}

                {badgeCount > 1 && (
                  <span className="binder-qty-badge">×{badgeCount}</span>
                )}

                {viewMode === 'master' && (
                  <span className="binder-variant-dots" aria-hidden="true">
                    {slot.summary.ownedVariants.some((v) => v.frameTreatment === 'standard') && (
                      <i className="is-std" title="Standard" />
                    )}
                    {slot.summary.ownedVariants.some((v) => v.frameTreatment === 'showcase') && (
                      <i className="is-showcase" title="Grimoire Showcase" />
                    )}
                    {slot.summary.ownedVariants.some((v) => v.frameTreatment === 'borderless') && (
                      <i className="is-borderless" title="Borderless" />
                    )}
                    {slot.summary.ownedVariants.some((v) => v.frameTreatment === 'hero') && (
                      <i className="is-hero" title="Hero Portrait" />
                    )}
                    {slot.summary.hasFoil && <i className="is-foil" title="Gilded Foil" />}
                  </span>
                )}

                {viewMode === 'collected' && (treatment !== 'standard' || isFoil) && (
                  <span className="binder-owned-tag">
                    {treatment === 'hero'
                      ? 'Hero'
                      : treatment === 'borderless'
                        ? 'Alt'
                        : treatment === 'showcase'
                          ? 'Show'
                          : 'Foil'}
                  </span>
                )}
              </div>

              <div className="binder-pocket-sleeve-glint" aria-hidden="true" />
              <div className="binder-pocket-sleeve-lip" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <footer className="binder-page-footer">
        <span className="binder-page-folio-num">
          {side === 'left' ? `Folio ${pageNumber}` : side === 'right' ? `Folio ${pageNumber}` : `Page ${pageNumber} of ${totalPages}`}
        </span>
      </footer>

      {showCornerCurl && onCornerTurn && (
        <button
          type="button"
          className={`binder-corner-curl is-${showCornerCurl}`}
          onClick={onCornerTurn}
          aria-label={showCornerCurl === 'right' ? 'Turn to next page' : 'Turn to previous page'}
        />
      )}
    </div>
  );
}

interface FlipLeafState {
  dir: 1 | -1;
  fromSpread: number;
  toSpread: number;
}

export function CollectionBinder() {
  const layout = useBinderLayout();
  const collectionReturnTarget = usePackStore((s) => s.collectionReturnTarget);
  const closeCollection = usePackStore((s) => s.closeCollection);
  const enterTavern = usePackStore((s) => s.enterTavern);

  const variants = useCollectionStore((s) => s.variants);
  const unseenCardIds = useCollectionStore((s) => s.unseenCardIds);
  const markCardSeen = useCollectionStore((s) => s.markCardSeen);

  const [viewMode, setViewMode] = useState<BinderGalleryMode>('master');
  const [activeTab, setActiveTab] = useState<BinderTab>('all');
  const [circleFilter, setCircleFilter] = useState<'all' | GuildCircle>('all');
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipState, setFlipState] = useState<FlipLeafState | null>(null);
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);
  const [coverClosed, setCoverClosed] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const swipeRef = useRef<{ id: number | null; startX: number; startY: number; lastX: number; lastMs: number; vx: number }>({
    id: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastMs: 0,
    vx: 0,
  });

  const playmatUrl = useMemo(() => resolveAssetUrl('/assets/stage/table_playmat.webp'), []);
  const binderAssets = useMemo(
    () => ({
      leather: resolveAssetUrl('/assets/binder/binder_leather.webp'),
      page: resolveAssetUrl('/assets/binder/binder_page.webp'),
      crest: resolveAssetUrl('/assets/binder/binder_crest.webp'),
    }),
    [],
  );
  const binderStyle = useMemo(() => {
    const toCssUrl = (relUrl: string) =>
      typeof document !== 'undefined'
        ? `url("${new URL(relUrl, document.baseURI).href}")`
        : `url("${relUrl}")`;
    return {
      '--binder-leather-url': toCssUrl(binderAssets.leather),
      '--binder-page-url': toCssUrl(binderAssets.page),
    } as CSSProperties;
  }, [binderAssets.leather, binderAssets.page]);
  const stats = useMemo(() => getCollectionStats(variants), [variants]);

  const allSlots = useMemo(
    () =>
      viewMode === 'corebox'
        ? buildCoreBoxSlots(activeTab)
        : buildBinderSlots({
            variants,
            unseenCardIds,
            viewMode,
            tab: activeTab,
            circle: circleFilter,
          }),
    [variants, unseenCardIds, viewMode, activeTab, circleFilter],
  );

  const ownedSlots = useMemo(
    () => allSlots.filter((slot) => slot.kind === 'owned'),
    [allSlots],
  );

  const totalSpreads = Math.max(1, Math.ceil(allSlots.length / layout.slotsPerSpread));
  const totalPages = totalSpreads * layout.pagesPerSpread;

  useEffect(() => {
    setSpreadIndex((prev) => Math.min(prev, Math.max(0, totalSpreads - 1)));
  }, [totalSpreads]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  const getSpreadPages = useCallback(
    (idx: number) => {
      const start = idx * layout.slotsPerSpread;
      const slice = (offset: number): Array<BinderSlot | null> => {
        const out: Array<BinderSlot | null> = [];
        for (let i = 0; i < layout.slotsPerPage; i++) {
          out.push(allSlots[start + offset + i] ?? null);
        }
        return out;
      };
      return {
        left: slice(0),
        right: layout.pagesPerSpread === 2 ? slice(layout.slotsPerPage) : [],
      };
    },
    [allSlots, layout.pagesPerSpread, layout.slotsPerPage, layout.slotsPerSpread],
  );

  const turnPage = useCallback(
    (dir: 1 | -1) => {
      if (flipState) return;
      const next = spreadIndex + dir;
      if (next < 0 || next >= totalSpreads) return;

      soundEngine.unlock();
      soundEngine.playPageTurn(dir);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setSpreadIndex(next);
        return;
      }

      setFlipState({ dir, fromSpread: spreadIndex, toSpread: next });
      flipTimerRef.current = window.setTimeout(() => {
        setSpreadIndex(next);
        setFlipState(null);
        flipTimerRef.current = null;
      }, 420);
    },
    [flipState, spreadIndex, totalSpreads],
  );

  const handleClose = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playBinderClose();
    closeCollection();
  }, [closeCollection]);

  const toggleCover = useCallback(() => {
    soundEngine.unlock();
    if (coverClosed) {
      soundEngine.playBinderOpen();
      setCoverClosed(false);
    } else {
      soundEngine.playBinderClose();
      setFlipState(null);
      setInspectedKey(null);
      setCoverClosed(true);
    }
  }, [coverClosed]);

  const handleTabChange = (tab: BinderTab) => {
    if (tab === activeTab) return;
    soundEngine.unlock();
    soundEngine.playPageTurn(1);
    setActiveTab(tab);
    setSpreadIndex(0);
    setFlipState(null);
    setInspectedKey(null);
  };

  const handleViewModeChange = (mode: BinderGalleryMode) => {
    if (mode === viewMode) return;
    soundEngine.unlock();
    soundEngine.playCardSlide();
    setViewMode(mode);
    setSpreadIndex(0);
    setFlipState(null);
    setInspectedKey(null);
  };

  const handleOpenCard = (slot: BinderSlot) => {
    soundEngine.unlock();
    soundEngine.playSleevePull();
    if (viewMode !== 'corebox') {
      markCardSeen(slot.card.id);
    }
    setInspectedKey(slot.key);
  };

  const handleEmptyCardClick = (slot: BinderSlot) => {
    soundEngine.unlock();
    soundEngine.playCardSnapBack();
    const label = slot.isSpecialChase
      ? slot.card.heroArtId
        ? `${slot.card.setNumber} · ${slot.card.name} — Stylized Hero Portrait chase still sealed in Set 01.`
        : `${slot.card.setNumber} · ${slot.card.name} — Living Ink alt-art still sealed in Set 01.`
      : `${slot.card.setNumber} · ${slot.card.name} — Still sealed in Set 01: First Pour.`;
    showToast(label);
  };

  const inspectedSlot = inspectedKey
    ? allSlots.find((s) => s.key === inspectedKey && s.kind === 'owned') ?? null
    : null;

  useEffect(() => {
    if (inspectedSlot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
        return;
      }
      if (
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (coverClosed) {
        if (
          !(e.target instanceof HTMLButtonElement) &&
          (e.key === 'Enter' || e.key === ' ')
        ) {
          e.preventDefault();
          e.stopPropagation();
          toggleCover();
        }
        return;
      }
      if (e.key === 'b' || e.key === 'B' || e.code === 'KeyB') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        turnPage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        turnPage(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [coverClosed, handleClose, inspectedSlot, toggleCover, turnPage]);

  const handleBookPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest('button, select, input')) return;
    swipeRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastMs: performance.now(),
      vx: 0,
    };
  };

  const handleBookPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (sw.id !== e.pointerId) return;
    const now = performance.now();
    const dtSec = Math.max(0.008, (now - sw.lastMs) / 1000);
    sw.vx = sw.vx * 0.45 + ((e.clientX - sw.lastX) / dtSec) * 0.55;
    sw.lastX = e.clientX;
    sw.lastMs = now;
  };

  const handleBookPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (sw.id !== e.pointerId) return;
    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    const vx = sw.vx;
    sw.id = null;
    const dir = evaluateInspectSwipe({ dx, dy, vx, viewportWidth: window.innerWidth });
    if (dir !== 0) turnPage(dir);
  };

  const activePages = getSpreadPages(spreadIndex);
  const targetPages = flipState ? getSpreadPages(flipState.toSpread) : null;
  const fromPages = flipState ? getSpreadPages(flipState.fromSpread) : null;

  // Base static pages visible underneath the 3D turning leaf
  const underLeftSlots =
    flipState && flipState.dir === -1 && targetPages ? targetPages.left : activePages.left;
  const underRightSlots =
    flipState && flipState.dir === 1 && targetPages ? targetPages.right : activePages.right;

  const baseLeftPageNum =
    flipState && flipState.dir === -1
      ? flipState.toSpread * layout.pagesPerSpread + 1
      : spreadIndex * layout.pagesPerSpread + 1;
  const baseRightPageNum =
    flipState && flipState.dir === 1
      ? flipState.toSpread * layout.pagesPerSpread + 2
      : spreadIndex * layout.pagesPerSpread + 2;

  const leftStackRatio = totalSpreads > 1 ? spreadIndex / (totalSpreads - 1) : 0.25;
  const rightStackRatio = 1 - leftStackRatio;

  const spreadLabel =
    layout.pagesPerSpread === 2
      ? `Spread ${spreadIndex + 1} of ${totalSpreads} · Pages ${spreadIndex * 2 + 1}–${Math.min(totalPages, spreadIndex * 2 + 2)}`
      : `Page ${spreadIndex + 1} of ${totalSpreads}`;

  const canPrev = spreadIndex > 0 && !flipState;
  const canNext = spreadIndex < totalSpreads - 1 && !flipState;

  return (
    <section
      className={`binder-overlay ${layout.isShortLandscape ? 'is-short' : ''} ${layout.isPortrait ? 'is-portrait' : ''}`}
      style={binderStyle}
      aria-label="Collector's Folio Card Binder"
    >
      <div
        className="binder-table-backdrop"
        style={{ backgroundImage: `url(${playmatUrl})` }}
        aria-hidden="true"
      />
      <div className="binder-table-vignette" aria-hidden="true" />

      {/* Top archival ledger bar */}
      <header className="binder-topbar">
        <div className="binder-topbar-left">
          <button
            id="btn-binder-back"
            type="button"
            className="hud-icon-btn binder-back-btn"
            onClick={handleClose}
          >
            <span>{collectionReturnTarget === 'entry' ? '← Tavern Door' : '← Back to Table'}</span>
          </button>

          <div className="binder-heading-brand">
            <img
              src={binderAssets.crest}
              alt=""
              className="binder-heading-crest"
              draggable={false}
            />
            <div className="binder-heading-group">
              <h1 className="binder-heading">Collector&rsquo;s Folio</h1>
              <span className="binder-subheading">Set 01: First Pour</span>
            </div>
          </div>
        </div>

        <div className="binder-topbar-right">
          <div className="binder-progress-plate" aria-label="Collection progress">
            <span>
              <strong>{stats.uniqueCardsOwned}</strong>/{stats.totalSetCards} Unique
            </span>
            <i aria-hidden="true">·</i>
            <span>
              <strong>{stats.uniqueAltArtsOwned}</strong>/{stats.totalDedicatedAltArts} Alt
            </span>
            <i aria-hidden="true">·</i>
            <span>
              <strong>{stats.totalFoilVariantsOwned}</strong> Foil
            </span>
          </div>

          <button
            id="btn-binder-cover-toggle"
            type="button"
            className="hud-icon-btn binder-cover-toggle-btn"
            aria-pressed={coverClosed}
            onClick={toggleCover}
          >
            {coverClosed ? 'Open Folio' : 'Cover'}
          </button>

          <div className="binder-mode-switch" role="tablist" aria-label="Binder view mode">
            <button
              id="btn-binder-mode-master"
              type="button"
              role="tab"
              aria-selected={viewMode === 'master'}
              className={`binder-mode-btn ${viewMode === 'master' ? 'is-active' : ''}`}
              onClick={() => handleViewModeChange('master')}
            >
              Master Folio
            </button>
            <button
              id="btn-binder-mode-owned"
              type="button"
              role="tab"
              aria-selected={viewMode === 'collected'}
              className={`binder-mode-btn ${viewMode === 'collected' ? 'is-active' : ''}`}
              onClick={() => handleViewModeChange('collected')}
            >
              Owned Copies
            </button>
            <button
              id="btn-binder-mode-corebox"
              type="button"
              role="tab"
              aria-selected={viewMode === 'corebox'}
              className={`binder-mode-btn ${viewMode === 'corebox' ? 'is-active' : ''}`}
              onClick={() => handleViewModeChange('corebox')}
            >
              Core Box
            </button>
          </div>

          <select
            id="select-binder-circle"
            className="binder-circle-select"
            value={circleFilter}
            disabled={viewMode === 'corebox'}
            aria-label="Filter by Circle or Faction"
            onChange={(e) => {
              setCircleFilter(e.target.value as 'all' | GuildCircle);
              setSpreadIndex(0);
              setFlipState(null);
            }}
          >
            <option value="all">All Factions</option>
            {GUILD_CIRCLES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Center physical leather-bound binder */}
      <div className="binder-stage">
        {coverClosed ? (
          <div
            className="binder-closed-book"
            onClick={(e) => {
              if (e.target instanceof Element && e.target.closest('button')) return;
              toggleCover();
            }}
          >
            <div className="binder-closed-spine" aria-hidden="true">
              <span className="binder-closed-rib" />
              <span className="binder-closed-rib" />
              <span className="binder-closed-rib" />
              <span className="binder-closed-rib" />
            </div>
            <div className="binder-page-edges is-right binder-closed-edges" aria-hidden="true" />
            <div className="binder-stitching-frame binder-closed-stitch" aria-hidden="true" />
            <BrassCorner pos="tr" />
            <BrassCorner pos="br" />

            <div className="binder-closed-emblem-plate">
              <img
                src={binderAssets.crest}
                alt="Ink & Ember Collector's Folio Crest"
                className="binder-closed-crest"
                draggable={false}
              />
              <h2 className="binder-closed-title">Collector&rsquo;s Folio</h2>
              <p className="binder-closed-sub">Set 01: First Pour</p>
              <p className="binder-closed-stats">
                {stats.uniqueCardsOwned} / {stats.totalSetCards} Archived · {stats.uniqueAltArtsOwned} Alt · {stats.totalFoilVariantsOwned} Foil
              </p>
              <button
                id="btn-binder-open-from-cover"
                type="button"
                className="hud-wax-btn binder-cta-btn"
                onClick={toggleCover}
              >
                Open Folio
              </button>
            </div>
          </div>
        ) : (
        <>
        <button
          id="btn-binder-prev-page"
          type="button"
          className="binder-nav-medallion is-prev"
          disabled={!canPrev}
          onClick={() => turnPage(-1)}
          aria-label="Previous folio page"
        >
          ‹
        </button>

        <div
          className="binder-book-wrap"
          onPointerDown={handleBookPointerDown}
          onPointerMove={handleBookPointerMove}
          onPointerUp={handleBookPointerUp}
          onPointerCancel={() => {
            swipeRef.current.id = null;
          }}
        >
          <div className="binder-cover">
            <BrassCorner pos="tl" />
            <BrassCorner pos="tr" />
            <BrassCorner pos="bl" />
            <BrassCorner pos="br" />

            <div className="binder-stitching-frame" aria-hidden="true" />

            {/* Stacked parchment page thickness along outer edges */}
            {layout.pagesPerSpread === 2 && (
              <div
                className="binder-page-edges is-left"
                style={{ width: `${Math.round(5 + leftStackRatio * 8)}px` }}
                aria-hidden="true"
              />
            )}
            <div
              className="binder-page-edges is-right"
              style={{ width: `${Math.round(5 + rightStackRatio * 8)}px` }}
              aria-hidden="true"
            />

            <div className={`binder-interior pages-${layout.pagesPerSpread}`}>
              {layout.pagesPerSpread === 2 ? (
                <>
                  <PageSurface
                    slots={underLeftSlots}
                    side="left"
                    cols={layout.cols}
                    rows={layout.rows}
                    pageNumber={baseLeftPageNum}
                    totalPages={totalPages}
                    viewMode={viewMode}
                    onCardClick={handleOpenCard}
                    onEmptyClick={handleEmptyCardClick}
                    showCornerCurl={canPrev ? 'left' : null}
                    onCornerTurn={() => turnPage(-1)}
                  />

                  <div className="binder-spine" aria-hidden="true">
                    <div className="binder-spine-crease" />
                    <BrassRings count={4} />
                  </div>

                  <PageSurface
                    slots={underRightSlots}
                    side="right"
                    cols={layout.cols}
                    rows={layout.rows}
                    pageNumber={baseRightPageNum}
                    totalPages={totalPages}
                    viewMode={viewMode}
                    onCardClick={handleOpenCard}
                    onEmptyClick={handleEmptyCardClick}
                    showCornerCurl={canNext ? 'right' : null}
                    onCornerTurn={() => turnPage(1)}
                  />

                  {/* 3D Turning Leaf Overlay */}
                  {flipState && fromPages && targetPages && (
                    <div
                      key={`flip-${flipState.fromSpread}-${flipState.toSpread}-${flipState.dir}`}
                      className={`binder-flip-leaf is-${flipState.dir === 1 ? 'next' : 'prev'}`}
                      aria-hidden="true"
                    >
                      <div className="binder-flip-face is-front">
                        <PageSurface
                          slots={flipState.dir === 1 ? fromPages.right : fromPages.left}
                          side={flipState.dir === 1 ? 'right' : 'left'}
                          cols={layout.cols}
                          rows={layout.rows}
                          pageNumber={
                            flipState.dir === 1
                              ? flipState.fromSpread * 2 + 2
                              : flipState.fromSpread * 2 + 1
                          }
                          totalPages={totalPages}
                          viewMode={viewMode}
                          onCardClick={() => {}}
                          onEmptyClick={() => {}}
                        />
                      </div>
                      <div className="binder-flip-face is-back">
                        <PageSurface
                          slots={flipState.dir === 1 ? targetPages.left : targetPages.right}
                          side={flipState.dir === 1 ? 'left' : 'right'}
                          cols={layout.cols}
                          rows={layout.rows}
                          pageNumber={
                            flipState.dir === 1
                              ? flipState.toSpread * 2 + 1
                              : flipState.toSpread * 2 + 2
                          }
                          totalPages={totalPages}
                          viewMode={viewMode}
                          onCardClick={() => {}}
                          onEmptyClick={() => {}}
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="binder-spine is-portrait-spine" aria-hidden="true">
                    <div className="binder-spine-crease" />
                    <BrassRings count={4} />
                  </div>
                  <PageSurface
                    slots={flipState && targetPages ? targetPages.left : activePages.left}
                    side="single"
                    cols={layout.cols}
                    rows={layout.rows}
                    pageNumber={(flipState ? flipState.toSpread : spreadIndex) + 1}
                    totalPages={totalPages}
                    viewMode={viewMode}
                    onCardClick={handleOpenCard}
                    onEmptyClick={handleEmptyCardClick}
                    showCornerCurl={canNext ? 'right' : canPrev ? 'left' : null}
                    onCornerTurn={() => turnPage(canNext ? 1 : -1)}
                  />
                </>
              )}

              {/* Empty state message laid delicately over the open parchment when filter returns 0 */}
              {allSlots.length === 0 && (
                <div className="binder-empty-overlay">
                  <div className="binder-empty-note">
                    <h2>No Cards Archived Yet</h2>
                    <p>
                      {stats.totalCopies === 0
                        ? 'Your folio awaits its first pull. Unseal a booster pack at the Hearth-Keep table to fill these sleeves.'
                        : 'No owned printings match this tab and Guild Circle filter yet.'}
                    </p>
                    <div className="binder-empty-actions">
                      <button
                        id="btn-binder-open-pack"
                        type="button"
                        className="hud-wax-btn binder-cta-btn"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playBinderClose();
                          closeCollection();
                          if (collectionReturnTarget === 'entry') {
                            enterTavern();
                          }
                        }}
                      >
                        Open a Pack
                      </button>
                      {stats.totalCopies > 0 && (
                        <button
                          type="button"
                          className="binder-small-btn"
                          onClick={() => {
                            setActiveTab('all');
                            setCircleFilter('all');
                            setViewMode('master');
                          }}
                        >
                          Show Master Folio
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right-edge stitched bookcloth divider tabs */}
            <nav className="binder-tabs" aria-label="Binder rarity sections">
              {BINDER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  id={`btn-binder-tab-${tab.id}`}
                  type="button"
                  className={`binder-tab is-${tab.tone} ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => handleTabChange(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                >
                  <span className="binder-tab-grommet" aria-hidden="true" />
                  <span className="binder-tab-label-full">{tab.label}</span>
                  <span className="binder-tab-label-short">{tab.shortLabel}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <button
          id="btn-binder-next-page"
          type="button"
          className="binder-nav-medallion is-next"
          disabled={!canNext}
          onClick={() => turnPage(1)}
          aria-label="Next folio page"
        >
          ›
        </button>
        </>
        )}
      </div>

      {/* Bottom folio pagination & hint */}
      <footer className="binder-bottom-bar">
        {coverClosed ? (
          <span className="binder-spread-label">
            Closed Cover · Click to open your Collector&rsquo;s Folio
          </span>
        ) : (
          <>
            <span className="binder-spread-label">{spreadLabel}</span>
            {totalSpreads > 1 && (
              <div className="binder-page-dots" role="tablist" aria-label="Folio pages">
                {Array.from({ length: totalSpreads }, (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === spreadIndex}
                    aria-label={`Go to spread ${idx + 1}`}
                    className={`binder-page-dot ${idx === spreadIndex ? 'is-active' : ''}`}
                    onClick={() => {
                      if (idx === spreadIndex || flipState) return;
                      turnPage(idx > spreadIndex ? 1 : -1);
                    }}
                  />
                ))}
              </div>
            )}
            <span className="binder-tip">Tap a card to inspect · Swipe or Arrows to turn pages</span>
          </>
        )}
      </footer>

      {toastText && (
        <div className="binder-toast" role="status" aria-live="polite">
          {toastText}
        </div>
      )}

      {inspectedSlot && (
        <BinderCardInspect
          slot={inspectedSlot}
          ownedSlots={ownedSlots}
          onSelectSlot={(nextSlot) => {
            if (viewMode !== 'corebox') {
              markCardSeen(nextSlot.card.id);
            }
            setInspectedKey(nextSlot.key);
          }}
          onClose={() => {
            soundEngine.playCardSlide();
            setInspectedKey(null);
          }}
        />
      )}
    </section>
  );
}
