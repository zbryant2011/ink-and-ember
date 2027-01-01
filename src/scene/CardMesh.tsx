import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { getCardEscalationTier, type PackCardInstance } from '../data/types';
import {
  getCardBackTexture,
  getCardFrontTexture,
  getFoilMaskTexture,
} from '../render/cardCanvasRenderer';
import { createGildedFoilMaterial } from '../shaders/GildedFoilShader';
import { usePackStore } from '../state/packStore';
import { addCameraTrauma, runtimeRefs } from '../state/runtimeRefs';
import { ESCALATION_PROFILES } from '../state/tuningConfig';
import {
  CARD_DIMS,
  getCardStackSlotTransform,
  getSharedRoundedCardGeometries,
  getSpreadSlotTransform,
} from './layout';
import { emitDustRing, emitEmberSparks, emitGildedRays, emitPeekSpark } from './ParticleLayer';

interface CardMeshProps {
  instance: PackCardInstance;
  totalCards: number;
  sweepOut?: boolean;
  sweepDelay?: number;
}

const COMMIT_PEEK_RAD = THREE.MathUtils.degToRad(28);
const MAX_PEEK_RAD = THREE.MathUtils.degToRad(68);

export function CardMesh({
  instance,
  totalCards,
  sweepOut = false,
  sweepDelay = 0,
}: CardMeshProps) {
  const { camera } = useThree();
  const phase = usePackStore((s) => s.phase);
  const revealedCardIds = usePackStore((s) => s.revealedCardIds);
  const landedCardIds = usePackStore((s) => s.landedCardIds);
  const doubleHitRevealed = usePackStore((s) => s.doubleHitRevealed);
  const inspectedCardId = usePackStore((s) => s.inspectedCardId);
  const commitCardFlip = usePackStore((s) => s.commitCardFlip);
  const markCardLanded = usePackStore((s) => s.markCardLanded);
  const setInspectedCard = usePackStore((s) => s.setInspectedCard);

  const isRevealed = revealedCardIds.includes(instance.instanceId);
  const isLanded = landedCardIds.includes(instance.instanceId);
  const isTopUnrevealed =
    phase === 'CARDS_REVEALING' &&
    !sweepOut &&
    revealedCardIds.length === instance.slotIndex;
  const isInspected = phase === 'PACK_SUMMARY' && inspectedCardId === instance.instanceId;

  const tier = useMemo(() => getCardEscalationTier(instance), [instance]);
  const profile = ESCALATION_PROFILES[tier];

  const geos = useMemo(() => getSharedRoundedCardGeometries(), []);
  const frontTex = useMemo(() => getCardFrontTexture(instance), [instance]);
  const foilMask = useMemo(
    () => getFoilMaskTexture(instance.frameTreatment),
    [instance.frameTreatment],
  );
  const backTex = useMemo(() => getCardBackTexture(), []);

  const frontMat = useMemo(
    () => createGildedFoilMaterial(frontTex, foilMask, instance.isGildedFoil),
    [frontTex, foilMask, instance.isGildedFoil],
  );
  const backMat = useMemo(
    () => createGildedFoilMaterial(backTex, foilMask, false),
    [backTex, foilMask],
  );
  const edgeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: instance.isGildedFoil ? '#D8B165' : '#433529',
        roughness: instance.isGildedFoil ? 0.28 : 0.72,
        metalness: instance.isGildedFoil ? 0.8 : 0.12,
      }),
    [instance.isGildedFoil],
  );

  useEffect(() => {
    const glowCol = new THREE.Color(profile.glowColor);
    frontMat.uniforms.uGlowColor.value.copy(glowCol);
    backMat.uniforms.uGlowColor.value.copy(glowCol);
  }, [profile.glowColor, frontMat, backMat]);

  useEffect(() => {
    return () => {
      frontMat.dispose();
      backMat.dispose();
      edgeMat.dispose();
    };
  }, [frontMat, backMat, edgeMat]);

  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const stackPose = useMemo(
    () => getCardStackSlotTransform(instance.slotIndex, totalCards),
    [instance.slotIndex, totalCards],
  );
  const showFourHero = doubleHitRevealed || instance.slotRole === 'double_hit';
  const spreadPose = useMemo(
    () => getSpreadSlotTransform(instance.spreadIndex, showFourHero),
    [instance.spreadIndex, showFourHero],
  );

  const animRef = useRef({
    peeking: false,
    peekAngle: 0,
    peekVel: 0,
    peakRecentVel: 0,
    lastVelUpdateMs: 0,
    peekPitch: 0,
    flipT: 0,
    flipActive: false,
    flipCompleted: false,
    flipStartPos: new THREE.Vector3(...stackPose.pos),
    flipStartRot: new THREE.Vector3(...stackPose.rot),
    impactT: 0,
    impactActive: false,
    sweepElapsed: 0,
    hoverTiltX: 0,
    hoverTiltY: 0,
    lastSparkTime: 0,
    escalationActive: false,
  });

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpCamDir = useMemo(() => new THREE.Vector3(), []);
  const tmpCamRight = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpTiltQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(0, 0, 0, 'XYZ'), []);

  // Ensure initial pose snaps cleanly to the face-down stack (or spread when sweeping out)
  useEffect(() => {
    const grp = groupRef.current;
    if (!grp) return;
    if (sweepOut) {
      grp.position.set(...spreadPose.pos);
      grp.rotation.set(...spreadPose.rot);
      grp.scale.setScalar(spreadPose.scale);
    } else if (!isRevealed) {
      grp.position.set(...stackPose.pos);
      grp.rotation.set(...stackPose.rot);
      grp.scale.setScalar(stackPose.scale);
    }
  }, [instance.instanceId, sweepOut]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger parabolic flip when store marks this card revealed
  useEffect(() => {
    if (sweepOut || !isRevealed || animRef.current.flipActive || animRef.current.flipCompleted) {
      return;
    }
    const saved = runtimeRefs.peekOriginByCardId[instance.instanceId];
    if (saved) {
      animRef.current.flipStartPos.set(...saved.pos);
      animRef.current.flipStartRot.set(...saved.rot);
      delete runtimeRefs.peekOriginByCardId[instance.instanceId];
    } else if (groupRef.current) {
      animRef.current.flipStartPos.copy(groupRef.current.position);
      animRef.current.flipStartRot.set(
        groupRef.current.rotation.x,
        groupRef.current.rotation.y,
        groupRef.current.rotation.z,
      );
    } else {
      animRef.current.flipStartPos.set(...stackPose.pos);
      animRef.current.flipStartRot.set(...stackPose.rot);
    }
    animRef.current.flipT = 0;
    animRef.current.flipActive = true;
    animRef.current.peeking = false;
    soundEngine.playCardFlipLaunch(tier);
  }, [isRevealed, sweepOut, instance.instanceId, stackPose, tier]);

  // Stop escalation audio cleanly if no longer top unrevealed or unmounting
  useEffect(() => {
    if (!isTopUnrevealed && animRef.current.escalationActive) {
      animRef.current.escalationActive = false;
      soundEngine.stopHoldEscalation();
    }
    return () => {
      if (animRef.current.escalationActive) {
        animRef.current.escalationActive = false;
        soundEngine.stopHoldEscalation();
      }
    };
  }, [isTopUnrevealed]);

  useEffect(() => {
    animRef.current.hoverTiltX = 0;
    animRef.current.hoverTiltY = 0;
  }, [isInspected]);

  useEffect(() => {
    if (hovered && (isTopUnrevealed || (phase === 'PACK_SUMMARY' && isLanded))) {
      document.body.style.cursor = animRef.current.peeking ? 'grabbing' : 'pointer';
    } else if (hovered) {
      document.body.style.cursor = '';
    }
  }, [hovered, isTopUnrevealed, phase, isLanded]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const tNow = clock.getElapsedTime();
    frontMat.uniforms.uTime.value = tNow;
    backMat.uniforms.uTime.value = tNow;

    const grp = groupRef.current;
    if (!grp) return;

    const st = animRef.current;
    const { tuning } = usePackStore.getState();

    // Sweeping old cards cleanly off left edge when pulling next pack
    if (sweepOut) {
      st.sweepElapsed += dt;
      if (st.sweepElapsed >= sweepDelay) {
        const localT = Math.min(1, (st.sweepElapsed - sweepDelay) / 0.42);
        const easeIn = localT * localT;
        grp.position.x = THREE.MathUtils.lerp(spreadPose.pos[0], -12.5, easeIn);
        grp.position.y = spreadPose.pos[1] + Math.sin(localT * Math.PI) * 0.35;
        grp.rotation.z = spreadPose.rot[2] + easeIn * 0.45;
        const opacity = Math.max(0, 1 - localT * 1.15);
        frontMat.uniforms.uOpacity.value = opacity;
        backMat.uniforms.uOpacity.value = opacity;
      }
      return;
    }

    // 1. Hovering face-down deck ("held in left hand" feel with breathing, sway, recoil & slow-roll peek)
    if (!isRevealed) {
      const targetPos = tmpVec.set(...stackPose.pos);

      // Shared organic left-hand hold motion (identical across all unrevealed cards)
      const bobY = Math.sin(tNow * 1.85) * 0.032 + Math.sin(tNow * 0.9) * 0.015;
      const swayX = Math.cos(tNow * 1.45) * 0.016;
      const swayZ = Math.sin(tNow * 1.2) * 0.022;
      const pointerLeanX = runtimeRefs.pointerNdc[1] * 0.028;
      const pointerLeanZ = -runtimeRefs.pointerNdc[0] * 0.028;

      const dealAgeSec = (performance.now() - runtimeRefs.lastCardDealTimeMs) / 1000;
      const recoil =
        runtimeRefs.lastCardDealTimeMs > 0 && dealAgeSec >= 0 && dealAgeSec < 0.22
          ? Math.sin((dealAgeSec / 0.22) * Math.PI) * Math.exp(-dealAgeSec * 9)
          : 0;

      targetPos.x += swayX;
      targetPos.y += bobY - recoil * 0.09;
      targetPos.z += swayZ;

      let targetRotX = stackPose.rot[0] + pointerLeanX + recoil * 0.055;
      let targetRotY = stackPose.rot[1];
      let targetRotZ = stackPose.rot[2] + pointerLeanZ;
      let glow = 0;

      if (isTopUnrevealed) {
        if (st.peeking) {
          const esc = THREE.MathUtils.clamp(st.peekAngle / MAX_PEEK_RAD, 0, 1);
          targetPos.y += 0.16 + esc * 0.48;
          targetPos.x += 0.12 + esc * 0.52;
          targetPos.z += esc * 0.15 - st.peekPitch * 0.22;
          targetRotX = stackPose.rot[0] + esc * 0.18 + st.peekPitch * 0.32;
          targetRotY = Math.PI - st.peekAngle;
          targetRotZ = stackPose.rot[2] * (1 - esc * 0.5);

          glow = THREE.MathUtils.lerp(profile.hoverGlow, profile.maxGlow, esc);
          if (tier !== 'common') {
            soundEngine.setHoldEscalation(tier, esc);
            st.escalationActive = true;
            if (tNow - st.lastSparkTime > (tier === 'mythic_bonus' ? 0.055 : 0.11)) {
              st.lastSparkTime = tNow;
              emitPeekSpark(grp.position.x, grp.position.y + 0.12, grp.position.z, profile.glowColor);
            }
          }
        } else {
          // Decay back to held deck gently when released < 28deg
          st.peekAngle = THREE.MathUtils.lerp(st.peekAngle, 0, 1 - Math.exp(-dt * 12));
          st.peekPitch = THREE.MathUtils.lerp(st.peekPitch, 0, 1 - Math.exp(-dt * 12));
          if (hovered) {
            // Subtle thumb slide forward/right ready to deal
            targetPos.y += 0.11;
            targetPos.x += 0.1;
            targetRotZ -= 0.04;
            glow = profile.hoverGlow;
            if (tier !== 'common') {
              soundEngine.setHoldEscalation(tier, 0.22);
              st.escalationActive = true;
            }
          } else {
            glow = 0;
            if (st.escalationActive) {
              st.escalationActive = false;
              soundEngine.stopHoldEscalation();
            }
          }
        }
      }

      const damp = 1 - Math.exp(-dt * (st.peeking ? 22 : 13));
      grp.position.lerp(targetPos, damp);
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, targetRotX, damp);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, damp);
      grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, targetRotZ, damp);

      backMat.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(
        backMat.uniforms.uGlowIntensity.value,
        glow,
        1 - Math.exp(-dt * 10),
      );
      frontMat.uniforms.uGlowIntensity.value = backMat.uniforms.uGlowIntensity.value;
      return;
    }

    // 2. Parabolic dealing flip arc from hovering left-hand pose -> apex hang -> kerplunk impact
    if (st.flipActive) {
      const flipSec = (profile.flipDurationMs / 1000) / Math.max(0.35, tuning.flipSpeedScale);
      const hangSec = (profile.apexHangMs / 1000) * Math.max(0, tuning.apexHangScale);
      const totalSec = Math.max(0.18, flipSec + hangSec);

      st.flipT = Math.min(1, st.flipT + dt / totalSec);
      const splitApex = flipSec * 0.55;
      const elapsedSec = st.flipT * totalSec;

      let u: number;
      let arcLift: number;
      if (elapsedSec < splitApex) {
        const p = elapsedSec / Math.max(0.01, splitApex);
        u = p * 0.5;
        arcLift = Math.sin(p * Math.PI * 0.5);
      } else if (elapsedSec < splitApex + hangSec) {
        // Dramatic mid-air apex hang proportional to card rarity
        const h = (elapsedSec - splitApex) / Math.max(0.001, hangSec);
        u = 0.5 + h * 0.08;
        arcLift = 1.0 + Math.sin(h * Math.PI) * 0.08;
      } else {
        const q = (elapsedSec - splitApex - hangSec) / Math.max(0.01, totalSec - splitApex - hangSec);
        u = THREE.MathUtils.lerp(hangSec > 0 ? 0.58 : 0.5, 1.0, q * q);
        arcLift = Math.max(0, Math.cos(q * Math.PI * 0.5));
      }

      const endPos = spreadPose.pos;
      const peakHeight =
        tier === 'common' ? 0.88 : tier === 'uncommon' ? 1.25 : tier === 'rare' ? 1.75 : 2.25;

      grp.position.set(
        THREE.MathUtils.lerp(st.flipStartPos.x, endPos[0], u),
        THREE.MathUtils.lerp(st.flipStartPos.y, endPos[1], u) + arcLift * peakHeight,
        THREE.MathUtils.lerp(st.flipStartPos.z, endPos[2], u) + arcLift * 0.28,
      );

      const spinU = Math.min(1, u * 1.08);
      grp.rotation.set(
        THREE.MathUtils.lerp(st.flipStartRot.x, spreadPose.rot[0], spinU),
        THREE.MathUtils.lerp(st.flipStartRot.y, 0, spinU),
        THREE.MathUtils.lerp(st.flipStartRot.z, spreadPose.rot[2], spinU),
      );

      const s = THREE.MathUtils.lerp(1.0, spreadPose.scale, u) + arcLift * 0.1;
      grp.scale.setScalar(s);

      frontMat.uniforms.uGlowIntensity.value = profile.maxGlow * arcLift;
      backMat.uniforms.uGlowIntensity.value = profile.maxGlow * arcLift;
      frontMat.uniforms.uTilt.value.set(Math.sin(u * Math.PI) * 0.85, arcLift * 0.65);

      if (st.flipT >= 1) {
        st.flipActive = false;
        st.flipCompleted = true;
        st.impactActive = true;
        st.impactT = 0;

        if (st.escalationActive) {
          st.escalationActive = false;
          soundEngine.stopHoldEscalation();
        }

        // Kerplunk impact payoff scaled by rarity tier!
        soundEngine.playCardKerplunk(tier);
        addCameraTrauma(profile.trauma, tuning.shakeIntensity);

        if (tier === 'common') {
          emitDustRing(endPos[0], 0.04, endPos[2], 8, 0.72, '#C8B89A');
        } else if (tier === 'uncommon') {
          emitDustRing(endPos[0], 0.04, endPos[2], 12, 0.92, '#A7D8D0');
          emitEmberSparks(endPos[0], 0.1, endPos[2], 10, '#9AD8D0', 0.68);
        } else if (tier === 'rare') {
          emitDustRing(endPos[0], 0.04, endPos[2], 16, 1.2, '#E9C470');
          emitEmberSparks(endPos[0], 0.12, endPos[2], 22, '#F2BE54', 0.95);
        } else {
          emitDustRing(endPos[0], 0.04, endPos[2], 20, 1.48, '#F4A65E');
          emitEmberSparks(endPos[0], 0.15, endPos[2], 38, '#F58E38', 1.22);
          emitGildedRays(endPos[0], 0.05, endPos[2], '#F5BA5E', 12);
        }

        markCardLanded(instance.instanceId);
      }
      return;
    }

    // 3. Landed in 2-row tavern spread (or lifted into Hero Inspect focus)
    if (st.impactActive) {
      st.impactT = Math.min(1, st.impactT + dt / 0.24);
      const decay = 1 - st.impactT;
      const squashAmt = 0.11 * tuning.kerplunkSquash * (tier === 'mythic_bonus' ? 1.45 : tier === 'rare' ? 1.2 : 0.85);
      const bounce = Math.sin(st.impactT * Math.PI * 2.5) * squashAmt * decay;
      grp.scale.set(
        spreadPose.scale * (1 + bounce * 0.65),
        spreadPose.scale * (1 + bounce * 0.65),
        spreadPose.scale * (1 - bounce * 0.8),
      );
      if (st.impactT >= 1) {
        st.impactActive = false;
      }
    }

    const damp = 1 - Math.exp(-dt * 10);
    if (isInspected) {
      // Lift smoothly toward camera in hero inspect pose, following horizontal swipe drags live
      const draggingInspect = runtimeRefs.inspectDragging;
      const dragNorm = draggingInspect ? runtimeRefs.inspectDragOffsetX : 0;
      tmpCamDir.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      tmpCamRight.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
      tmpVec
        .copy(camera.position)
        .addScaledVector(tmpCamDir, 4.9)
        .addScaledVector(tmpCamRight, dragNorm * 1.45);
      const inspectDamp = 1 - Math.exp(-dt * (draggingInspect ? 24 : 12.5));
      grp.position.lerp(tmpVec, inspectDamp);

      tmpQuat.copy(camera.quaternion);
      const tiltX = draggingInspect ? 0 : st.hoverTiltX * 0.34;
      const tiltY = draggingInspect ? dragNorm * 0.28 : st.hoverTiltY * 0.34;
      const tiltZ = draggingInspect ? -dragNorm * 0.1 : 0;
      tmpEuler.set(tiltX, tiltY, tiltZ, 'XYZ');
      tmpTiltQuat.setFromEuler(tmpEuler);
      tmpQuat.multiply(tmpTiltQuat);
      grp.quaternion.slerp(tmpQuat, inspectDamp);

      grp.scale.lerp(tmpVec.set(1.38, 1.38, 1.38), inspectDamp);
      frontMat.uniforms.uTilt.value.set(
        draggingInspect ? dragNorm * 1.1 : st.hoverTiltY * 1.15,
        draggingInspect ? 0 : st.hoverTiltX * 1.15,
      );
      frontMat.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(
        frontMat.uniforms.uGlowIntensity.value,
        instance.isGildedFoil || tier === 'mythic_bonus' ? 0.38 : 0.1,
        inspectDamp,
      );
    } else {
      const hoverLift = hovered && phase === 'PACK_SUMMARY' ? 0.14 : 0;
      const hoverScale = hovered && phase === 'PACK_SUMMARY' ? spreadPose.scale * 1.07 : spreadPose.scale;
      grp.position.lerp(
        tmpVec.set(spreadPose.pos[0], spreadPose.pos[1] + hoverLift, spreadPose.pos[2]),
        damp,
      );
      const tiltPitch = hovered ? st.hoverTiltX * 0.24 : 0;
      const tiltRoll = hovered ? st.hoverTiltY * 0.24 : 0;
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, spreadPose.rot[0] + tiltPitch, damp);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, spreadPose.rot[1] + tiltRoll, damp);
      grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, spreadPose.rot[2], damp);

      if (!st.impactActive) {
        grp.scale.lerp(tmpVec.set(hoverScale, hoverScale, hoverScale), damp);
      }

      frontMat.uniforms.uTilt.value.lerp(
        new THREE.Vector2(hovered ? st.hoverTiltY * 1.25 : 0, hovered ? st.hoverTiltX * 1.25 : 0),
        damp,
      );
      const ambientGlow =
        instance.slotRole === 'double_hit'
          ? 0.24 + 0.12 * Math.sin(tNow * 3.1)
          : hovered && phase === 'PACK_SUMMARY'
            ? profile.hoverGlow * 0.55
            : 0;
      frontMat.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(
        frontMat.uniforms.uGlowIntensity.value,
        ambientGlow,
        damp,
      );
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isLanded || sweepOut) return;
    const localPt = e.point.clone();
    if (groupRef.current) {
      groupRef.current.worldToLocal(localPt);
      animRef.current.hoverTiltY = THREE.MathUtils.clamp(localPt.x / (CARD_DIMS.width * 0.5), -1, 1);
      animRef.current.hoverTiltX = THREE.MathUtils.clamp(-localPt.y / (CARD_DIMS.height * 0.5), -1, 1);
    }
  };

  const commitWithPoseSnapshot = () => {
    const grp = groupRef.current;
    if (grp) {
      runtimeRefs.peekOriginByCardId[instance.instanceId] = {
        pos: [grp.position.x, grp.position.y, grp.position.z],
        rot: [grp.rotation.x, grp.rotation.y, grp.rotation.z],
      };
    }
    runtimeRefs.lastCardDealTimeMs = performance.now();
    commitCardFlip(instance.instanceId);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (sweepOut) return;
    if (isTopUnrevealed) {
      e.stopPropagation();
      soundEngine.unlock();

      const startX = e.clientX;
      const startY = e.clientY;
      const startMs = performance.now();
      let lastX = startX;
      let lastY = startY;
      let lastMs = startMs;
      let dragging = false;
      const st = animRef.current;
      st.peekVel = 0;
      st.peakRecentVel = 0;
      st.lastVelUpdateMs = startMs;
      st.peekPitch = 0;

      const onMove = (mv: PointerEvent) => {
        const dx = mv.clientX - startX;
        const dy = mv.clientY - startY;
        const dist = Math.hypot(dx, dy);
        if (!dragging && dist >= 8) {
          dragging = true;
          st.peeking = true;
          document.body.style.cursor = 'grabbing';
        }
        if (dragging) {
          const now = performance.now();
          const dtSec = Math.max(0.008, (now - lastMs) / 1000);
          const stepDx = mv.clientX - lastX;
          const stepDy = mv.clientY - lastY;
          lastX = mv.clientX;
          lastY = mv.clientY;
          lastMs = now;

          // Pull right or upward to peel corner & slow-roll card effortlessly on mobile/desktop
          const peekSpanPx = Math.min(
            135,
            Math.max(82, Math.min(window.innerWidth, window.innerHeight) * 0.28),
          );
          const rightPull = Math.max(0, dx);
          const upPull = Math.max(0, -dy);
          const pullPx = Math.hypot(rightPull, upPull);
          st.peekAngle = THREE.MathUtils.clamp((pullPx / peekSpanPx) * MAX_PEEK_RAD, 0, MAX_PEEK_RAD);
          st.peekPitch = THREE.MathUtils.clamp((upPull / peekSpanPx) * 1.15, 0, 1.15);

          const stepPull = Math.hypot(Math.max(0, stepDx), Math.max(0, -stepDy));
          const instVel = ((stepPull / peekSpanPx) * MAX_PEEK_RAD) / dtSec;
          const decay = Math.exp(-dtSec / 0.09);
          st.peekVel = instVel;
          st.peakRecentVel = Math.max(instVel, st.peakRecentVel * decay);
          st.lastVelUpdateMs = now;
        }
      };

      const onUp = (up: PointerEvent) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        document.body.style.cursor = '';

        const now = performance.now();
        const dist = Math.hypot(up.clientX - startX, up.clientY - startY);
        const elapsedMs = now - startMs;

        if ((!dragging && dist < 14) || (dist < 14 && elapsedMs < 280)) {
          // Quick tap: rhythmic kerplunk flip immediately
          st.peeking = false;
          commitWithPoseSnapshot();
          return;
        }

        if (dragging) {
          const effectiveFlickVel =
            st.peakRecentVel * Math.exp(-Math.max(0, (now - st.lastVelUpdateMs) / 1000) / 0.09);
          const commitByAngle = st.peekAngle >= COMMIT_PEEK_RAD;
          const commitByFlick =
            st.peekAngle >= THREE.MathUtils.degToRad(10) && effectiveFlickVel >= 1.15;
          st.peeking = false;
          if (commitByAngle || commitByFlick) {
            commitWithPoseSnapshot();
          } else {
            // Released early below ~28deg without flick: snap softly back face-down
            soundEngine.playCardSnapBack();
            soundEngine.stopHoldEscalation();
            st.escalationActive = false;
          }
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (sweepOut) return;
    if (phase === 'PACK_SUMMARY' && isLanded) {
      if (performance.now() < runtimeRefs.suppressInspectClickUntilMs) return;
      e.stopPropagation();
      soundEngine.unlock();
      if (isInspected) {
        setInspectedCard(null);
      } else {
        soundEngine.playCardSlide();
        setInspectedCard(instance.instanceId);
      }
    }
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        if (isTopUnrevealed || (phase === 'PACK_SUMMARY' && isLanded)) {
          e.stopPropagation();
          setHovered(true);
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        animRef.current.hoverTiltX = 0;
        animRef.current.hoverTiltY = 0;
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <mesh geometry={geos.edgeGeo} material={edgeMat} castShadow={!isInspected} receiveShadow />
      <mesh geometry={geos.frontGeo} material={frontMat} receiveShadow />
      <mesh geometry={geos.backGeo} material={backMat} receiveShadow />
    </group>
  );
}
