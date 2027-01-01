import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getPlaymatTextures, getWalnutWoodTexture } from '../render/cardCanvasRenderer';
import { usePackStore } from '../state/packStore';
import { runtimeRefs } from '../state/runtimeRefs';
import {
  applyTraumaShake,
  computePlaymatBounds,
  computeResponsiveDistance,
  createTraumaShakeScratch,
} from './cameraRig';
import { DROP_ZONE, PACK_STACK_ANCHOR } from './layout';

export function TableStage() {
  const { camera, size } = useThree();
  const phase = usePackStore((s) => s.phase);
  const remainingPacks = usePackStore((s) => s.remainingPacks);
  const inspectedCardId = usePackStore((s) => s.inspectedCardId);
  const showcasedCardId = usePackStore((s) => s.showcasedCardId);
  const artMode = usePackStore((s) => s.tuning.artMode);
  const cameraPitchDeg = usePackStore((s) => s.tuning.cameraPitchDeg);
  const setInspectedCard = usePackStore((s) => s.setInspectedCard);
  const placeShowcasedCard = usePackStore((s) => s.placeShowcasedCard);
  const dismissFinalSummary = usePackStore((s) => s.dismissFinalSummary);

  const walnutTex = useMemo(() => {
    const t = getWalnutWoodTexture();
    t.repeat.set(3, 2);
    return t;
  }, []);
  const playmat = useMemo(() => getPlaymatTextures(), []);
  const playmatBounds = useMemo(
    () => computePlaymatBounds(size.width / Math.max(1, size.height), cameraPitchDeg),
    [size.width, size.height, cameraPitchDeg],
  );

  const dropRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const revealLightRef = useRef<THREE.PointLight>(null);
  const ambientDimRef = useRef(0);

  const baseCamPos = useRef(new THREE.Vector3(0, 12.9, 6.1));
  const camTargetPos = useRef(new THREE.Vector3(0, 11.18, 5.23));
  const camTargetLook = useRef(new THREE.Vector3(0, 0.08, 0.05));
  const currentLook = useRef(new THREE.Vector3(0, 0.16, -0.15));
  const outPos = useRef(new THREE.Vector3());
  const outLook = useRef(new THREE.Vector3());
  const shakeScratch = useRef(createTraumaShakeScratch());
  const clockRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    clockRef.current += dt;
    const t = clockRef.current;

    const {
      hasEnteredTavern,
      tuning,
      phase: curPhase,
      inspectedCardId: curInspect,
      showcasedCardId: curShowcased,
    } = usePackStore.getState();
    const pitchRad = THREE.MathUtils.degToRad(Math.max(8, Math.min(50, tuning.cameraPitchDeg)));

    // Camera distance & focus targets matching Stage 1..5 dynamic zoom
    let dist = hasEnteredTavern ? 12.25 : 13.6;
    let lookX = 0.0;
    let lookY = hasEnteredTavern ? 0.08 : 0.16;
    let lookZ = hasEnteredTavern ? 0.05 : -0.15;

    if (hasEnteredTavern && tuning.dynamicZoom) {
      if (curPhase === 'PACK_TEARING') {
        dist = 9.05;
        lookX = 0.0;
        lookY = 0.72;
        lookZ = 0.25;
      } else if (curPhase === 'PACK_SUMMARY' && curInspect) {
        dist = 9.8;
        lookX = 0.0;
        lookY = 0.85;
        lookZ = 0.45;
      } else if (curPhase === 'CARDS_REVEALING' && curShowcased) {
        dist = 10.8;
        lookX = 0.0;
        lookY = 0.45;
        lookZ = 0.22;
      } else if (curPhase === 'CARDS_REVEALING') {
        dist = 11.7;
        lookX = -0.35;
        lookY = 0.1;
        lookZ = 0.15;
      }
    }

    // Apply tactile camera punch zoom recoil on impacts and pops
    if (runtimeRefs.cameraPunch > 0.001) {
      dist -= runtimeRefs.cameraPunch * 0.68;
      runtimeRefs.cameraPunch *= Math.exp(-dt * 5.8);
    } else {
      runtimeRefs.cameraPunch = 0;
    }

    const aspect = size.width / Math.max(1, size.height);
    const responsiveDist = computeResponsiveDistance(dist, aspect);

    camTargetLook.current.set(lookX, lookY, lookZ);
    camTargetPos.current.set(
      lookX,
      lookY + responsiveDist * Math.cos(pitchRad),
      lookZ + responsiveDist * Math.sin(pitchRad),
    );

    const damp = 1 - Math.exp(-dt * 4.5);
    baseCamPos.current.lerp(camTargetPos.current, damp);
    currentLook.current.lerp(camTargetLook.current, damp);

    // Trauma-based damped camera shake perpendicular to view ray (no zoom stutter)
    const trauma = runtimeRefs.cameraTrauma;
    if (trauma > 0.001) {
      const roll = applyTraumaShake({
        basePos: baseCamPos.current,
        baseLook: currentLook.current,
        trauma,
        time: t,
        outPos: outPos.current,
        outLook: outLook.current,
        scratch: shakeScratch.current,
      });
      camera.position.copy(outPos.current);
      camera.lookAt(outLook.current);
      camera.rotateZ(roll);
      runtimeRefs.cameraTrauma = Math.max(0, trauma - dt * 2.2);
    } else {
      camera.position.copy(baseCamPos.current);
      camera.lookAt(currentLook.current);
    }

    // Dynamic reveal spotlight & ambient dimming for dramatic Rare/Mythic focus
    ambientDimRef.current = THREE.MathUtils.lerp(
      ambientDimRef.current,
      runtimeRefs.ambientDimTarget,
      1 - Math.exp(-dt * 8.5),
    );
    runtimeRefs.ambientDimTarget *= Math.exp(-dt * 3.8);
    if (runtimeRefs.ambientDimTarget < 0.001) runtimeRefs.ambientDimTarget = 0;
    const dim = ambientDimRef.current;

    if (keyLightRef.current) {
      keyLightRef.current.intensity = 2.35 * (1 - dim);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = 0.92 * (1 - dim * 0.85);
    }
    if (revealLightRef.current) {
      const [rx, ry, rz] = runtimeRefs.revealLightPos;
      revealLightRef.current.position.set(rx, Math.max(1.2, ry + 1.6), rz);
      revealLightRef.current.color.set(runtimeRefs.revealLightColor);
      revealLightRef.current.intensity = runtimeRefs.revealLightIntensity;
      runtimeRefs.revealLightIntensity *= Math.exp(-dt * 4.2);
      if (runtimeRefs.revealLightIntensity < 0.02) runtimeRefs.revealLightIntensity = 0;
    }

    // Subtle sunlit hearth rim breathing
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 10.5 + Math.sin(t * 2.1) * 0.8 + Math.sin(t * 5.7) * 0.35;
    }

    // Center drop-zone ring feedback during pack drag
    if (dropRingMatRef.current) {
      const isDragging = curPhase === 'PACK_DRAGGING';
      const targetOpacity = isDragging ? (runtimeRefs.dragInDropZone ? 0.65 : 0.26) : 0;
      dropRingMatRef.current.opacity = THREE.MathUtils.lerp(
        dropRingMatRef.current.opacity,
        targetOpacity,
        1 - Math.exp(-dt * 12),
      );
      dropRingMatRef.current.color.set(runtimeRefs.dragInDropZone ? '#F4C56A' : '#B98D49');
    }
  });

  const zoneW = DROP_ZONE.maxX - DROP_ZONE.minX;
  const zoneD = DROP_ZONE.maxZ - DROP_ZONE.minZ;
  const zoneCx = (DROP_ZONE.minX + DROP_ZONE.maxX) / 2;
  const zoneCz = (DROP_ZONE.minZ + DROP_ZONE.maxZ) / 2;

  return (
    <group>
      <color attach="background" args={['#2B1D12']} />
      <fog attach="fog" args={['#2B1D12', 26, 48]} />

      {/* Bright Sunlit Craft-Guild Tavern Lighting */}
      <hemisphereLight ref={hemiLightRef} args={['#FFF3DC', '#6B4A2E', 0.92]} />
      <directionalLight
        ref={keyLightRef}
        position={[5.5, 11.5, 4.8]}
        intensity={2.35}
        color="#FFF0D4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-7.5, 6.5, -3.5]} intensity={0.78} color="#BBD7EA" />
      <pointLight
        ref={rimLightRef}
        position={[1.5, 4.2, -3.8]}
        intensity={10.5}
        distance={14}
        decay={2}
        color="#F0B168"
      />
      <pointLight
        ref={revealLightRef}
        position={[0, 1.6, 0]}
        intensity={0}
        distance={11}
        decay={2}
        color="#F5C451"
      />

      {/* Procedural outer wood slab shown only in greybox mode so phase2 has ONE unified tabletop */}
      {artMode === 'greybox' && (
        <mesh
          position={[0, -0.24, 0]}
          receiveShadow
          onClick={(e) => {
            if (showcasedCardId && performance.now() >= runtimeRefs.showcaseLockedUntilMs) {
              e.stopPropagation();
              placeShowcasedCard();
            } else if (inspectedCardId && performance.now() >= runtimeRefs.suppressInspectClickUntilMs) {
              e.stopPropagation();
              setInspectedCard(null);
            }
          }}
        >
          <boxGeometry args={[30, 0.42, 18]} />
          <meshStandardMaterial
            map={walnutTex}
            roughness={0.62}
            metalness={0.04}
            color="#D4A97E"
          />
        </mesh>
      )}

      {/* Unified 16:9 sunlit honey-oak & sage-linen playmat scaled to fill the exact ground frustum */}
      <mesh
        position={[0, 0, playmatBounds.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={(e) => {
          if (showcasedCardId && performance.now() >= runtimeRefs.showcaseLockedUntilMs) {
            e.stopPropagation();
            placeShowcasedCard();
          } else if (inspectedCardId && performance.now() >= runtimeRefs.suppressInspectClickUntilMs) {
            e.stopPropagation();
            setInspectedCard(null);
          }
        }}
      >
        <planeGeometry args={[playmatBounds.width, playmatBounds.height]} />
        <meshStandardMaterial
          map={playmat.color}
          bumpMap={playmat.bump}
          bumpScale={0.014}
          roughness={0.86}
          metalness={0.03}
        />
      </mesh>

      {/* Subtle upper-right corner pack tray plate */}
      <mesh
        position={[PACK_STACK_ANCHOR[0] + 0.16, 0.006, PACK_STACK_ANCHOR[2] + 0.16]}
        rotation={[-Math.PI / 2, 0, -0.04]}
        onClick={(e) => {
          if (phase === 'PACK_SUMMARY' && remainingPacks === 0 && !inspectedCardId) {
            e.stopPropagation();
            dismissFinalSummary();
          }
        }}
      >
        <planeGeometry args={[2.35, 2.85]} />
        <meshStandardMaterial
          color={phase === 'PACK_SUMMARY' && remainingPacks === 0 ? '#4B3422' : '#242925'}
          roughness={0.86}
          metalness={0.08}
          transparent
          opacity={phase === 'PACK_SUMMARY' && remainingPacks === 0 ? 0.55 : 0.0}
        />
      </mesh>
      <mesh
        position={[PACK_STACK_ANCHOR[0] + 0.16, 0.008, PACK_STACK_ANCHOR[2] + 0.16]}
        rotation={[-Math.PI / 2, 0, -0.04]}
      >
        <ringGeometry args={[1.05, 1.09, 48]} />
        <meshBasicMaterial
          color="#C89B54"
          transparent
          opacity={phase === 'PACK_SUMMARY' && remainingPacks === 0 ? 0.45 : 0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Center tear drop-zone brass outline (appears during PACK_DRAGGING) */}
      <mesh
        position={[zoneCx, 0.012, zoneCz]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[Math.min(zoneW, zoneD) * 0.38, Math.min(zoneW, zoneD) * 0.4, 64]} />
        <meshBasicMaterial
          ref={dropRingMatRef}
          color="#C89B54"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
