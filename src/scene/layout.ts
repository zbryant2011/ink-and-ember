import * as THREE from 'three';

export const PACK_DIMS = {
  width: 1.68,
  height: 2.9,
  thickness: 0.125,
};

export const CARD_DIMS = {
  width: 1.48,
  height: 2.07,
  thickness: 0.024,
  cornerRadius: 0.085,
};

export const BOX_CENTER: [number, number, number] = [-0.25, 0, 0.25];
export const BOX_DIMS = {
  width: 4.35,
  depth: 3.15,
  height: 1.15,
  wall: 0.16,
};

export const PACK_STACK_ANCHOR: [number, number, number] = [5.12, 0.02, -1.42];

export const ACTIVE_PACK_TEAR_POSE = {
  pos: [0, 0.92, 0.35] as [number, number, number],
  rot: [-Math.PI / 2 + 0.42, 0, 0] as [number, number, number],
};

export const DROP_ZONE = {
  minX: -4.1,
  maxX: 3.25,
  minZ: -2.6,
  maxZ: 3.1,
};

export function isInsideDropZone(x: number, z: number): boolean {
  return (
    x >= DROP_ZONE.minX &&
    x <= DROP_ZONE.maxX &&
    z >= DROP_ZONE.minZ &&
    z <= DROP_ZONE.maxZ
  );
}

export const CARD_STACK_ANCHOR: [number, number, number] = [-4.15, 1.32, 1.05];

/**
 * Natural left-hand hold orientation: tilted ~20deg toward the camera (like the
 * hovering pack) with a subtle inward cant (~7.5deg) toward the tabletop spread.
 */
export const HELD_DECK_ROT: [number, number, number] = [
  -Math.PI / 2 + 0.34,
  Math.PI,
  -0.13,
];

const HELD_STACK_NORMAL = new THREE.Vector3(0, 0, -1)
  .applyEuler(new THREE.Euler(...HELD_DECK_ROT, 'XYZ'))
  .normalize();
const HELD_STACK_RIGHT = new THREE.Vector3(1, 0, 0)
  .applyEuler(new THREE.Euler(...HELD_DECK_ROT, 'XYZ'))
  .normalize();
const HELD_STACK_UP = new THREE.Vector3(0, 1, 0)
  .applyEuler(new THREE.Euler(...HELD_DECK_ROT, 'XYZ'))
  .normalize();

