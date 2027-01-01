import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { drawImageCover, requestManifestImage } from '../assets/assetLoader';
import type { TextureAssetKey } from '../assets/assetManifest';

interface ParticleRecord {
  active: boolean;
  life: number;
  maxLife: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale0: number;
  scale1: number;
  rot: number;
  rotVel: number;
  color: THREE.Color;
  gravity: number;
}

const MAX_DUST = 90;
const MAX_SPARKS = 220;
const MAX_RAYS = 36;
const MAX_RINGS = 16;

function makePool(count: number): ParticleRecord[] {
  return Array.from({ length: count }, () => ({
    active: false,
    life: 0,
    maxLife: 1,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    scale0: 0.1,
    scale1: 0.4,
    rot: 0,
    rotVel: 0,
    color: new THREE.Color('#ffffff'),
    gravity: 0,
  }));
}

const dustPool = makePool(MAX_DUST);
const sparkPool = makePool(MAX_SPARKS);
const rayPool = makePool(MAX_RAYS);
const ringPool = makePool(MAX_RINGS);

function allocFromPool(pool: ParticleRecord[]): ParticleRecord {
  let oldest = pool[0];
  for (let i = 0; i < pool.length; i++) {
    if (!pool[i].active) return pool[i];
    if (pool[i].life > oldest.life) oldest = pool[i];
  }
  return oldest;
}

export function emitDustRing(x: number, y: number, z: number, count = 12, radiusScale = 1.0, hex = '#C9B89B'): void {
  for (let i = 0; i < count; i++) {
    const p = allocFromPool(dustPool);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.35;
    const speed = (1.1 + Math.random() * 0.9) * radiusScale;
    p.active = true;
    p.life = 0;
    p.maxLife = 0.42 + Math.random() * 0.28;
    p.pos.set(x + Math.cos(angle) * 0.32 * radiusScale, y + 0.04, z + Math.sin(angle) * 0.42 * radiusScale);
    p.vel.set(Math.cos(angle) * speed, 0.35 + Math.random() * 0.35, Math.sin(angle) * speed);
    p.scale0 = 0.18 * radiusScale;
    p.scale1 = 0.65 * radiusScale;
    p.rot = Math.random() * Math.PI * 2;
    p.rotVel = (Math.random() - 0.5) * 1.8;
    p.color.set(hex);
    p.gravity = -0.35;
  }
}

export function emitEmberSparks(x: number, y: number, z: number, count = 20, hex = '#F29A3E', speedScale = 1.0): void {
  for (let i = 0; i < count; i++) {
    const p = allocFromPool(sparkPool);
    const angle = Math.random() * Math.PI * 2;
    const horiz = (0.7 + Math.random() * 2.1) * speedScale;
    p.active = true;
    p.life = 0;
    p.maxLife = 0.55 + Math.random() * 0.45;
    p.pos.set(x + (Math.random() - 0.5) * 0.45, y + 0.08, z + (Math.random() - 0.5) * 0.45);
    p.vel.set(Math.cos(angle) * horiz, (1.5 + Math.random() * 2.5) * speedScale, Math.sin(angle) * horiz);
    p.scale0 = 0.12 + Math.random() * 0.11;
    p.scale1 = 0.01;
    p.rot = Math.random() * Math.PI * 2;
    p.rotVel = (Math.random() - 0.5) * 6.0;
    p.color.set(hex);
    p.gravity = 2.6;
  }
}

export function emitPeekSpark(x: number, y: number, z: number, hex = '#F0B654'): void {
  const p = allocFromPool(sparkPool);
  p.active = true;
  p.life = 0;
  p.maxLife = 0.45 + Math.random() * 0.35;
  p.pos.set(x + (Math.random() - 0.5) * 1.1, y + 0.05, z + (Math.random() - 0.5) * 1.4);
  p.vel.set((Math.random() - 0.5) * 0.45, 0.75 + Math.random() * 0.9, (Math.random() - 0.5) * 0.45);
  p.scale0 = 0.09 + Math.random() * 0.07;
  p.scale1 = 0.005;
  p.rot = Math.random() * Math.PI * 2;
  p.rotVel = (Math.random() - 0.5) * 4.5;
  p.color.set(hex);
  p.gravity = -0.35;
}

