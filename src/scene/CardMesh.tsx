import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../audio/soundEngine';
import { getCardEscalationTier, isSpecialtyPull, type PackCardInstance } from '../data/types';
import {
  getCardBackTexture,
  getCardFrontTexture,
  getFoilMaskTexture,
} from '../render/cardCanvasRenderer';
import { createGildedFoilMaterial } from '../shaders/GildedFoilShader';
import { usePackStore } from '../state/packStore';
import { addCameraTrauma, runtimeRefs, triggerHaptic } from '../state/runtimeRefs';
import { ESCALATION_PROFILES } from '../state/tuningConfig';
import {
  CARD_DIMS,
  getCardStackSlotTransform,
  getSharedRoundedCardGeometries,
  getSpreadSlotTransform,
} from './layout';
import {
  emitDustRing,
  emitEmberSparks,
  emitGildedRays,
  emitPeekSpark,
  emitShockwaveRing,
} from './ParticleLayer';

let cachedAuraHaloTex: THREE.CanvasTexture | null = null;

function getCardAuraHaloTexture(): THREE.CanvasTexture {
  if (cachedAuraHaloTex) return cachedAuraHaloTex;
  const w = 256;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Soft outer-perimeter rounded halo (transparent center so card art stays crisp)
  const layers = [
    { pad: 42, alpha: 0.22, blur: 24 },
    { pad: 34, alpha: 0.36, blur: 16 },
    { pad: 28, alpha: 0.55, blur: 8 },
  ];
  layers.forEach((layer) => {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${layer.alpha})`;
    ctx.lineWidth = layer.blur;
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = layer.blur;
    const x = layer.pad;
    const y = layer.pad;
    const rw = w - layer.pad * 2;
    const rh = h - layer.pad * 2;
    const r = 22;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + rw - r, y);
    ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
    ctx.lineTo(x + rw, y + rh - r);
    ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
    ctx.lineTo(x + r, y + rh);
    ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedAuraHaloTex = tex;
  return tex;
}

interface CardMeshProps {
  instance: PackCardInstance;
  totalCards: number;
  sweepOut?: boolean;
  sweepDelay?: number;
}

const COMMIT_PEEK_RAD = THREE.MathUtils.degToRad(28);
const MAX_PEEK_RAD = THREE.MathUtils.degToRad(68);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const ROT_Y_MINUS_PI = new THREE.Quaternion().setFromAxisAngle(Y_AXIS, -Math.PI);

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
  const showcasedCardId = usePackStore((s) => s.showcasedCardId);
  const pendingShowcaseCardId = usePackStore((s) => s.pendingShowcaseCardId);
  const commitCardFlip = usePackStore((s) => s.commitCardFlip);
  const enterCardShowcase = usePackStore((s) => s.enterCardShowcase);
  const placeShowcasedCard = usePackStore((s) => s.placeShowcasedCard);
  const markCardLanded = usePackStore((s) => s.markCardLanded);
  const setInspectedCard = usePackStore((s) => s.setInspectedCard);

  const isSpecialty = useMemo(() => isSpecialtyPull(instance), [instance]);
  const isRevealed = revealedCardIds.includes(instance.instanceId);
  const isLanded = landedCardIds.includes(instance.instanceId);
  const isShowcased =
    phase === 'CARDS_REVEALING' && !sweepOut && showcasedCardId === instance.instanceId;
  const isTopUnrevealed =
    phase === 'CARDS_REVEALING' &&
    !sweepOut &&
    showcasedCardId === null &&
    pendingShowcaseCardId === null &&
    revealedCardIds.length === instance.slotIndex;
  const isInspected = phase === 'PACK_SUMMARY' && inspectedCardId === instance.instanceId;

  const tier = useMemo(() => getCardEscalationTier(instance), [instance]);
  const profile = ESCALATION_PROFILES[tier];

  const geos = useMemo(() => getSharedRoundedCardGeometries(), []);
  const auraTex = useMemo(() => getCardAuraHaloTexture(), []);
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
  const auraMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const stackPose = useMemo(
    () => getCardStackSlotTransform(instance.slotIndex, totalCards),
    [instance.slotIndex, totalCards],
  );
  const showFourHero = sweepOut
    ? totalCards > 7
    : doubleHitRevealed || revealedCardIds.length >= 8 || instance.spreadIndex >= 7;
  const spreadPose = useMemo(
    () => getSpreadSlotTransform(instance.spreadIndex, showFourHero),
    [instance.spreadIndex, showFourHero],
  );

  const animRef = useRef({
    pressing: false,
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
    startQuat: new THREE.Quaternion(),
    unflippedStartQuat: new THREE.Quaternion(),
    showcaseBounceT: 1,
    placingActive: false,
    placingT: 0,
    placeStartPos: new THREE.Vector3(),
    placeStartQuat: new THREE.Quaternion(),
    placeStartScale: 1.38,
    impactT: 0,
    impactActive: false,
    sweepElapsed: 0,
    hoverTiltX: 0,
    hoverTiltY: 0,
    lastSparkTime: 0,
    escalationActive: false,
  });
  const activeDragCleanupRef = useRef<(() => void) | null>(null);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);
  const tmpCamDir = useMemo(() => new THREE.Vector3(), []);
  const tmpCamRight = useMemo(() => new THREE.Vector3(), []);
  const tmpCamUp = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpEndQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpSpinQuat = useMemo(() => new THREE.Quaternion(), []);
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
    tmpEuler.set(
      animRef.current.flipStartRot.x,
      animRef.current.flipStartRot.y,
      animRef.current.flipStartRot.z,
      'XYZ',
    );
    animRef.current.startQuat.setFromEuler(tmpEuler);
    animRef.current.unflippedStartQuat.copy(animRef.current.startQuat).multiply(ROT_Y_MINUS_PI);
    animRef.current.flipT = 0;
    animRef.current.flipActive = true;
    animRef.current.peeking = false;
    animRef.current.pressing = false;

    const { tuning } = usePackStore.getState();
    const flipSec = (profile.flipDurationMs / 1000) / Math.max(0.35, tuning.flipSpeedScale);
    const hangSec = (profile.apexHangMs / 1000) * Math.max(0, tuning.apexHangScale);
    const totalSec = Math.max(0.18, flipSec + hangSec);
    soundEngine.playCardFlipLaunch(tier, {
      comboIndex: instance.slotIndex,
      flipDurationSec: totalSec,
      pan: -0.34,
    });
  }, [isRevealed, sweepOut, instance.instanceId, instance.slotIndex, stackPose, tier, profile, tmpEuler]);

  // Stop escalation audio and cancel any active drag cleanly if no longer top unrevealed or unmounting
  useEffect(() => {
    if (!isTopUnrevealed) {
      activeDragCleanupRef.current?.();
      animRef.current.pressing = false;
      animRef.current.peeking = false;
      animRef.current.peekAngle = 0;
      animRef.current.peekPitch = 0;
      if (animRef.current.escalationActive) {
        animRef.current.escalationActive = false;
        soundEngine.stopHoldEscalation();
      }
    }
    return () => {
      activeDragCleanupRef.current?.();
      if (animRef.current.escalationActive) {
        animRef.current.escalationActive = false;
        soundEngine.stopHoldEscalation();
      }
    };
  }, [isTopUnrevealed]);

  useEffect(() => {
    animRef.current.hoverTiltX = 0;
    animRef.current.hoverTiltY = 0;
  }, [isInspected, isShowcased]);

  useEffect(() => {
    if (hovered && (isTopUnrevealed || isShowcased || (phase === 'PACK_SUMMARY' && isLanded))) {
      document.body.style.cursor = animRef.current.peeking ? 'grabbing' : 'pointer';
    } else if (hovered) {
      document.body.style.cursor = '';
    }
  }, [hovered, isTopUnrevealed, isShowcased, phase, isLanded]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const tNow = clock.getElapsedTime();
    frontMat.uniforms.uTime.value = tNow;
    backMat.uniforms.uTime.value = tNow;

    const grp = groupRef.current;
    if (!grp) return;

    const st = animRef.current;
    const storeState = usePackStore.getState();
    const { tuning } = storeState;
    const curShowcased =
      storeState.phase === 'CARDS_REVEALING' &&
      !sweepOut &&
      storeState.showcasedCardId === instance.instanceId;
    const curLanded = storeState.landedCardIds.includes(instance.instanceId);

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
        if (auraMatRef.current) auraMatRef.current.opacity = 0;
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
      let auraTarget = 0;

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
            auraTarget = (tier === 'mythic_bonus' ? 0.85 : tier === 'rare' ? 0.62 : 0.35) * (0.35 + 0.65 * esc);
            if (tier === 'rare' || tier === 'mythic_bonus') {
              const tremble = (tier === 'mythic_bonus' ? 0.016 : 0.009) * (0.4 + 0.6 * esc);
              targetPos.x += Math.sin(tNow * 58) * tremble;
              targetPos.y += Math.cos(tNow * 67) * tremble * 0.7;
              runtimeRefs.revealLightPos = [grp.position.x, grp.position.y + 0.5, grp.position.z];
              runtimeRefs.revealLightColor = profile.glowColor;
              runtimeRefs.revealLightIntensity = Math.max(
                runtimeRefs.revealLightIntensity,
                (tier === 'mythic_bonus' ? 10 : 5) * esc,
              );
            }
            if (tNow - st.lastSparkTime > (tier === 'mythic_bonus' ? 0.05 : 0.1)) {
              st.lastSparkTime = tNow;
              emitPeekSpark(grp.position.x, grp.position.y + 0.12, grp.position.z, profile.glowColor);
            }
          }
        } else {
          // Decay back to held deck gently when released < 28deg
          st.peekAngle = THREE.MathUtils.lerp(st.peekAngle, 0, 1 - Math.exp(-dt * 12));
          st.peekPitch = THREE.MathUtils.lerp(st.peekPitch, 0, 1 - Math.exp(-dt * 12));
          if (st.pressing) {
            targetPos.y -= 0.055;
          }
          if (hovered) {
            // Subtle thumb slide forward/right ready to deal
            targetPos.y += 0.11;
            targetPos.x += 0.1;
            targetRotZ -= 0.04;
            glow = profile.hoverGlow;
            if (tier !== 'common') {
              soundEngine.setHoldEscalation(tier, 0.22);
              st.escalationActive = true;
              auraTarget = tier === 'mythic_bonus' ? 0.42 : tier === 'rare' ? 0.28 : 0.16;
              if (tier === 'rare' || tier === 'mythic_bonus') {
                const tremble = tier === 'mythic_bonus' ? 0.006 : 0.003;
                targetPos.x += Math.sin(tNow * 52) * tremble;
                runtimeRefs.revealLightPos = [grp.position.x, grp.position.y + 0.45, grp.position.z];
                runtimeRefs.revealLightColor = profile.glowColor;
                runtimeRefs.revealLightIntensity = Math.max(
                  runtimeRefs.revealLightIntensity,
                  tier === 'mythic_bonus' ? 4.2 : 2.5,
                );
              }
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

      const damp = 1 - Math.exp(-dt * (st.peeking ? 22 : st.pressing ? 26 : 13));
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
      if (auraMatRef.current) {
        auraMatRef.current.opacity = THREE.MathUtils.lerp(
          auraMatRef.current.opacity,
          auraTarget,
          1 - Math.exp(-dt * 11),
        );
      }
      return;
    }

    // 2. Parabolic flip arc (direct to spread for plain C/U, or Hero Hover Showcase for Rare & specialty pulls)
    const fireRevealImpactPayoff = (
      fxPos: [number, number, number],
      ringPos: [number, number, number],
      pan: number,
    ) => {
      if (st.escalationActive) {
        st.escalationActive = false;
        soundEngine.stopHoldEscalation();
      }
      soundEngine.playCardKerplunk(tier, {
        pan,
        isFoil: instance.isGildedFoil,
        isDoubleHit: instance.slotRole === 'double_hit',
        comboIndex: instance.slotIndex,
      });
      addCameraTrauma(profile.trauma, tuning.shakeIntensity);

      if (tier === 'uncommon') {
        triggerHaptic(12);
        runtimeRefs.cameraPunch = Math.max(runtimeRefs.cameraPunch, 0.12);
        runtimeRefs.revealLightPos = [fxPos[0], fxPos[1] + 0.4, fxPos[2]];
        runtimeRefs.revealLightColor = profile.glowColor;
        runtimeRefs.revealLightIntensity = Math.max(runtimeRefs.revealLightIntensity, 7);
        emitDustRing(ringPos[0], 0.04, ringPos[2], 12, 0.92, '#A7D8D0');
        emitEmberSparks(fxPos[0], fxPos[1] + 0.1, fxPos[2], 12, '#9AD8D0', 0.72);
        emitShockwaveRing(ringPos[0], 0.04, ringPos[2], '#7CE0D3', 1.85, 0.45);
      } else if (tier === 'rare') {
        triggerHaptic(28);
        runtimeRefs.cameraPunch = Math.max(runtimeRefs.cameraPunch, 0.36);
        runtimeRefs.revealLightPos = [fxPos[0], fxPos[1] + 0.4, fxPos[2]];
        runtimeRefs.revealLightColor = profile.glowColor;
        runtimeRefs.revealLightIntensity = Math.max(runtimeRefs.revealLightIntensity, 16);
        emitDustRing(ringPos[0], 0.04, ringPos[2], 16, 1.2, '#E9C470');
        emitEmberSparks(fxPos[0], fxPos[1] + 0.12, fxPos[2], 28, '#F5C451', 1.0);
        emitGildedRays(ringPos[0], 0.05, ringPos[2], '#F5C451', 6);
        emitShockwaveRing(ringPos[0], 0.04, ringPos[2], '#F5C451', 2.75, 0.58);
      } else if (tier === 'mythic_bonus') {
        triggerHaptic([35, 30, 60]);
        runtimeRefs.cameraPunch = Math.max(runtimeRefs.cameraPunch, 0.72);
        runtimeRefs.revealLightPos = [fxPos[0], fxPos[1] + 0.4, fxPos[2]];
        runtimeRefs.revealLightColor = profile.glowColor;
        runtimeRefs.revealLightIntensity = Math.max(runtimeRefs.revealLightIntensity, 25);
        emitDustRing(ringPos[0], 0.04, ringPos[2], 22, 1.5, '#F4A65E');
        emitEmberSparks(fxPos[0], fxPos[1] + 0.15, fxPos[2], 48, '#FF8D3A', 1.28);
        emitGildedRays(ringPos[0], 0.05, ringPos[2], '#FF8D3A', 14);
        emitShockwaveRing(ringPos[0], 0.04, ringPos[2], '#FFD27A', 2.8, 0.5);
        emitShockwaveRing(ringPos[0], 0.05, ringPos[2], '#FF7D2E', 3.9, 0.76);
      } else {
        emitDustRing(ringPos[0], 0.04, ringPos[2], 8, 0.72, '#C8B89A');
      }
    };

    if (st.flipActive) {
      const flipSec = (profile.flipDurationMs / 1000) / Math.max(0.35, tuning.flipSpeedScale);
      const hangSec = (profile.apexHangMs / 1000) * Math.max(0, tuning.apexHangScale);
      const totalSec = Math.max(0.18, flipSec + hangSec);

      st.flipT = Math.min(1, st.flipT + dt / totalSec);

      // Stage A (Rare & Specialty): Smooth quaternion flip directly to Hero Hover Pose in front of camera
      if (isSpecialty) {
        tmpCamDir.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
        tmpCamUp.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
        tmpTargetPos
          .copy(camera.position)
          .addScaledVector(tmpCamDir, 4.85)
          .addScaledVector(tmpCamUp, -0.08);

        const u = 1 - Math.pow(1 - st.flipT, 2.4);
        const spinU = Math.min(1, Math.pow(Math.max(0, st.flipT) / 0.56, 0.72));
        const arcBoost = Math.sin(st.flipT * Math.PI);

        grp.position.lerpVectors(st.flipStartPos, tmpTargetPos, u);
        grp.position.y += arcBoost * 0.45;

        tmpQuat.slerpQuaternions(st.unflippedStartQuat, camera.quaternion, u);
        tmpSpinQuat.setFromAxisAngle(Y_AXIS, Math.PI * (1 - spinU));
        tmpQuat.multiply(tmpSpinQuat);
        grp.quaternion.copy(tmpQuat);

        grp.scale.setScalar(THREE.MathUtils.lerp(1.0, 1.38, u) + arcBoost * 0.14);

        frontMat.uniforms.uGlowIntensity.value = profile.maxGlow * Math.max(0.45, arcBoost);
        backMat.uniforms.uGlowIntensity.value = profile.maxGlow * arcBoost;
        frontMat.uniforms.uTilt.value.set(Math.sin(u * Math.PI) * 0.85, arcBoost * 0.55);
        if (auraMatRef.current) {
          auraMatRef.current.opacity = Math.min(0.92, (tier === 'mythic_bonus' ? 0.9 : 0.72) * Math.max(0.4, arcBoost));
        }

        if (tier === 'rare' || tier === 'mythic_bonus') {
          runtimeRefs.revealLightPos = [grp.position.x, grp.position.y + 0.5, grp.position.z];
          runtimeRefs.revealLightColor = profile.glowColor;
          runtimeRefs.revealLightIntensity = Math.max(
            runtimeRefs.revealLightIntensity,
            tier === 'mythic_bonus' ? 14 : 8,
          );
          runtimeRefs.ambientDimTarget = Math.max(
            runtimeRefs.ambientDimTarget,
            tier === 'mythic_bonus' ? 0.34 : 0.2,
          );
          if (tNow - st.lastSparkTime > (tier === 'mythic_bonus' ? 0.045 : 0.085)) {
            st.lastSparkTime = tNow;
            emitPeekSpark(grp.position.x, grp.position.y, grp.position.z, profile.glowColor);
          }
        }

        if (st.flipT >= 1) {
          st.flipActive = false;
          st.flipCompleted = true;
          const entered = enterCardShowcase(instance.instanceId);
          if (entered) {
            st.showcaseBounceT = 0;
            runtimeRefs.showcaseLockedUntilMs = performance.now() + 240;
            fireRevealImpactPayoff(
              [tmpTargetPos.x, tmpTargetPos.y, tmpTargetPos.z],
              [0, 0.05, 0.2],
              0,
            );
          }
        }
        return;
      }

      // Plain Common / Uncommon: Fast direct parabolic flip to pulled-order tabletop slot
      const splitApex = flipSec * 0.55;
      const elapsedSec = st.flipT * totalSec;

      let u: number;
      let arcLift: number;
      if (elapsedSec < splitApex) {
        const p = elapsedSec / Math.max(0.01, splitApex);
        u = p * 0.5;
        arcLift = Math.sin(p * Math.PI * 0.5);
      } else if (elapsedSec < splitApex + hangSec) {
        const h = (elapsedSec - splitApex) / Math.max(0.001, hangSec);
        u = 0.5 + h * 0.08;
        arcLift = 1.0 + Math.sin(h * Math.PI) * 0.1;
      } else {
        const q = (elapsedSec - splitApex - hangSec) / Math.max(0.01, totalSec - splitApex - hangSec);
        u = THREE.MathUtils.lerp(hangSec > 0 ? 0.58 : 0.5, 1.0, q * q * q);
        arcLift = Math.max(0, Math.cos(q * Math.PI * 0.5));
      }

      const endPos = spreadPose.pos;
      const peakHeight = tier === 'common' ? 0.92 : 1.32;

      grp.position.set(
        THREE.MathUtils.lerp(st.flipStartPos.x, endPos[0], u),
        THREE.MathUtils.lerp(st.flipStartPos.y, endPos[1], u) + arcLift * peakHeight,
        THREE.MathUtils.lerp(st.flipStartPos.z, endPos[2], u) + arcLift * 0.34,
      );

      const spinU = Math.min(1, Math.pow(Math.max(0, u) / 0.52, 0.72));
      grp.rotation.set(
        THREE.MathUtils.lerp(st.flipStartRot.x, spreadPose.rot[0], spinU),
        THREE.MathUtils.lerp(st.flipStartRot.y, 0, spinU),
        THREE.MathUtils.lerp(st.flipStartRot.z, spreadPose.rot[2], spinU),
      );

      const s = THREE.MathUtils.lerp(1.0, spreadPose.scale, u) + arcLift * 0.1;
      grp.scale.setScalar(s);

      frontMat.uniforms.uGlowIntensity.value = profile.maxGlow * arcLift;
      backMat.uniforms.uGlowIntensity.value = profile.maxGlow * arcLift;
      frontMat.uniforms.uTilt.value.set(Math.sin(u * Math.PI) * 0.9, arcLift * 0.7);
      if (auraMatRef.current) {
        auraMatRef.current.opacity =
          tier === 'common' ? 0.1 * arcLift : Math.min(0.6, 0.45 * arcLift);
      }

      if (st.flipT >= 1) {
        st.flipActive = false;
        st.flipCompleted = true;
        st.impactActive = true;
        st.impactT = 0;

        const pan = THREE.MathUtils.clamp(endPos[0] / 4.2, -0.6, 0.6);
        fireRevealImpactPayoff(endPos, endPos, pan);
        markCardLanded(instance.instanceId);
      }
      return;
    }

    if (!st.flipCompleted && !curLanded) {
      return;
    }

    // Stage B: Hero Hover Showcase floating upright in front of the camera for appreciation
    if (curShowcased) {
      tmpCamDir.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      tmpCamUp.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
      const breathY = Math.sin(tNow * 2.2) * 0.035;
      tmpTargetPos
        .copy(camera.position)
        .addScaledVector(tmpCamDir, 4.85)
        .addScaledVector(tmpCamUp, -0.08 + breathY);

      const showDamp = 1 - Math.exp(-dt * 12);
      grp.position.lerp(tmpTargetPos, showDamp);

      tmpQuat.copy(camera.quaternion);
      tmpEuler.set(st.hoverTiltX * 0.34, st.hoverTiltY * 0.34, 0, 'XYZ');
      tmpTiltQuat.setFromEuler(tmpEuler);
      tmpQuat.multiply(tmpTiltQuat);
      grp.quaternion.slerp(tmpQuat, showDamp);

      let bounce = 0;
      if (st.showcaseBounceT < 1) {
        st.showcaseBounceT = Math.min(1, st.showcaseBounceT + dt / 0.28);
        bounce = Math.sin(st.showcaseBounceT * Math.PI * 2.5) * 0.08 * (1 - st.showcaseBounceT);
      }
      const targetScale = 1.38 * (1 + bounce);
      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, showDamp));

      frontMat.uniforms.uTilt.value.set(
        st.hoverTiltY * 1.15 + Math.sin(tNow * 1.1) * 0.14,
        st.hoverTiltX * 1.15 + Math.cos(tNow * 0.9) * 0.08,
      );
      frontMat.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(
        frontMat.uniforms.uGlowIntensity.value,
        instance.isGildedFoil || tier === 'mythic_bonus' ? 0.56 : 0.34,
        showDamp,
      );
      if (auraMatRef.current) {
        auraMatRef.current.opacity = THREE.MathUtils.lerp(
          auraMatRef.current.opacity,
          tier === 'mythic_bonus' ? 0.58 : 0.42,
          showDamp,
        );
      }

      if (tier === 'rare' || tier === 'mythic_bonus') {
        runtimeRefs.revealLightPos = [grp.position.x, grp.position.y + 0.45, grp.position.z];
        runtimeRefs.revealLightColor = profile.glowColor;
        runtimeRefs.revealLightIntensity = Math.max(
          runtimeRefs.revealLightIntensity,
          tier === 'mythic_bonus' ? 8.5 : 5.2,
        );
        runtimeRefs.ambientDimTarget = Math.max(
          runtimeRefs.ambientDimTarget,
          tier === 'mythic_bonus' ? 0.32 : 0.22,
        );
      }
      if ((tier === 'mythic_bonus' || instance.isGildedFoil) && tNow - st.lastSparkTime > 0.11) {
        st.lastSparkTime = tNow;
        emitPeekSpark(grp.position.x, grp.position.y, grp.position.z, profile.glowColor);
      }
      return;
    }

    // Stage C: Synchronously start weighted placement arc so cards never skip markCardLanded
    if (
      storeState.phase === 'CARDS_REVEALING' &&
      isSpecialty &&
      st.flipCompleted &&
      !curShowcased &&
      !curLanded &&
      !st.placingActive
    ) {
      st.placeStartPos.copy(grp.position);
      st.placeStartQuat.copy(grp.quaternion);
      st.placeStartScale = grp.scale.x;
      st.placingActive = true;
      st.placingT = 0;
      st.hoverTiltX = 0;
      st.hoverTiltY = 0;
      soundEngine.playCardSlide();
    }

    // Stage C: Weighted placement arc gliding down from Hero Hover onto the tabletop spread slot
    if (st.placingActive) {
      st.placingT = Math.min(1, st.placingT + dt / 0.3);
      const ease = st.placingT * st.placingT;
      tmpTargetPos.set(...spreadPose.pos);
      grp.position.lerpVectors(st.placeStartPos, tmpTargetPos, ease);
      grp.position.y += Math.sin(st.placingT * Math.PI) * 0.35;

      tmpEuler.set(spreadPose.rot[0], spreadPose.rot[1], spreadPose.rot[2], 'XYZ');
      tmpEndQuat.setFromEuler(tmpEuler);
      grp.quaternion.slerpQuaternions(st.placeStartQuat, tmpEndQuat, ease);
      grp.scale.setScalar(THREE.MathUtils.lerp(st.placeStartScale, spreadPose.scale, ease));

      if (st.placingT >= 1) {
        st.placingActive = false;
        st.impactActive = true;
        st.impactT = 0;

        const pan = THREE.MathUtils.clamp(spreadPose.pos[0] / 4.2, -0.6, 0.6);
        soundEngine.playCardPlace(tier, { pan });
        addCameraTrauma(tier === 'mythic_bonus' ? 0.24 : 0.16, tuning.shakeIntensity);
        emitDustRing(spreadPose.pos[0], 0.04, spreadPose.pos[2], 12, 0.95, '#C8B89A');
        if (tier === 'mythic_bonus' || instance.isGildedFoil) {
          emitEmberSparks(spreadPose.pos[0], 0.1, spreadPose.pos[2], 14, profile.glowColor, 0.72);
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
      if (auraMatRef.current) {
        auraMatRef.current.opacity = THREE.MathUtils.lerp(
          auraMatRef.current.opacity,
          instance.isGildedFoil || tier === 'mythic_bonus' ? 0.2 : 0,
          inspectDamp,
        );
      }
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
          ? 0.26 + 0.12 * Math.sin(tNow * 3.1)
          : hovered && phase === 'PACK_SUMMARY'
            ? profile.hoverGlow * 0.55
            : 0;
      frontMat.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(
        frontMat.uniforms.uGlowIntensity.value,
        ambientGlow,
        damp,
      );

      // Gentle breathing aura halo beneath landed Rare / Mythic / Foil cards
      const hasLandedAura =
        tier === 'mythic_bonus' || tier === 'rare' || instance.isGildedFoil;
      const auraBreath = hasLandedAura
        ? (tier === 'mythic_bonus' ? 0.28 : 0.2) + 0.05 * Math.sin(tNow * 2.4 + instance.slotIndex)
        : hovered && phase === 'PACK_SUMMARY' && tier === 'uncommon'
          ? 0.16
          : 0;
      if (auraMatRef.current) {
        auraMatRef.current.opacity = THREE.MathUtils.lerp(
          auraMatRef.current.opacity,
          auraBreath,
          damp,
        );
      }
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if ((!isLanded && !isShowcased) || sweepOut) return;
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
    const committed = commitCardFlip(instance.instanceId);
    if (committed) {
      runtimeRefs.lastCardDealTimeMs = performance.now();
    } else {
      delete runtimeRefs.peekOriginByCardId[instance.instanceId];
    }
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (sweepOut) return;
    if (isTopUnrevealed) {
      const storeState = usePackStore.getState();
      const canFlipNow =
        !sweepOut &&
        storeState.phase === 'CARDS_REVEALING' &&
        storeState.showcasedCardId === null &&
        storeState.pendingShowcaseCardId === null &&
        storeState.revealedCardIds.length === instance.slotIndex;
      if (!canFlipNow || activeDragCleanupRef.current !== null) return;

      e.stopPropagation();
      soundEngine.unlock();
      soundEngine.playCardPress(tier);
      triggerHaptic(8);

      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      const startMs = performance.now();
      let lastX = startX;
      let lastY = startY;
      let lastMs = startMs;
      let dragging = false;
      const st = animRef.current;
      st.pressing = true;
      st.peekVel = 0;
      st.peakRecentVel = 0;
      st.lastVelUpdateMs = startMs;
      st.peekPitch = 0;

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (activeDragCleanupRef.current === cleanup) {
          activeDragCleanupRef.current = null;
        }
        document.body.style.cursor = '';
        st.pressing = false;
      };

      const onMove = (mv: PointerEvent) => {
        if (mv.pointerId !== pointerId) return;
        const curState = usePackStore.getState();
        const stillCanFlip =
          curState.phase === 'CARDS_REVEALING' &&
          curState.showcasedCardId === null &&
          curState.pendingShowcaseCardId === null &&
          curState.revealedCardIds.length === instance.slotIndex;
        if (!stillCanFlip) {
          cleanup();
          st.peeking = false;
          st.peekAngle = 0;
          st.peekPitch = 0;
          if (st.escalationActive) {
            st.escalationActive = false;
            soundEngine.stopHoldEscalation();
          }
          return;
        }

        const dx = mv.clientX - startX;
        const dy = mv.clientY - startY;
        const dist = Math.hypot(dx, dy);
        if (!dragging && dist >= 8) {
          dragging = true;
          st.peeking = true;
          st.pressing = false;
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
        if (up.pointerId !== pointerId) return;
        cleanup();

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

      activeDragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (sweepOut) return;
    if (isShowcased) {
      if (performance.now() < runtimeRefs.showcaseLockedUntilMs) return;
      e.stopPropagation();
      soundEngine.unlock();
      placeShowcasedCard();
      return;
    }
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
        if (isTopUnrevealed || isShowcased || (phase === 'PACK_SUMMARY' && isLanded)) {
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
      <mesh position={[0, 0, -CARD_DIMS.thickness * 0.5 - 0.004]} renderOrder={-1}>
        <planeGeometry args={[CARD_DIMS.width * 1.42, CARD_DIMS.height * 1.38]} />
        <meshBasicMaterial
          ref={auraMatRef}
          map={auraTex}
          color={profile.glowColor}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geos.edgeGeo} material={edgeMat} castShadow={!isInspected && !isShowcased} receiveShadow />
      <mesh geometry={geos.frontGeo} material={frontMat} receiveShadow />
      <mesh geometry={geos.backGeo} material={backMat} receiveShadow />
    </group>
  );
}