export interface TransformPose {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

/**
 * Shared transform for upper-right fanned pack stack so BoosterBox Bezier landings
 * match PackStack resting poses with zero positional pop.
 */
export function getStackSlotTransform(index: number): TransformPose {
  const clamped = Math.max(0, Math.min(7, index));
  const fanT = (clamped - 3.5) / 3.5;
  const x = PACK_STACK_ANCHOR[0] + clamped * 0.065 - fanT * 0.08;
  const y = PACK_STACK_ANCHOR[1] + clamped * 0.095 + PACK_DIMS.thickness * 0.5;
  const z = PACK_STACK_ANCHOR[2] + (7 - clamped) * 0.055;
  const yaw = -0.22 + clamped * 0.052;
  return {
    pos: [x, y, z],
    rot: [-Math.PI / 2, 0, yaw],
    scale: 0.78,
  };
}

/**
 * Hovering left-of-center face-down card stack slot transform.
 * Cards stack flush along the tilted deck's local top normal with subtle hand-held jitter.
 */
export function getCardStackSlotTransform(
  slotIndex: number,
  totalCards: number,
): TransformPose {
  // slotIndex 0 is TOP of the face-down stack; last slot rests on bottom
  const heightIndex = Math.max(0, totalCards - 1 - slotIndex);
  const stackOffset = heightIndex * (CARD_DIMS.thickness + 0.008) + CARD_DIMS.thickness * 0.5;

  const jitter = Math.sin((slotIndex + 1) * 12.9898) * 43758.5453;
  const frac = jitter - Math.floor(jitter);
  const jitter2 = Math.sin((slotIndex + 4) * 78.233) * 43758.5453;
  const frac2 = jitter2 - Math.floor(jitter2);

  const offR = (frac - 0.5) * 0.028;
  const offU = (frac2 - 0.5) * 0.028;

  return {
    pos: [
      CARD_STACK_ANCHOR[0] + HELD_STACK_NORMAL.x * stackOffset + HELD_STACK_RIGHT.x * offR + HELD_STACK_UP.x * offU,
      CARD_STACK_ANCHOR[1] + HELD_STACK_NORMAL.y * stackOffset + HELD_STACK_RIGHT.y * offR + HELD_STACK_UP.y * offU,
      CARD_STACK_ANCHOR[2] + HELD_STACK_NORMAL.z * stackOffset + HELD_STACK_RIGHT.z * offR + HELD_STACK_UP.z * offU,
    ],
    rot: [
      HELD_DECK_ROT[0],
      HELD_DECK_ROT[1],
      HELD_DECK_ROT[2] + (frac - 0.5) * 0.032,
    ],
    scale: 1.0,
  };
}

/**
 * 2-row tavern spread layout in pulled order:
 * - Top arc (Slots 0..3): Pulls 1–4 left-to-right
 * - Bottom row (Slots 4..6, dynamically widening to 4 slots for 8-card Double-Hit packs): Pulls 5–8 left-to-right
 */
export function getSpreadSlotTransform(
  slotIndex: number,
  showFourHeroRow: boolean,
): TransformPose {
  if (slotIndex <= 3) {
    const topArc: Array<[number, number, number, number]> = [
      [-2.18, 0.028, -1.5, 0.075],
      [-0.6, 0.032, -1.78, 0.025],
      [0.98, 0.032, -1.78, -0.025],
      [2.56, 0.028, -1.5, -0.075],
    ];
    const [x, y, z, yaw] = topArc[slotIndex];
    return {
      pos: [x, y, z],
      rot: [-Math.PI / 2, 0, yaw],
      scale: 0.98,
    };
  }

  if (!showFourHeroRow) {
    const hero3: Array<[number, number, number, number, number]> = [
      [-1.78, 0.04, 1.18, 0.04, 1.04],
      [0.2, 0.048, 1.32, 0.0, 1.06],
      [2.18, 0.052, 1.18, -0.04, 1.04],
    ];
    const idx = Math.max(0, Math.min(2, slotIndex - 4));
    const [x, y, z, yaw, scale] = hero3[idx];
    return {
      pos: [x, y, z],
      rot: [-Math.PI / 2, 0, yaw],
      scale,
    };
  }

  const hero4: Array<[number, number, number, number, number]> = [
    [-2.48, 0.04, 1.16, 0.05, 1.01],
    [-0.7, 0.046, 1.32, 0.015, 1.03],
    [1.08, 0.048, 1.32, -0.015, 1.03],
    [2.86, 0.055, 1.16, -0.05, 1.01],
  ];
  const idx = Math.max(0, Math.min(3, slotIndex - 4));
  const [x, y, z, yaw, scale] = hero4[idx];
  return {
    pos: [x, y, z],
    rot: [-Math.PI / 2, 0, yaw],
    scale,
  };
}

export interface RoundedCardGeometries {
  edgeGeo: THREE.ExtrudeGeometry;
  frontGeo: THREE.ShapeGeometry;
  backGeo: THREE.ShapeGeometry;
}

let cachedCardGeos: RoundedCardGeometries | null = null;

function buildRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function normalizeShapeUvs(geo: THREE.ShapeGeometry, width: number, height: number): void {
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvAttr.setXY(i, (x + width / 2) / width, (y + height / 2) / height);
  }
  uvAttr.needsUpdate = true;
}

/**
 * Creates shared rounded card edge, front, and back geometries with normalized [0, 1] UVs.
 * Back geometry is rotated 180deg around Y after normalizing UVs so face-down card backs
 * render upright and un-mirrored from the overhead tabletop camera.
 */
export function getSharedRoundedCardGeometries(): RoundedCardGeometries {
  if (cachedCardGeos) return cachedCardGeos;

  const { width, height, thickness, cornerRadius } = CARD_DIMS;
  const shape = buildRoundedRectShape(width, height, cornerRadius);

  const edgeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8,
  });
  edgeGeo.translate(0, 0, -thickness / 2);

  const frontGeo = new THREE.ShapeGeometry(shape, 8);
  normalizeShapeUvs(frontGeo, width, height);
  frontGeo.translate(0, 0, thickness / 2 + 0.001);

  const backGeo = new THREE.ShapeGeometry(shape, 8);
  normalizeShapeUvs(backGeo, width, height);
  backGeo.rotateY(Math.PI);
  backGeo.translate(0, 0, -thickness / 2 - 0.001);

  cachedCardGeos = { edgeGeo, frontGeo, backGeo };
  return cachedCardGeos;
}
