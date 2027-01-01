import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import {
  getBoxLidTexture,
  getBoxSideTexture,
  getBoxWallSideTexture,
  getCrinkleHeightTexture,
  getPackCoverTexture,
  getWalnutWoodTexture,
} from '../render/cardCanvasRenderer';
import { createFoilWrapperMaterial } from '../shaders/FoilWrapperShader';
import { PACKS_PER_BOX, usePackStore } from '../state/packStore';
import { addCameraTrauma } from '../state/runtimeRefs';
import { BOX_CENTER, BOX_DIMS, getStackSlotTransform, PACK_DIMS } from './layout';
import { emitDustRing } from './ParticleLayer';

const FLY_COUNT = PACKS_PER_BOX;

export function BoosterBox() {
  const phase = usePackStore((s) => s.phase);
  const boxId = usePackStore((s) => s.boxId);
  const artMode = usePackStore((s) => s.tuning.artMode);
  const openBox = usePackStore((s) => s.openBox);
  const completeBoxOpening = usePackStore((s) => s.completeBoxOpening);

  const rootRef = useRef<THREE.Group>(null);
  const lidPivotRef = useRef<THREE.Group>(null);
  const packRefs = useRef<Array<THREE.Mesh | null>>([]);
  const [hovered, setHovered] = useState(false);

  const dragStateRef = useRef<{ active: boolean; startY: number; triggered: boolean }>({
    active: false,
    startY: 0,
    triggered: false,
  });

  const lidTex = useMemo(() => getBoxLidTexture(), []);
  const sideTex = useMemo(() => getBoxSideTexture(), []);
  const wallSideTex = useMemo(() => getBoxWallSideTexture(), []);
  const walnutTex = useMemo(() => getWalnutWoodTexture(), []);
  const packCoverTex = useMemo(() => getPackCoverTexture(), []);
  const crinkleTex = useMemo(() => getCrinkleHeightTexture(), []);
  const flyPackMat = useMemo(
    () => createFoilWrapperMaterial(packCoverTex, crinkleTex, false),
    [packCoverTex, crinkleTex],
  );

  useEffect(() => {
    return () => {
      flyPackMat.dispose();
    };
  }, [flyPackMat]);

  // Reset box & lid cleanly whenever entering BOX_IDLE (including new box resets)
  useEffect(() => {
    if (phase !== 'BOX_IDLE') return;
    if (rootRef.current) {
      gsap.killTweensOf(rootRef.current.position);
      rootRef.current.position.set(BOX_CENTER[0], BOX_CENTER[1], BOX_CENTER[2]);
      rootRef.current.rotation.set(0, 0, 0);
      rootRef.current.visible = true;
    }
    if (lidPivotRef.current) {
      gsap.killTweensOf(lidPivotRef.current.rotation);
      lidPivotRef.current.rotation.x = 0;
    }
    packRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = true;
      mesh.position.set(
        BOX_CENTER[0] - 0.14 + i * 0.04,
        0.52 + i * 0.055,
        BOX_CENTER[2] + 0.02,
      );
      mesh.rotation.set(-Math.PI / 2, 0, 0);
      mesh.scale.setScalar(0.88);
    });
  }, [phase, boxId]);

  // Opening choreography: hinged lid spring -> 120ms beat -> 8 Bezier arcs -> glide off left
  useEffect(() => {
    if (phase !== 'BOX_OPENING') return;
    const root = rootRef.current;
    const lidPivot = lidPivotRef.current;
    if (!root || !lidPivot) return;

    soundEngine.unlock();
    soundEngine.playBoxOpen();

    const tl = gsap.timeline();
    tl.to(lidPivot.rotation, {
      x: -THREE.MathUtils.degToRad(112),
      duration: 0.48,
      ease: 'back.out(1.6)',
    });

    // Brief dramatic anticipation beat (120ms)
    tl.to({}, { duration: 0.12 });

    for (let i = 0; i < FLY_COUNT; i++) {
      const startTime = 0.6 + i * 0.045;
      const dest = getStackSlotTransform(i);
      const startPos = new THREE.Vector3(
        BOX_CENTER[0] + (i - 3.5) * 0.14,
        0.72 + i * 0.04,
        BOX_CENTER[2],
      );
      const ctrlPos = new THREE.Vector3(
        THREE.MathUtils.lerp(startPos.x, dest.pos[0], 0.46),
        3.25 + (i % 3) * 0.28,
        THREE.MathUtils.lerp(startPos.z, dest.pos[2], 0.42) - 0.65,
      );
      const endPos = new THREE.Vector3(...dest.pos);
      const proxy = { t: 0 };

      tl.to(
        proxy,
        {
          t: 1,
          duration: 0.48,
          ease: 'power2.out',
          onUpdate: () => {
            const mesh = packRefs.current[i];
            if (!mesh) return;
            const u = 1 - proxy.t;
            // Quadratic Bezier arc
            mesh.position.set(
              u * u * startPos.x + 2 * u * proxy.t * ctrlPos.x + proxy.t * proxy.t * endPos.x,
              u * u * startPos.y + 2 * u * proxy.t * ctrlPos.y + proxy.t * proxy.t * endPos.y,
              u * u * startPos.z + 2 * u * proxy.t * ctrlPos.z + proxy.t * proxy.t * endPos.z,
            );
            mesh.rotation.set(
              -Math.PI / 2 + Math.sin(proxy.t * Math.PI) * 0.55,
              Math.sin(proxy.t * Math.PI) * 0.22,
              THREE.MathUtils.lerp(0, dest.rot[2], proxy.t),
            );
            mesh.scale.setScalar(THREE.MathUtils.lerp(0.84, dest.scale, proxy.t));
          },
          onComplete: () => {
            soundEngine.playPackSlap(i);
            const shakeScale = usePackStore.getState().tuning.shakeIntensity;
            addCameraTrauma(0.065, shakeScale);
            emitDustRing(endPos.x, 0.04, endPos.z, 6, 0.72, '#D7C39A');
          },
        },
        startTime,
      );
    }

    // Smoothly slide the emptied collector's box off the left edge
    tl.to(
      root.position,
      {
        x: -11.8,
        duration: 0.65,
        ease: 'power2.in',
      },
      0.85,
    );

    tl.call(() => {
      root.visible = false;
      packRefs.current.forEach((m) => {
        if (m) m.visible = false;
      });
      completeBoxOpening();
    });

    return () => {
      tl.kill();
    };
  }, [phase, completeBoxOpening]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    flyPackMat.uniforms.uTime.value += dt;
    if (phase === 'BOX_IDLE' && lidPivotRef.current && !dragStateRef.current.active) {
      const targetAngle = hovered ? -THREE.MathUtils.degToRad(5.5) : 0;
      lidPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        lidPivotRef.current.rotation.x,
        targetAngle,
        1 - Math.exp(-dt * 12),
      );
    }
  });

  useEffect(() => {
    document.body.style.cursor = phase === 'BOX_IDLE' && hovered ? 'pointer' : '';
    return () => {
      if (phase === 'BOX_IDLE') document.body.style.cursor = '';
    };
  }, [phase, hovered]);

  const handleLidPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'BOX_IDLE') return;
    e.stopPropagation();
    soundEngine.unlock();
    dragStateRef.current = { active: true, startY: e.clientY, triggered: false };

    const onMove = (mv: PointerEvent) => {
      if (!dragStateRef.current.active || dragStateRef.current.triggered) return;
      const upwardPx = dragStateRef.current.startY - mv.clientY;
      if (lidPivotRef.current) {
        const previewDeg = THREE.MathUtils.clamp(upwardPx * 0.6, 0, 32);
        lidPivotRef.current.rotation.x = -THREE.MathUtils.degToRad(previewDeg);
      }
      if (upwardPx > 42) {
        dragStateRef.current.triggered = true;
        cleanup();
        openBox();
      }
    };

    const onUp = (up: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const upwardPx = dragStateRef.current.startY - up.clientY;
      const wasTriggered = dragStateRef.current.triggered;
      cleanup();
      if (!wasTriggered && Math.abs(upwardPx) < 42) {
        openBox();
      }
    };

    const cleanup = () => {
      dragStateRef.current.active = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  if (phase !== 'BOX_IDLE' && phase !== 'BOX_OPENING') {
    return null;
  }

  const { width, depth, height, wall } = BOX_DIMS;

  return (
    <group>
      {/* Hinged walnut & brass collector's box */}
      <group ref={rootRef} position={BOX_CENTER}>
        {/* Floor slab */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, 0.16, depth]} />
          <meshStandardMaterial map={walnutTex} roughness={0.55} metalness={0.08} />
        </mesh>

        {/* Velvet interior pad */}
        <mesh position={[0, 0.17, 0]} receiveShadow>
          <boxGeometry args={[width - wall * 2, 0.04, depth - wall * 2]} />
          <meshStandardMaterial color="#4E241C" roughness={0.94} metalness={0.02} />
        </mesh>

        {/* Four hollow walls */}
        <mesh position={[0, height / 2, depth / 2 - wall / 2]} castShadow receiveShadow>
          <boxGeometry args={[width, height, wall]} />
          <meshStandardMaterial map={sideTex} roughness={0.46} metalness={0.18} />
        </mesh>
        <mesh position={[0, height / 2, -depth / 2 + wall / 2]} castShadow receiveShadow>
          <boxGeometry args={[width, height, wall]} />
          <meshStandardMaterial map={walnutTex} roughness={0.52} metalness={0.08} />
        </mesh>
        <mesh position={[-width / 2 + wall / 2, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[wall, height, depth - wall * 2]} />
          <meshStandardMaterial map={wallSideTex} roughness={0.48} metalness={0.16} />
        </mesh>
        <mesh position={[width / 2 - wall / 2, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[wall, height, depth - wall * 2]} />
          <meshStandardMaterial map={wallSideTex} roughness={0.48} metalness={0.16} />
        </mesh>

        {/* Brass corner clasps */}
        {[
          [-width / 2, depth / 2],
          [width / 2, depth / 2],
          [-width / 2, -depth / 2],
          [width / 2, -depth / 2],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx * 0.99, height * 0.5, cz * 0.99]} castShadow>
            <boxGeometry args={[0.18, height * 0.98, 0.18]} />
            <meshStandardMaterial color="#C89B54" roughness={0.28} metalness={0.86} />
          </mesh>
        ))}

        {/* Front brass latch mesh only in greybox mode (painted box_front includes its own latch) */}
        {artMode === 'greybox' && (
          <mesh position={[0, height * 0.9, depth / 2 + 0.04]} castShadow>
            <boxGeometry args={[0.52, 0.15, 0.085]} />
            <meshStandardMaterial color="#DAB168" roughness={0.24} metalness={0.9} />
          </mesh>
        )}

        {/* Hinged lid pivot at rear top edge */}
        <group
          ref={lidPivotRef}
          position={[0, height, -depth / 2]}
          onPointerOver={(e) => {
            if (phase === 'BOX_IDLE') {
              e.stopPropagation();
              setHovered(true);
            }
          }}
          onPointerOut={() => setHovered(false)}
          onPointerDown={handleLidPointerDown}
        >
          <mesh position={[0, 0.08, depth / 2]} castShadow receiveShadow>
            <boxGeometry args={[width + 0.08, 0.16, depth + 0.08]} />
            <meshStandardMaterial map={walnutTex} roughness={0.48} metalness={0.12} />
          </mesh>
          {/* Inlaid brass & emblem top plate */}
          <mesh position={[0, 0.165, depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width - 0.16, depth - 0.16]} />
            <meshStandardMaterial map={lidTex} roughness={0.38} metalness={0.28} />
          </mesh>
        </group>
      </group>

      {/* 8 sealed gilded packs flying along staggered Bezier arcs to the upper-right stack */}
      {Array.from({ length: FLY_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            packRefs.current[i] = el;
          }}
          material={flyPackMat}
          castShadow
          visible={phase === 'BOX_OPENING'}
        >
          <boxGeometry args={[PACK_DIMS.width, PACK_DIMS.height, PACK_DIMS.thickness * 0.7]} />
        </mesh>
      ))}
    </group>
  );
}
