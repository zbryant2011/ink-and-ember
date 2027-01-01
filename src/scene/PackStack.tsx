import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { getCrinkleHeightTexture, getPackCoverTexture } from '../render/cardCanvasRenderer';
import { createFoilWrapperMaterial } from '../shaders/FoilWrapperShader';
import { usePackStore } from '../state/packStore';
import { runtimeRefs } from '../state/runtimeRefs';
import { getStackSlotTransform, isInsideDropZone, PACK_DIMS } from './layout';

export function PackStack() {
  const { camera, gl } = useThree();
  const phase = usePackStore((s) => s.phase);
  const remainingPacks = usePackStore((s) => s.remainingPacks);
  const inspectedCardId = usePackStore((s) => s.inspectedCardId);
  const startPackDrag = usePackStore((s) => s.startPackDrag);
  const cancelPackDrag = usePackStore((s) => s.cancelPackDrag);
  const commitPackToCenter = usePackStore((s) => s.commitPackToCenter);

  const [hovered, setHovered] = useState(false);
  const topPackRef = useRef<THREE.Mesh>(null);
  const dragMeshRef = useRef<THREE.Mesh>(null);
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.82), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const hitPt = useMemo(() => new THREE.Vector3(), []);

  const dragVelRef = useRef({ vx: 0, vz: 0, lastX: 0, lastZ: 0 });

  const coverTex = useMemo(() => getPackCoverTexture(), []);
  const crinkleTex = useMemo(() => getCrinkleHeightTexture(), []);
  const stackMat = useMemo(
    () => createFoilWrapperMaterial(coverTex, crinkleTex, false),
    [coverTex, crinkleTex],
  );
  const topMat = useMemo(
    () => createFoilWrapperMaterial(coverTex, crinkleTex, false),
    [coverTex, crinkleTex],
  );

  useEffect(() => {
    return () => {
      stackMat.dispose();
      topMat.dispose();
    };
  }, [stackMat, topMat]);

  const canInteract =
    remainingPacks > 0 &&
    inspectedCardId === null &&
    (phase === 'STACK_READY' || phase === 'PACK_SUMMARY');

  useEffect(() => {
    if (canInteract && hovered) {
      document.body.style.cursor = 'grab';
    } else if (phase === 'PACK_DRAGGING') {
      document.body.style.cursor = 'grabbing';
    } else if (hovered) {
      document.body.style.cursor = '';
    }
    return () => {
      if (canInteract || phase === 'PACK_DRAGGING') {
        document.body.style.cursor = '';
      }
    };
  }, [canInteract, hovered, phase]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    stackMat.uniforms.uTime.value += dt;
    topMat.uniforms.uTime.value += dt;

    topMat.uniforms.uPointerTilt.value.set(
      runtimeRefs.pointerNdc[0] * 0.5,
      runtimeRefs.pointerNdc[1] * 0.4,
    );
    const glintTarget = canInteract && hovered ? 1.0 : phase === 'PACK_SUMMARY' && remainingPacks > 0 ? 0.35 : 0.0;
    topMat.uniforms.uHoverGlint.value = THREE.MathUtils.lerp(
      topMat.uniforms.uHoverGlint.value,
      glintTarget,
      1 - Math.exp(-dt * 10),
    );

    // Subtle lift on top pack when hovered
    const topIndex = Math.max(0, remainingPacks - 1);
    const basePose = getStackSlotTransform(topIndex);
    if (topPackRef.current && phase !== 'PACK_DRAGGING') {
      const liftY = canInteract && hovered ? 0.24 : 0;
      const liftScale = canInteract && hovered ? basePose.scale * 1.04 : basePose.scale;
      topPackRef.current.position.y = THREE.MathUtils.lerp(
        topPackRef.current.position.y,
        basePose.pos[1] + liftY,
        1 - Math.exp(-dt * 14),
      );
      topPackRef.current.scale.setScalar(
        THREE.MathUtils.lerp(topPackRef.current.scale.x, liftScale, 1 - Math.exp(-dt * 14)),
      );
    }

    // Smooth sway & tilt while dragging pack across table
    if (dragMeshRef.current && phase === 'PACK_DRAGGING') {
      const tx = runtimeRefs.dragWorldPos[0];
      const ty = runtimeRefs.dragWorldPos[1];
      const tz = runtimeRefs.dragWorldPos[2];
      const damp = 1 - Math.exp(-dt * 20);
      dragMeshRef.current.position.lerp(hitPt.set(tx, ty, tz), damp);

      const dvx = (tx - dragVelRef.current.lastX) / Math.max(0.008, dt);
      const dvz = (tz - dragVelRef.current.lastZ) / Math.max(0.008, dt);
      dragVelRef.current.vx = THREE.MathUtils.lerp(dragVelRef.current.vx, dvx, 0.35);
      dragVelRef.current.vz = THREE.MathUtils.lerp(dragVelRef.current.vz, dvz, 0.35);
      dragVelRef.current.lastX = tx;
      dragVelRef.current.lastZ = tz;

      const targetRoll = THREE.MathUtils.clamp(-dragVelRef.current.vx * 0.045, -0.35, 0.35);
      const targetPitch = -Math.PI / 2 + THREE.MathUtils.clamp(dragVelRef.current.vz * 0.04 + 0.14, -0.25, 0.42);
      dragMeshRef.current.rotation.x = THREE.MathUtils.lerp(dragMeshRef.current.rotation.x, targetPitch, damp);
      dragMeshRef.current.rotation.y = THREE.MathUtils.lerp(dragMeshRef.current.rotation.y, targetRoll, damp);
      dragMeshRef.current.rotation.z = THREE.MathUtils.lerp(dragMeshRef.current.rotation.z, 0, damp);
    }
  });

  const handleTopPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!canInteract) return;
    e.stopPropagation();
    soundEngine.unlock();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const topPose = getStackSlotTransform(remainingPacks - 1);
    let dragging = false;

    const projectToDragPlane = (clientX: number, clientY: number): [number, number, number] => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const pt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dragPlane, pt)) {
        return [
          THREE.MathUtils.clamp(pt.x, -7.0, 7.0),
          0.95,
          THREE.MathUtils.clamp(pt.z, -3.9, 3.9),
        ];
      }
      return [...topPose.pos] as [number, number, number];
    };

    const onMove = (mv: PointerEvent) => {
      const dist = Math.hypot(mv.clientX - startClientX, mv.clientY - startClientY);
      if (!dragging && dist >= 6) {
        dragging = true;
        const p = projectToDragPlane(mv.clientX, mv.clientY);
        runtimeRefs.dragWorldPos = p;
        runtimeRefs.dragInDropZone = isInsideDropZone(p[0], p[2]);
        dragVelRef.current = { vx: 0, vz: 0, lastX: p[0], lastZ: p[2] };
        soundEngine.playPackPickup();
        startPackDrag();
      }
      if (dragging) {
        const p = projectToDragPlane(mv.clientX, mv.clientY);
        runtimeRefs.dragWorldPos = p;
        runtimeRefs.dragInDropZone = isInsideDropZone(p[0], p[2]);
      }
    };

    const onUp = (up: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      const dist = Math.hypot(up.clientX - startClientX, up.clientY - startClientY);

      if (!dragging && dist < 10) {
        // Click: instant auto-fly straight to center mat
        runtimeRefs.packLaunchOrigin = [...topPose.pos];
        soundEngine.playPackPickup();
        commitPackToCenter();
      } else if (dragging) {
        if (runtimeRefs.dragInDropZone) {
          runtimeRefs.packLaunchOrigin = [...runtimeRefs.dragWorldPos];
          commitPackToCenter();
        } else {
          cancelPackDrag();
          soundEngine.playCardSnapBack();
        }
        runtimeRefs.dragInDropZone = false;
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  if (phase === 'BOX_IDLE' || phase === 'BOX_OPENING' || remainingPacks <= 0) {
    return null;
  }

  const staticCount = phase === 'PACK_DRAGGING' ? remainingPacks - 1 : remainingPacks;
  const topStaticIndex = staticCount - 1;

  return (
    <group>
      {Array.from({ length: staticCount }).map((_, idx) => {
        const pose = getStackSlotTransform(idx);
        const isTop = idx === topStaticIndex && phase !== 'PACK_DRAGGING';
        return (
          <mesh
            key={idx}
            ref={isTop ? topPackRef : undefined}
            position={pose.pos}
            rotation={pose.rot}
            scale={pose.scale}
            material={isTop ? topMat : stackMat}
            castShadow
            receiveShadow
            onPointerOver={
              isTop
                ? (e) => {
                    e.stopPropagation();
                    setHovered(true);
                  }
                : undefined
            }
            onPointerOut={isTop ? () => setHovered(false) : undefined}
            onPointerDown={isTop ? handleTopPointerDown : undefined}
          >
            <boxGeometry args={[PACK_DIMS.width, PACK_DIMS.height, PACK_DIMS.thickness * 0.7]} />
          </mesh>
        );
      })}

      {/* Actively dragged pack hovering over the tabletop */}
      {phase === 'PACK_DRAGGING' && (
        <mesh
          ref={dragMeshRef}
          position={runtimeRefs.dragWorldPos}
          rotation={[-Math.PI / 2 + 0.14, 0, 0]}
          scale={0.86}
          material={topMat}
          castShadow
        >
          <boxGeometry args={[PACK_DIMS.width, PACK_DIMS.height, PACK_DIMS.thickness * 0.72]} />
        </mesh>
      )}
    </group>
  );
}
