import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { preloadOpeningTextures, preloadStageTextures } from './assets/assetLoader';
import { soundEngine } from './audio/soundEngine';
import { ActivePack } from './scene/ActivePack';
import { BoosterBox } from './scene/BoosterBox';
import { CardStack } from './scene/CardStack';
import { PackStack } from './scene/PackStack';
import { ParticleLayer } from './scene/ParticleLayer';
import { TableStage } from './scene/TableStage';
import { useMatchStore } from './state/matchStore';
import { usePackStore } from './state/packStore';
import { runtimeRefs } from './state/runtimeRefs';
import { CollectionBinder } from './ui/CollectionBinder';
import { EntryScreen } from './ui/EntryScreen';
import { PackHud } from './ui/PackHud';
import { TabletopSandbox } from './ui/sandbox/TabletopSandbox';
import { TuningPanel } from './ui/TuningPanel';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'WebGL initialization failed.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ink & Ember scene error:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <h2>Tabletop Canvas Unavailable</h2>
          <p>
            Unable to initialize the 3D WebGL stage ({this.state.message}). Please confirm hardware
            or software WebGL rendering is enabled in your browser.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const hasEnteredTavern = usePackStore((s) => s.hasEnteredTavern);
  const collectionOpen = usePackStore((s) => s.collectionOpen);
  const openCollection = usePackStore((s) => s.openCollection);
  const returnToEntry = usePackStore((s) => s.returnToEntry);
  const sandboxOpen = useMatchStore((s) => s.sandboxOpen);
  const openSandbox = useMatchStore((s) => s.openSandbox);

  const [entryMounted, setEntryMounted] = useState(true);
  const [tuningOpen, setTuningOpen] = useState(false);

  const toggleTuning = useCallback(() => setTuningOpen((prev) => !prev), []);
  const handleEntryFinished = useCallback(() => setEntryMounted(false), []);
  const handleReturnToEntry = useCallback(() => {
    setTuningOpen(false);
    setEntryMounted(true);
    returnToEntry();
  }, [returnToEntry]);
  const handleOpenCollection = useCallback(() => {
    setTuningOpen(false);
    soundEngine.unlock();
    soundEngine.stopAllLoops();
    soundEngine.playBinderOpen();
    openCollection('table');
  }, [openCollection]);
  const handleOpenSandbox = useCallback(() => {
    setTuningOpen(false);
    soundEngine.unlock();
    soundEngine.stopAllLoops();
    openSandbox();
  }, [openSandbox]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'sandbox') {
        openSandbox();
      }
    }
    preloadOpeningTextures();

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    const timerId = window.setTimeout(() => {
      if (idleWin.requestIdleCallback) {
        idleId = idleWin.requestIdleCallback(() => preloadStageTextures(), { timeout: 1500 });
      } else {
        preloadStageTextures();
      }
    }, 260);

    const unlockAudio = () => soundEngine.unlock();
    const onPointerMove = (e: PointerEvent) => {
      runtimeRefs.pointerNdc[0] = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      runtimeRefs.pointerNdc[1] = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    const onBlur = () => soundEngine.stopAllLoops();

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.clearTimeout(timerId);
      if (idleId !== undefined && idleWin.cancelIdleCallback) {
        idleWin.cancelIdleCallback(idleId);
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onBlur);
      soundEngine.stopAllLoops();
    };
  }, [openSandbox]);

  return (
    <main className="app-shell">
      <div className="canvas-mount">
        <SceneErrorBoundary>
          <Canvas
            frameloop={hasEnteredTavern && !collectionOpen && !sandboxOpen ? 'always' : 'demand'}
            shadows
            dpr={[1, 2]}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            camera={{
              fov: 38,
              near: 0.1,
              far: 100,
              position: [0, 12.9, 6.1],
            }}
          >
            <TableStage />
            <BoosterBox />
            <PackStack />
            <ActivePack />
            <CardStack />
            <ParticleLayer />
          </Canvas>
        </SceneErrorBoundary>
      </div>

      {hasEnteredTavern && (
        <>
          <PackHud
            tuningOpen={tuningOpen}
            onToggleTuning={toggleTuning}
            onReturnToEntry={handleReturnToEntry}
            onOpenCollection={handleOpenCollection}
            onOpenSandbox={handleOpenSandbox}
          />
          <TuningPanel open={tuningOpen && !collectionOpen && !sandboxOpen} />
        </>
      )}

      {entryMounted && <EntryScreen onEntered={handleEntryFinished} />}
      {collectionOpen && <CollectionBinder />}
      {sandboxOpen && <TabletopSandbox />}
    </main>
  );
}
