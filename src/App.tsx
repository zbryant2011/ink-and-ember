import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { preloadManifestTextures } from './assets/assetLoader';
import { soundEngine } from './audio/soundEngine';
import { ActivePack } from './scene/ActivePack';
import { BoosterBox } from './scene/BoosterBox';
import { CardStack } from './scene/CardStack';
import { PackStack } from './scene/PackStack';
import { ParticleLayer } from './scene/ParticleLayer';
import { TableStage } from './scene/TableStage';
import { runtimeRefs } from './state/runtimeRefs';
import { PackHud } from './ui/PackHud';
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
  const [tuningOpen, setTuningOpen] = useState(false);
  const toggleTuning = useCallback(() => setTuningOpen((prev) => !prev), []);

  useEffect(() => {
    preloadManifestTextures();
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
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onBlur);
      soundEngine.stopAllLoops();
    };
  }, []);

  return (
    <main className="app-shell">
      <div className="canvas-mount">
        <SceneErrorBoundary>
          <Canvas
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
              position: [0, 11.18, 5.23],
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

      <PackHud
        tuningOpen={tuningOpen}
        onToggleTuning={toggleTuning}
      />
      <TuningPanel open={tuningOpen} />
    </main>
  );
}