export function emitGildedRays(x: number, y: number, z: number, hex = '#F5B552', count = 10): void {
  for (let i = 0; i < count; i++) {
    const p = allocFromPool(rayPool);
    p.active = true;
    p.life = 0;
    p.maxLife = 0.85 + Math.random() * 0.25;
    p.pos.set(x, y + 0.06, z);
    p.vel.set(0, 0.08, 0);
    p.scale0 = 0.55;
    p.scale1 = 3.2;
    p.rot = (i / count) * Math.PI * 2 + Math.random() * 0.15;
    p.rotVel = (i % 2 === 0 ? 1 : -1) * 0.35;
    p.color.set(hex);
    p.gravity = 0;
  }
}

export function emitShockwaveRing(
  x: number,
  y: number,
  z: number,
  hex = '#F4C460',
  maxScale = 2.6,
  duration = 0.55,
): void {
  const p = allocFromPool(ringPool);
  p.active = true;
  p.life = 0;
  p.maxLife = duration;
  p.pos.set(x, y + 0.035, z);
  p.vel.set(0, 0.02, 0);
  p.scale0 = 0.45;
  p.scale1 = maxScale;
  p.rot = 0;
  p.rotVel = 0;
  p.color.set(hex);
  p.gravity = 0;
}

export function emitTearBurst(x: number, y: number, z: number): void {
  emitDustRing(x, y, z, 14, 1.15, '#E4CFA6');
  emitEmberSparks(x, y + 0.15, z, 28, '#F3C56B', 1.05);
  emitShockwaveRing(x, y, z, '#F6C869', 3.1, 0.6);
}

const vfxRedraws = new Set<() => void>();

export function refreshVfxTextures(): void {
  vfxRedraws.forEach((fn) => fn());
}

function makeSoftDotTexture(kind: 'dust' | 'spark' | 'ray'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const key: TextureAssetKey =
    kind === 'dust'
      ? 'vfx_dust_puff'
      : kind === 'spark'
        ? 'vfx_ember_spark'
        : 'vfx_sun_ray';

  const redraw = () => {
    ctx.clearRect(0, 0, size, size);
    const img = requestManifestImage(key, redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, size, size);
      tex.needsUpdate = true;
      return;
    }

    if (kind === 'dust') {
      const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
      g.addColorStop(0, 'rgba(255,248,232,0.72)');
      g.addColorStop(0.55, 'rgba(235,216,184,0.28)');
      g.addColorStop(1, 'rgba(235,216,184,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    } else if (kind === 'spark') {
      const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 104);
      g.addColorStop(0, 'rgba(255,255,240,1)');
      g.addColorStop(0.35, 'rgba(255,210,120,0.8)');
      g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(128, 128, 104, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,0.9)';
      ctx.beginPath();
      ctx.moveTo(128, 12);
      ctx.lineTo(140, 116);
      ctx.lineTo(244, 128);
      ctx.lineTo(140, 140);
      ctx.lineTo(128, 244);
      ctx.lineTo(116, 140);
      ctx.lineTo(12, 128);
      ctx.lineTo(116, 116);
      ctx.closePath();
      ctx.fill();
    } else {
      const g = ctx.createLinearGradient(128, 256, 128, 0);
      g.addColorStop(0, 'rgba(255,228,160,0.55)');
      g.addColorStop(0.4, 'rgba(255,180,82,0.22)');
      g.addColorStop(1, 'rgba(255,160,50,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(108, 256);
      ctx.lineTo(148, 256);
      ctx.lineTo(188, 0);
      ctx.lineTo(68, 0);
      ctx.closePath();
      ctx.fill();
    }
    tex.needsUpdate = true;
  };

  vfxRedraws.add(redraw);
  redraw();
  return tex;
}

function makeShockwaveRingTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 52, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(255,248,210,0)');
  g.addColorStop(0.42, 'rgba(255,242,190,0.0)');
  g.addColorStop(0.68, 'rgba(255,232,160,0.92)');
  g.addColorStop(0.84, 'rgba(255,180,82,0.55)');
  g.addColorStop(1.0, 'rgba(255,140,40,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ParticleLayer() {
  const dustRef = useRef<THREE.InstancedMesh>(null);
  const sparkRef = useRef<THREE.InstancedMesh>(null);
  const rayRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.InstancedMesh>(null);

  const dustTex = useMemo(() => makeSoftDotTexture('dust'), []);
  const sparkTex = useMemo(() => makeSoftDotTexture('spark'), []);
  const rayTex = useMemo(() => makeSoftDotTexture('ray'), []);
  const ringTex = useMemo(() => makeShockwaveRingTexture(), []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const hiddenMat = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const fadeColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      vfxRedraws.clear();
      dustTex.dispose();
      sparkTex.dispose();
      rayTex.dispose();
      ringTex.dispose();
    };
  }, [dustTex, sparkTex, rayTex, ringTex]);

  useFrame(({ camera }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    const dustMesh = dustRef.current;
    if (dustMesh) {
      for (let i = 0; i < MAX_DUST; i++) {
        const p = dustPool[i];
        if (!p.active) {
          dustMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          dustMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        const t = p.life / p.maxLife;
        p.vel.y -= p.gravity * dt;
        p.vel.multiplyScalar(0.95);
        p.pos.addScaledVector(p.vel, dt);
        p.rot += p.rotVel * dt;

        const s = THREE.MathUtils.lerp(p.scale0, p.scale1, t) * (1 - t * 0.45);
        dummy.position.copy(p.pos);
        dummy.rotation.set(-Math.PI / 2, 0, p.rot);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        dustMesh.setMatrixAt(i, dummy.matrix);
        fadeColor.copy(p.color).multiplyScalar(1 - t);
        dustMesh.setColorAt(i, fadeColor);
      }
      dustMesh.instanceMatrix.needsUpdate = true;
      if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true;
    }

    const sparkMesh = sparkRef.current;
    if (sparkMesh) {
      for (let i = 0; i < MAX_SPARKS; i++) {
        const p = sparkPool[i];
        if (!p.active) {
          sparkMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          sparkMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        const t = p.life / p.maxLife;
        p.vel.y -= p.gravity * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.rot += p.rotVel * dt;

        const s = THREE.MathUtils.lerp(p.scale0, p.scale1, t * t);
        dummy.position.copy(p.pos);
        dummy.quaternion.copy(camera.quaternion);
        dummy.rotateZ(p.rot);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        sparkMesh.setMatrixAt(i, dummy.matrix);
        fadeColor.copy(p.color).multiplyScalar(1 - t * 0.85);
        sparkMesh.setColorAt(i, fadeColor);
      }
      sparkMesh.instanceMatrix.needsUpdate = true;
      if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
    }

    const rayMesh = rayRef.current;
    if (rayMesh) {
      for (let i = 0; i < MAX_RAYS; i++) {
        const p = rayPool[i];
        if (!p.active) {
          rayMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          rayMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        const t = p.life / p.maxLife;
        p.rot += p.rotVel * dt;
        p.pos.addScaledVector(p.vel, dt);

        const s = THREE.MathUtils.lerp(p.scale0, p.scale1, Math.sin(t * Math.PI * 0.5));
        dummy.position.copy(p.pos);
        dummy.rotation.set(-Math.PI / 2, 0, p.rot);
        dummy.scale.set(s * 0.36, s, 1);
        dummy.updateMatrix();
        rayMesh.setMatrixAt(i, dummy.matrix);
        const alpha = Math.sin(t * Math.PI) * 0.8;
        fadeColor.copy(p.color).multiplyScalar(alpha);
        rayMesh.setColorAt(i, fadeColor);
      }
      rayMesh.instanceMatrix.needsUpdate = true;
      if (rayMesh.instanceColor) rayMesh.instanceColor.needsUpdate = true;
    }

    const ringMesh = ringRef.current;
    if (ringMesh) {
      for (let i = 0; i < MAX_RINGS; i++) {
        const p = ringPool[i];
        if (!p.active) {
          ringMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          ringMesh.setMatrixAt(i, hiddenMat);
          continue;
        }
        const t = p.life / p.maxLife;
        const easeOut = 1 - Math.pow(1 - t, 3);
        const s = THREE.MathUtils.lerp(p.scale0, p.scale1, easeOut);
        p.pos.addScaledVector(p.vel, dt);
        dummy.position.copy(p.pos);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        ringMesh.setMatrixAt(i, dummy.matrix);
        const alpha = Math.pow(1 - t, 1.35) * 0.92;
        fadeColor.copy(p.color).multiplyScalar(alpha);
        ringMesh.setColorAt(i, fadeColor);
      }
      ringMesh.instanceMatrix.needsUpdate = true;
      if (ringMesh.instanceColor) ringMesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={dustRef} args={[undefined, undefined, MAX_DUST]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={dustTex}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </instancedMesh>

      <instancedMesh ref={sparkRef} args={[undefined, undefined, MAX_SPARKS]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={sparkTex}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      <instancedMesh ref={rayRef} args={[undefined, undefined, MAX_RAYS]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={rayTex}
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      <instancedMesh ref={ringRef} args={[undefined, undefined, MAX_RINGS]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={ringTex}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </group>
  );
}
