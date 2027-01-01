import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import {
  getActivePackBodyTexture,
  getCardBackTexture,
  getCrinkleHeightTexture,
  getPackStripTexture,
} from '../render/cardCanvasRenderer';
import { createFoilWrapperMaterial } from '../shaders/FoilWrapperShader';
import { usePackStore } from '../state/packStore';
import { addCameraTrauma, runtimeRefs, triggerHaptic } from '../state/runtimeRefs';
import {
  ACTIVE_PACK_TEAR_POSE,
  CARD_DIMS,
  CARD_STACK_ANCHOR,
  HELD_DECK_ROT,
  PACK_DIMS,
} from './layout';
import { emitDustRing, emitPeekSpark, emitTearBurst } from './ParticleLayer';

const STRIP_WIDTH = 0.25;
const BODY_WIDTH = PACK_DIMS.width - STRIP_WIDTH;
const STRIP_REST_X = BODY_WIDTH / 2 - 0.052;

export function ActivePack() {
  const phase = usePackStore((s) => s.phase);
  const activePackId = usePackStore((s) => s.activePackId);
  const completeTear = usePackStore((s) => s.completeTear);

  const groupRef = useRef<THREE.Group>(null);
  const bodyMeshRef = useRef<THREE.Mesh>(null);
  const stripMeshRef = useRef<THREE.Mesh>(null);
  const innerCardsRef = useRef<THREE.Mesh>(null);

  const [stripHovered, setStripHovered] = useState(false);
  const [exiting, setExiting] = useState(false);

  const animRef = useRef({
    enterT: 0,
    tearProgress: 0,
    targetProgress: 0,
    dragging: false,
    momentum: 0,
    punctureFired: false,
    breakthroughFired: false,
    popped: false,
    exitT: 0,
    lastPointerY: 0,
    lastTimeMs: 0,
    dragVelocity: 0,
  });

  const coverTex = useMemo(() => getActivePackBodyTexture(), []);
  const stripTex = useMemo(() => getPackStripTexture(), []);
  const crinkleTex = useMemo(() => getCrinkleHeightTexture(), []);
  const cardBackTex = useMemo(() => getCardBackTexture(), []);

  const bodyMat = useMemo(
    () => createFoilWrapperMaterial(coverTex, crinkleTex, false),
    [coverTex, crinkleTex],
  );
  const stripMat = useMemo(
    () => createFoilWrapperMaterial(stripTex, crinkleTex, true),
    [stripTex, crinkleTex],
  );
  const innerDeckMats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({
      color: '#433529',
      roughness: 0.72,
      metalness: 0.12,
    });
    const back = new THREE.MeshStandardMaterial({
      map: cardBackTex,
      roughness: 0.62,
      metalness: 0.14,
    });
    // BoxGeometry face order: +X, -X, +Y, -Y, +Z (top/front facing camera), -Z
    return [edge, edge, edge, edge, back, edge];
  }, [cardBackTex]);

  const tmpTargetLocal = useRef(new THREE.Vector3());

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      stripMat.dispose();
      innerDeckMats[0].dispose();
      innerDeckMats[4].dispose();
      soundEngine.stopTearCrinkle();
    };
  }, [bodyMat, stripMat, innerDeckMats]);

  // Reset tear rig cleanly whenever a new pack enters PACK_TEARING
  useEffect(() => {
    if (phase !== 'PACK_TEARING') {
      soundEngine.stopTearCrinkle();
      return;
    }

    setExiting(false);
    runtimeRefs.tearProgress = 0;
    runtimeRefs.tearVelocity = 0;
    runtimeRefs.activePackTornOut = false;

    animRef.current = {
      enterT: 0,
      tearProgress: 0,
      targetProgress: 0,
      dragging: false,
      momentum: 0,
      punctureFired: false,
      breakthroughFired: false,
      popped: false,
      exitT: 0,
      lastPointerY: 0,
      lastTimeMs: 0,
      dragVelocity: 0,
    };

    bodyMat.uniforms.uOpacity.value = 1;
    bodyMat.uniforms.uTearProgress.value = 0;
    stripMat.uniforms.uOpacity.value = 1;
    stripMat.uniforms.uTearProgress.value = 0;

    const activeCards = usePackStore.getState().activeCards;
    const hasHighHit = activeCards.some(
      (c) => c.card.rarity === 'mythic' || c.slotRole === 'double_hit',
    );
    const seamHex = hasHighHit ? '#FF8B38' : '#F5C562';
    bodyMat.uniforms.uSeamGlowColor.value.set(seamHex);
    stripMat.uniforms.uSeamGlowColor.value.set(seamHex);

    if (bodyMeshRef.current) {
      bodyMeshRef.current.position.set(-STRIP_WIDTH / 2, 0, 0.02);
      bodyMeshRef.current.rotation.set(0, 0, 0);
    }
    if (stripMeshRef.current) {
      stripMeshRef.current.position.set(STRIP_REST_X, 0, 0.036);
      stripMeshRef.current.rotation.set(0, 0, 0);
    }
    if (innerCardsRef.current) {
      innerCardsRef.current.position.set(-0.08, 0, -0.048);
      innerCardsRef.current.rotation.set(0, 0, 0);
      innerCardsRef.current.scale.set(1, 1, 1);
      innerCardsRef.current.visible = true;
    }
  }, [phase, activePackId, bodyMat, stripMat]);

  useEffect(() => {
    if (phase === 'PACK_TEARING' && stripHovered) {
      document.body.style.cursor = animRef.current.dragging ? 'grabbing' : 'ns-resize';
    } else if (stripHovered) {
      document.body.style.cursor = '';
    }
    return () => {
      if (phase === 'PACK_TEARING') {
        document.body.style.cursor = '';
      }
    };
  }, [phase, stripHovered]);

  const triggerTearPop = () => {
    const st = animRef.current;
    if (st.popped) return;
    st.popped = true;
    st.dragging = false;
    runtimeRefs.tearProgress = 1;
    soundEngine.stopTearCrinkle();
    soundEngine.playTearPop();
    const shakeScale = usePackStore.getState().tuning.shakeIntensity;
    addCameraTrauma(0.32, shakeScale);
    runtimeRefs.cameraPunch = Math.max(runtimeRefs.cameraPunch, 0.42);
    triggerHaptic(22);
    const activeCards = usePackStore.getState().activeCards;
    const hasHighHit = activeCards.some(
      (c) => c.card.rarity === 'mythic' || c.slotRole === 'double_hit',
    );
    runtimeRefs.revealLightPos = [
      ACTIVE_PACK_TEAR_POSE.pos[0] + 0.3,
      ACTIVE_PACK_TEAR_POSE.pos[1] + 0.8,
      ACTIVE_PACK_TEAR_POSE.pos[2],
    ];
    runtimeRefs.revealLightColor = hasHighHit ? '#FF9844' : '#F6C869';
    runtimeRefs.revealLightIntensity = Math.max(runtimeRefs.revealLightIntensity, 14);
    emitTearBurst(ACTIVE_PACK_TEAR_POSE.pos[0] + 0.55, ACTIVE_PACK_TEAR_POSE.pos[1] + 0.2, ACTIVE_PACK_TEAR_POSE.pos[2]);
    setExiting(true);
    document.body.style.cursor = '';
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    bodyMat.uniforms.uTime.value += dt;
    stripMat.uniforms.uTime.value += dt;

    bodyMat.uniforms.uPointerTilt.value.set(
      runtimeRefs.pointerNdc[0] * 0.85,
      runtimeRefs.pointerNdc[1] * 0.7,
    );
    stripMat.uniforms.uPointerTilt.value.copy(bodyMat.uniforms.uPointerTilt.value);

    const targetGlint = stripHovered ? 1.0 : 0.45;
    stripMat.uniforms.uHoverGlint.value = THREE.MathUtils.lerp(
      stripMat.uniforms.uHoverGlint.value,
      targetGlint,
      1 - Math.exp(-dt * 12),
    );
    bodyMat.uniforms.uHoverGlint.value = THREE.MathUtils.lerp(
      bodyMat.uniforms.uHoverGlint.value,
      stripHovered ? 0.55 : 0.2,
      1 - Math.exp(-dt * 8),
    );

    const grp = groupRef.current;
    if (!grp) return;

    const st = animRef.current;
    const { tuning } = usePackStore.getState();

    // Smooth entry flight from corner stack / drag release into center tear pose
    if (phase === 'PACK_TEARING' && !exiting) {
      st.enterT = Math.min(1, st.enterT + dt / 0.36);
      const eased = 1 - Math.pow(1 - st.enterT, 3);
      const orig = runtimeRefs.packLaunchOrigin;
      const dest = ACTIVE_PACK_TEAR_POSE.pos;
      grp.position.set(
        THREE.MathUtils.lerp(orig[0], dest[0], eased),
        THREE.MathUtils.lerp(orig[1], dest[1], eased) + Math.sin(eased * Math.PI) * 0.9,
        THREE.MathUtils.lerp(orig[2], dest[2], eased),
      );
      grp.rotation.set(
        THREE.MathUtils.lerp(-Math.PI / 2, ACTIVE_PACK_TEAR_POSE.rot[0], eased),
        0,
        THREE.MathUtils.lerp(-0.18, 0, eased) + Math.sin(st.tearProgress * Math.PI) * -0.04,
      );
      grp.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.08, eased));

      // Apply flick momentum when released mid-tear
      if (!st.dragging && st.momentum > 0.005) {
        st.targetProgress = Math.min(1, st.targetProgress + st.momentum * dt);
        st.dragVelocity = st.momentum;
        st.momentum *= Math.exp(-dt * 2.4);
        soundEngine.updateTearCrinkle(st.dragVelocity, st.tearProgress);
      } else if (!st.dragging) {
        st.dragVelocity *= Math.exp(-dt * 8);
        if (st.dragVelocity < 0.04) {
          soundEngine.stopTearCrinkle();
        }
      }

      // Non-linear tactile resistance shaping at t = 0.05 (puncture) and t = 0.85 (breakthrough)
      let stepLimit = st.targetProgress;
      if (!st.punctureFired && st.targetProgress >= 0.05) {
        st.punctureFired = true;
        soundEngine.playTearSnap('puncture');
        addCameraTrauma(0.14, tuning.shakeIntensity);
        emitDustRing(dest[0] + 0.72, dest[1] + 0.45, dest[2] - 0.55, 7, 0.55, '#E9C67A');
      }
      if (!st.breakthroughFired && st.tearProgress >= 0.85) {
        st.breakthroughFired = true;
        soundEngine.playTearSnap('breakthrough');
        addCameraTrauma(0.18, tuning.shakeIntensity);
      }

      // Subtle resistance pinch around 0.85 before clean snap
      if (st.tearProgress < 0.85 && st.targetProgress >= 0.85 && st.targetProgress < 0.9) {
        stepLimit = 0.848;
      }

      const prevT = st.tearProgress;
      st.tearProgress = THREE.MathUtils.lerp(st.tearProgress, stepLimit, 1 - Math.exp(-dt * 18));
      runtimeRefs.tearProgress = st.tearProgress;
      runtimeRefs.tearVelocity = Math.abs(st.tearProgress - prevT) / Math.max(0.008, dt);

      bodyMat.uniforms.uTearProgress.value = st.tearProgress;
      stripMat.uniforms.uTearProgress.value = st.tearProgress;

      // Subtle anticipation sway as the foil tears
      if (bodyMeshRef.current) {
        bodyMeshRef.current.rotation.z = Math.sin(st.tearProgress * Math.PI) * 0.025;
      }

      // Emit delicate sparks along the active tear seam as it rips open
      if (st.dragVelocity > 0.06 && st.tearProgress > 0.04 && Math.random() < 0.42) {
        const seamY = dest[1] + (0.5 - st.tearProgress) * PACK_DIMS.height * 0.92;
        const seamColor = bodyMat.uniforms.uSeamGlowColor.value.getStyle();
        emitPeekSpark(dest[0] + STRIP_REST_X * 1.05, seamY, dest[2] + 0.1, seamColor);
      }

      // Crossing t >= 0.90 triggers wrapper pop!
      if (st.targetProgress >= 0.9 || st.tearProgress >= 0.9) {
        triggerTearPop();
      }
    }

    // Wrapper pop exit choreography: strip flings right, pouch flings left/down, card stack slides left
    if (exiting) {
      st.exitT = Math.min(1, st.exitT + dt / 0.48);
      const e = st.exitT;
      const easeOut = 1 - Math.pow(1 - e, 3);

      if (stripMeshRef.current) {
        stripMeshRef.current.position.x = STRIP_REST_X + easeOut * 4.2;
        stripMeshRef.current.position.y = -easeOut * 1.4;
        stripMeshRef.current.position.z = 0.036 + easeOut * 0.9;
        stripMeshRef.current.rotation.z = -easeOut * 1.35;
        stripMeshRef.current.rotation.y = easeOut * 0.9;
        stripMat.uniforms.uOpacity.value = Math.max(0, 1 - e * 1.45);
      }

      if (bodyMeshRef.current) {
        bodyMeshRef.current.position.x = -STRIP_WIDTH / 2 - easeOut * 3.6;
        bodyMeshRef.current.position.y = -easeOut * 1.9;
        bodyMeshRef.current.rotation.z = easeOut * 0.55;
        bodyMat.uniforms.uOpacity.value = Math.max(0, 1 - e * 1.35);
      }

      if (innerCardsRef.current) {
        // Glide freed face-down deck directly into the hovering left-hand hold pose
        grp.updateMatrixWorld();
        tmpTargetLocal.current.set(
          CARD_STACK_ANCHOR[0],
          CARD_STACK_ANCHOR[1],
          CARD_STACK_ANCHOR[2],
        );
        grp.worldToLocal(tmpTargetLocal.current);

        const targetScale = 1 / Math.max(0.1, grp.scale.x);
        const rxDelta = HELD_DECK_ROT[0] - ACTIVE_PACK_TEAR_POSE.rot[0];

        innerCardsRef.current.position.set(
          THREE.MathUtils.lerp(-0.08, tmpTargetLocal.current.x, easeOut),
          THREE.MathUtils.lerp(0, tmpTargetLocal.current.y, easeOut),
          THREE.MathUtils.lerp(-0.048, tmpTargetLocal.current.z, easeOut),
        );
        innerCardsRef.current.rotation.set(
          THREE.MathUtils.lerp(0, rxDelta, easeOut),
          0,
          THREE.MathUtils.lerp(0, HELD_DECK_ROT[2], easeOut),
        );
        innerCardsRef.current.scale.setScalar(
          THREE.MathUtils.lerp(0.96, targetScale, easeOut),
        );
      }

      if (st.exitT >= 1 && !runtimeRefs.activePackTornOut) {
        runtimeRefs.activePackTornOut = true;
        setExiting(false);
        completeTear();
      }
    }
  });

  const handleStripPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'PACK_TEARING' || exiting) return;
    e.stopPropagation();
    soundEngine.unlock();

    const st = animRef.current;
    st.dragging = true;
    st.momentum = 0;
    st.lastPointerY = e.clientY;
    st.lastTimeMs = performance.now();
    document.body.style.cursor = 'grabbing';

    const onMove = (mv: PointerEvent) => {
      if (!st.dragging || exiting) return;
      const nowMs = performance.now();
      const dtSec = Math.max(0.008, (nowMs - st.lastTimeMs) / 1000);
      const dyPx = Math.max(0, mv.clientY - st.lastPointerY);
      st.lastPointerY = mv.clientY;
      st.lastTimeMs = nowMs;

      const resistance = Math.max(0.4, usePackStore.getState().tuning.tearResistance);
      // Slight extra tactile resistance right before t=0.05 and t=0.85
      let localResist = resistance;
      if (st.targetProgress < 0.05) localResist *= 1.35;
      else if (st.targetProgress > 0.78 && st.targetProgress < 0.86) localResist *= 1.45;

      const tearSpanPx = Math.min(235, Math.max(125, window.innerHeight * 0.46));
      const deltaT = (dyPx / tearSpanPx) / localResist;
      st.targetProgress = Math.min(1, st.targetProgress + deltaT);
      st.dragVelocity = deltaT / dtSec;

      if (dyPx > 0.2) {
        soundEngine.updateTearCrinkle(st.dragVelocity, st.targetProgress);
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      st.dragging = false;
      document.body.style.cursor = '';

      const flickSens = usePackStore.getState().tuning.flickSensitivity;
      if (st.dragVelocity > 0.65 && st.targetProgress > 0.04) {
        // Carry downward flick momentum smoothly past t >= 0.90
        st.momentum = st.dragVelocity * 1.15 * flickSens;
      } else {
        st.momentum = 0;
        soundEngine.stopTearCrinkle();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  if (phase !== 'PACK_TEARING' && !exiting) {
    return null;
  }

  return (
    <group ref={groupRef} position={ACTIVE_PACK_TEAR_POSE.pos} rotation={ACTIVE_PACK_TEAR_POSE.rot}>
      {/* Dark inner sleeve cavity visible behind the curling tear seam */}
      {!exiting && (
        <mesh position={[-0.02, 0, -0.096]}>
          <boxGeometry args={[PACK_DIMS.width - 0.1, PACK_DIMS.height - 0.18, 0.04]} />
          <meshStandardMaterial color="#18120E" roughness={0.92} metalness={0.05} />
        </mesh>
      )}

      {/* Stacked card deck glimpsed inside the gilded foil pouch and gliding into left-hand hold */}
      <mesh
        ref={innerCardsRef}
        position={[-0.08, 0, -0.048]}
        material={innerDeckMats}
        castShadow
      >
        <boxGeometry args={[CARD_DIMS.width * 0.96, CARD_DIMS.height * 0.98, 0.055]} />
      </mesh>

      {/* Main pillowed gilded parchment pouch body */}
      <mesh
        ref={bodyMeshRef}
        position={[-STRIP_WIDTH / 2, 0, 0.02]}
        material={bodyMat}
        castShadow
      >
        <planeGeometry args={[BODY_WIDTH, PACK_DIMS.height, 14, 24]} />
      </mesh>

      {/* Detachable vertical right-edge tear strip with vertex curl */}
      <mesh
        ref={stripMeshRef}
        position={[STRIP_REST_X, 0, 0.036]}
        material={stripMat}
        castShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          setStripHovered(true);
        }}
        onPointerOut={() => setStripHovered(false)}
        onPointerDown={handleStripPointerDown}
      >
        <planeGeometry args={[STRIP_WIDTH, PACK_DIMS.height, 6, 40]} />
      </mesh>

      {/* Generous invisible hitbox along the right seam so grabbing feels effortless */}
      {!exiting && (
        <mesh
          position={[STRIP_REST_X + 0.08, 0, 0.09]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setStripHovered(true);
          }}
          onPointerOut={() => setStripHovered(false)}
          onPointerDown={handleStripPointerDown}
        >
          <planeGeometry args={[0.78, PACK_DIMS.height + 0.3]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
