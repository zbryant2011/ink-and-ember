import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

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
const MAX_SPARKS = 140;
const MAX_RAYS = 24;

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

export function emitTearBurst(x: number, y: number, z: number): void {
  emitDustRing(x, y, z, 14, 1.15, '#E4CFA6');
  emitEmberSparks(x, y + 0.15, z, 22, '#F3C56B', 0.95);
}

function makeSoftDotTexture(kind: 'dust' | 'spark' | 'ray'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  if (kind === 'dust') {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(255,248,232,0.72)');
    g.addColorStop(0.55, 'rgba(235,216,184,0.28)');
    g.addColorStop(1, 'rgba(235,216,184,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  } else if (kind === 'spark') {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 52);
    g.addColorStop(0, 'rgba(255,255,240,1)');
    g.addColorStop(0.35, 'rgba(255,210,120,0.8)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fill();
    // Subtle 4-point star flare
    ctx.fillStyle = 'rgba(255,248,220,0.9)';
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.lineTo(70, 58);
    ctx.lineTo(122, 64);
    ctx.lineTo(70, 70);
    ctx.lineTo(64, 122);
    ctx.lineTo(58, 70);
    ctx.lineTo(6, 64);
    ctx.lineTo(58, 58);
    ctx.closePath();
    ctx.fill();
  } else {
    const g = ctx.createLinearGradient(64, 128, 64, 0);
    g.addColorStop(0, 'rgba(255,228,160,0.55)');
    g.addColorStop(0.4, 'rgba(255,180,82,0.22)');
    g.addColorStop(1, 'rgba(255,160,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(54, 128);
    ctx.lineTo(74, 128);
    ctx.lineTo(94, 0);
    ctx.lineTo(34, 0);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function ParticleLayer() {
  const dustRef = useRef<THREE.InstancedMesh>(null);
  const sparkRef = useRef<THREE.InstancedMesh>(null);
  const rayRef = useRef<THREE.InstancedMesh>(null);

  const dustTex = useMemo(() => makeSoftDotTexture('dust'), []);
  const sparkTex = useMemo(() => makeSoftDotTexture('spark'), []);
  const rayTex = useMemo(() => makeSoftDotTexture('ray'), []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const hiddenMat = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const fadeColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      dustTex.dispose();
      sparkTex.dispose();
      rayTex.dispose();
    };
  }, [dustTex, sparkTex, rayTex]);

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
    </group>
  );
}
