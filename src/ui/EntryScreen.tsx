import { useMemo, useEffect, useState } from 'react';
import { resolveAssetUrl } from '../assets/assetManifest';
import { soundEngine } from '../audio/soundEngine';
import {
  enterLandscapeFullscreen,
  useFullscreenState,
  usePwaInstallPrompt,
} from '../pwa/displayManager';
import { getCollectionStats, useCollectionStore } from '../state/collectionStore';
import { useMatchStore } from '../state/matchStore';
import { usePackStore } from '../state/packStore';

const DUST_MOTES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${18 + ((i * 19) % 58)}%`,
  top: `${10 + ((i * 23) % 72)}%`,
  size: `${2.2 + (i % 3) * 1.4}px`,
  duration: `${7 + (i % 5) * 2.1}s`,
  delay: `${-(i * 0.9)}s`,
}));

interface EntryScreenProps {
  onEntered: () => void;
}

export function EntryScreen({ onEntered }: EntryScreenProps) {
  const enterTavern = usePackStore((s) => s.enterTavern);
  const openCollection = usePackStore((s) => s.openCollection);
  const openSandbox = useMatchStore((s) => s.openSandbox);
  const muted = usePackStore((s) => s.tuning.muted);
  const masterVolume = usePackStore((s) => s.tuning.masterVolume);
  const updateTuning = usePackStore((s) => s.updateTuning);
  const variants = useCollectionStore((s) => s.variants);
  const unseenCount = useCollectionStore((s) => s.unseenCardIds.length);
  const collectionStats = useMemo(() => getCollectionStats(variants), [variants]);

  const { canInstall, promptInstall } = usePwaInstallPrompt();
  const { isFullscreen, isStandalone, supported: fullscreenSupported, toggle: toggleFullscreen } =
    useFullscreenState();

  const [parallax, setParallax] = useState<[number, number]>([0, 0]);
  const [exiting, setExiting] = useState(false);

  const urls = useMemo(
    () => ({
      bg: resolveAssetUrl('/assets/opening/opening_tavern_bg.webp'),
      innkeeper: resolveAssetUrl('/assets/opening/innkeeper_welcome.webp'),
      crest: resolveAssetUrl('/assets/opening/opening_title_crest.webp'),
      door: resolveAssetUrl('/assets/opening/opening_door_vignette.webp'),
      binderCrest: resolveAssetUrl('/assets/binder/binder_crest.webp'),
    }),
    [],
  );

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      setParallax([nx, ny]);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const handleEnter = () => {
    if (exiting) return;
    soundEngine.unlock();
    soundEngine.playTavernWelcome();

    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarsePointer && !isStandalone && !isFullscreen) {
      void enterLandscapeFullscreen();
    }

    setExiting(true);
    enterTavern();
    window.setTimeout(() => {
      onEntered();
    }, 680);
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const nextMuted = !muted;
    updateTuning({ muted: nextMuted });
    soundEngine.setVolume(masterVolume, nextMuted);
  };

  const bgShiftX = parallax[0] * -10;
  const bgShiftY = parallax[1] * -6;
  const tomasShiftX = parallax[0] * -16;
  const tomasShiftY = parallax[1] * -8;
  const doorShiftX = parallax[0] * 22;
  const doorShiftY = parallax[1] * 10;

  return (
    <section
      className={`entry-screen ${exiting ? 'is-exiting' : ''}`}
      aria-label="Welcome to Ink and Ember"
    >
      {/* Layer 1: Sunlit guild tavern background */}
      <div
        className="entry-layer entry-bg-layer"
        style={{
          transform: exiting
            ? 'translate3d(0, 0, 0) scale(1.14)'
            : `translate3d(${bgShiftX}px, ${bgShiftY}px, 0) scale(1.06)`,
        }}
      >
        <img src={urls.bg} alt="" className="entry-bg-img" draggable={false} />
        <div className="entry-sun-scrim" />
      </div>

      {/* Layer 2: Ambient sunlit dust motes drifting across window shafts */}
      <div className="entry-layer entry-motes-layer" aria-hidden="true">
        {DUST_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="entry-mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              animationDuration: mote.duration,
              animationDelay: mote.delay,
            }}
          />
        ))}
      </div>

      {/* Layer 3: Tomas, Keeper of the Hearth-Keep */}
      <div
        className="entry-layer entry-innkeeper-layer"
        style={{
          transform: exiting
            ? 'translate3d(4vw, 2vh, 0) scale(1.04)'
            : `translate3d(${tomasShiftX}px, ${tomasShiftY}px, 0)`,
        }}
      >
        <img
          src={urls.innkeeper}
          alt="Tomas the Innkeeper welcoming you inside"
          className="entry-innkeeper-img"
          draggable={false}
        />
      </div>

      {/* Layer 4: Foreground carved honey-oak doorway arch & brass bell */}
      <div
        className="entry-layer entry-door-layer"
        style={{
          transform: exiting
            ? 'translate3d(0, 0, 0) scale(1.2)'
            : `translate3d(${doorShiftX}px, ${doorShiftY}px, 0) scale(1.05)`,
        }}
        aria-hidden="true"
      >
        <img src={urls.door} alt="" className="entry-door-img" draggable={false} />
      </div>

      {/* Top-right compact utility bar */}
      <div className="entry-utility-bar">
        {canInstall && (
          <button
            id="btn-install-pwa"
            type="button"
            className="entry-util-btn entry-util-install"
            onClick={() => void promptInstall()}
          >
            Install App
          </button>
        )}

        {fullscreenSupported && !isStandalone && (
          <button
            id="btn-entry-fullscreen"
            type="button"
            className="entry-util-btn"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? 'Exit Full' : 'Fullscreen'}
          </button>
        )}

        <button
          id="btn-entry-mute"
          type="button"
          className={`entry-util-btn ${muted ? 'is-active' : ''}`}
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        >
          {muted ? 'Muted' : 'Audio'}
        </button>
      </div>

      {/* Layer 5: Title crest & CTA in sunlit doorway clearing */}
      <div className="entry-hero-content">
        <div className="entry-crest-wrap">
          <img
            src={urls.crest}
            alt="Ink & Ember emblem crest"
            className="entry-crest-img"
            draggable={false}
          />
          <h1 className="entry-crest-title">
            Ink <span className="entry-crest-amp">&amp;</span> Ember
          </h1>
        </div>

        <p className="entry-whisper">
          Set 01: First Pour &mdash; Warm hearth, fresh packs, pull up a chair.
        </p>

        <button
          id="btn-enter-tavern"
          type="button"
          className="hud-wax-btn entry-cta-btn"
          onClick={handleEnter}
        >
          Pull Up a Chair
        </button>

        <button
          id="btn-entry-collection"
          type="button"
          className="entry-binder-btn"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playBinderOpen();
            openCollection('entry');
          }}
        >
          <img
            src={urls.binderCrest}
            alt=""
            className="entry-binder-crest"
            draggable={false}
          />
          <span>Collector&rsquo;s Binder</span>
          {collectionStats.uniqueCardsOwned > 0 && (
            <span className="entry-binder-count">
              {collectionStats.uniqueCardsOwned}/{collectionStats.totalSetCards}
            </span>
          )}
          {unseenCount > 0 && (
            <span className="entry-binder-dot" aria-label={`${unseenCount} new cards`} />
          )}
        </button>

        <button
          id="btn-entry-sandbox"
          type="button"
          className="entry-binder-btn"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.stopAllLoops();
            openSandbox();
          }}
        >
          <span>Frontier Match Sandbox</span>
          <span className="entry-binder-count">2–4p</span>
        </button>

        <p className="entry-rotate-hint" aria-live="polite">
          Rotate to landscape for the widest tabletop view
        </p>
      </div>
    </section>
  );
}
