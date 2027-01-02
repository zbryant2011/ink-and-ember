import * as THREE from 'three';
import { drawImageCover, requestManifestImage } from '../assets/assetLoader';
import { ASSET_MANIFEST, type TextureAssetKey } from '../assets/assetManifest';
import {
  DOMAIN_META,
  formatFlavorQuote,
  getCardCategory,
  getEmberCost,
  type CardDefinition,
  type CardFrameTreatment,
  type FrontierDomain,
  type PackCardInstance,
  type Rarity,
} from '../data/types';

export const CARD_CANVAS_WIDTH = 1024;
export const CARD_CANVAS_HEIGHT = 1434;

const RARITY_PALETTE: Record<
  Rarity,
  { borderOuter: string; borderMid: string; borderLight: string; gem: string; gemGlow: string; label: string }
> = {
  common: {
    borderOuter: '#3B3F42',
    borderMid: '#666E73',
    borderLight: '#A8B1B5',
    gem: '#8A949A',
    gemGlow: '#CBD3D6',
    label: 'C',
  },
  uncommon: {
    borderOuter: '#224542',
    borderMid: '#4F8F88',
    borderLight: '#9AD4CD',
    gem: '#5CC4B8',
    gemGlow: '#C7F6EE',
    label: 'U',
  },
  rare: {
    borderOuter: '#5E4218',
    borderMid: '#B98A3A',
    borderLight: '#F3D28A',
    gem: '#E5B24A',
    gemGlow: '#FFF0B8',
    label: 'R',
  },
  mythic: {
    borderOuter: '#571D12',
    borderMid: '#C85524',
    borderLight: '#F6B16A',
    gem: '#EB6D28',
    gemGlow: '#FFD39E',
    label: 'M',
  },
};

const cardFrontCache = new Map<string, THREE.CanvasTexture>();
const foilMaskCache = new Map<CardFrameTreatment, THREE.CanvasTexture>();
const liveCanvasRedraws = new Set<() => void>();
const textureRefreshListeners = new Set<() => void>();

let cachedCardBack: THREE.CanvasTexture | null = null;
let cachedWalnut: THREE.CanvasTexture | null = null;
let cachedPlaymatColor: THREE.CanvasTexture | null = null;
let cachedPlaymatBump: THREE.CanvasTexture | null = null;
let cachedBoxLid: THREE.CanvasTexture | null = null;
let cachedBoxSide: THREE.CanvasTexture | null = null;
let cachedBoxWallSide: THREE.CanvasTexture | null = null;
let cachedPackCover: THREE.CanvasTexture | null = null;
let cachedPackStrip: THREE.CanvasTexture | null = null;
let cachedCrinkleMap: THREE.CanvasTexture | null = null;

/**
 * Redraws every cached offscreen CanvasTexture in-place so toggling between
 * Phase 2 painted assets and Phase 1 greybox procedural rendering is instant.
 */
export function refreshAllProceduralAndManifestTextures(): void {
  liveCanvasRedraws.forEach((redraw) => redraw());
  textureRefreshListeners.forEach((listener) => listener());
}

/**
 * Subscribes UI canvases (such as the Collector's Binder) to live artMode
 * refresh notifications so toggling greybox/Phase 2 redraws mounted canvases.
 */
export function subscribeTextureRefresh(listener: () => void): () => void {
  textureRefreshListeners.add(listener);
  return () => {
    textureRefreshListeners.delete(listener);
  };
}

export function getCardArtKey(
  card: CardDefinition,
  treatment: CardFrameTreatment = 'standard',
): TextureAssetKey | null {
  if (treatment === 'hero') {
    if (card.heroArtId && card.heroArtId in ASSET_MANIFEST.textures) {
      return card.heroArtId as TextureAssetKey;
    }
    if (card.altArtId && card.altArtId in ASSET_MANIFEST.textures) {
      return card.altArtId as TextureAssetKey;
    }
  } else if (treatment === 'borderless') {
    if (card.borderlessArtId && card.borderlessArtId in ASSET_MANIFEST.textures) {
      return card.borderlessArtId as TextureAssetKey;
    }
    if (card.altArtId && card.altArtId in ASSET_MANIFEST.textures) {
      return card.altArtId as TextureAssetKey;
    }
    if (card.heroArtId && card.heroArtId in ASSET_MANIFEST.textures) {
      return card.heroArtId as TextureAssetKey;
    }
  } else if (treatment === 'showcase') {
    if (card.altArtId && card.altArtId in ASSET_MANIFEST.textures) {
      return card.altArtId as TextureAssetKey;
    }
    if (card.heroArtId && card.heroArtId in ASSET_MANIFEST.textures) {
      return card.heroArtId as TextureAssetKey;
    }
  }
  return card.artId in ASSET_MANIFEST.textures ? (card.artId as TextureAssetKey) : null;
}

function getStandardFrameKey(rarity: Rarity): TextureAssetKey {
  if (rarity === 'common') return 'card_frame_common';
  if (rarity === 'uncommon') return 'card_frame_uncommon';
  if (rarity === 'mythic') return 'card_frame_mythic';
  return 'card_frame_rare';
}

function registerLiveTexture(redraw: () => void): void {
  liveCanvasRedraws.add(redraw);
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

function finalizeDataTexture(canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

function measureWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = testLine;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

interface StoryFlavorBlockOptions {
  centerX: number;
  boxTop: number;
  boxHeight: number;
  maxWidth: number;
  color: string;
  sizes: number[];
  lineHeightRatio?: number;
  shadowColor?: string;
  shadowBlur?: number;
}

function drawStoryFlavorBlock(
  ctx: CanvasRenderingContext2D,
  flavorText: string,
  opts: StoryFlavorBlockOptions,
): void {
  const quoted = formatFlavorQuote(flavorText);
  const ratio = opts.lineHeightRatio ?? 1.32;
  let chosenSize = opts.sizes[opts.sizes.length - 1];
  let chosenLH = Math.round(chosenSize * ratio);
  let chosenLines: string[] = [];

  for (const size of opts.sizes) {
    ctx.font = `italic ${size}px "EB Garamond", Georgia, serif`;
    const lines = measureWrappedLines(ctx, quoted, opts.maxWidth);
    const lh = Math.round(size * ratio);
    const blockHeight = (lines.length - 1) * lh + size;
    chosenSize = size;
    chosenLH = lh;
    chosenLines = lines;
    if (blockHeight <= opts.boxHeight) {
      break;
    }
  }

  const blockHeight = (chosenLines.length - 1) * chosenLH + chosenSize;
  const startY = opts.boxTop + Math.max(0, (opts.boxHeight - blockHeight) / 2);

  ctx.save();
  ctx.font = `italic ${chosenSize}px "EB Garamond", Georgia, serif`;
  ctx.fillStyle = opts.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  if (opts.shadowColor && opts.shadowBlur) {
    ctx.shadowColor = opts.shadowColor;
    ctx.shadowBlur = opts.shadowBlur;
  }
  chosenLines.forEach((ln, idx) => {
    ctx.fillText(ln, opts.centerX, startY + idx * chosenLH);
  });
  ctx.restore();
}

function seedFromString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintPaperGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.04,
  seed = 11,
): void {
  const rng = makeRng(seed);
  ctx.save();
  for (let i = 0; i < 420; i++) {
    const gx = x + rng() * w;
    const gy = y + rng() * h;
    const r = 1 + rng() * 3.2;
    ctx.fillStyle =
      rng() > 0.5 ? `rgba(255,244,220,${alpha})` : `rgba(38,24,14,${alpha * 1.15})`;
    ctx.fillRect(gx, gy, r, r * 0.7);
  }
  ctx.restore();
}

/**
 * Draws a distinct, grounded Cozy Tabletop Alchemy geometric illustration
 * for each of the 12 sample cards in Phase 1.
 */
function drawAlchemicalArt(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  x: number,
  y: number,
  w: number,
  h: number,
  treatment: CardFrameTreatment,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const cx = x + w * 0.5;
  const cy = treatment === 'borderless' || treatment === 'hero' ? y + h * 0.42 : y + h * 0.5;
  const minDim = Math.min(w, h);
  const accent = card.paletteAccent;

  // Deep atmospheric painted wash
  const bg = ctx.createRadialGradient(cx, cy - minDim * 0.08, minDim * 0.05, cx, cy, Math.max(w, h) * 0.72);
  if (treatment === 'showcase') {
    bg.addColorStop(0, '#E9D9BA');
    bg.addColorStop(0.55, '#CFB68E');
    bg.addColorStop(1, '#8C6E4B');
  } else {
    bg.addColorStop(0, '#3C2B20');
    bg.addColorStop(0.45, '#211813');
    bg.addColorStop(1, '#0F0B09');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Accent luminous aura behind focal sigil
  const aura = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, minDim * 0.52);
  aura.addColorStop(0, treatment === 'showcase' ? 'rgba(200,130,52,0.34)' : `${accent}AA`);
  aura.addColorStop(0.55, `${accent}33`);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(x, y, w, h);

  // Subtle candlelit dust flecks
  const rng = makeRng(seedFromString(card.artId));
  for (let i = 0; i < 64; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const pr = 1 + rng() * (treatment === 'borderless' || treatment === 'hero' ? 3.5 : 2.5);
    ctx.fillStyle =
      treatment === 'showcase'
        ? `rgba(42,26,16,${0.08 + rng() * 0.12})`
        : `rgba(255,232,190,${0.12 + rng() * 0.35})`;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ink / brass line palette
  const lineMain = treatment === 'showcase' ? '#241812' : '#F0D59E';
  const lineSoft = treatment === 'showcase' ? 'rgba(36,24,18,0.45)' : 'rgba(232,195,120,0.38)';
  const fillAccent = treatment === 'showcase' ? accent : accent;

  // Fine astrolabe construction circles framing the centerpiece
  ctx.strokeStyle = lineSoft;
  ctx.lineWidth = treatment === 'showcase' ? 2.5 : 2;
  ctx.beginPath();
  ctx.arc(cx, cy, minDim * 0.36, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, minDim * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Card-specific focal alchemy illustration
  ctx.translate(cx, cy);
  const s = minDim * 0.34;
  ctx.strokeStyle = lineMain;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (card.artId) {
    case 'card_art_01': {
      // Dried Nightbloom: symmetrical moon-petaled botanical sprig
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.92);
      ctx.quadraticCurveTo(-s * 0.12, s * 0.25, 0, -s * 0.65);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        const angle = i * 0.56 - Math.PI / 2;
        ctx.save();
        ctx.translate(0, -s * 0.35);
        ctx.rotate(angle + Math.PI / 2);
        ctx.fillStyle = fillAccent;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.36, s * 0.14, s * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Small lower leaves
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = '#3B5E50';
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.3, s * 0.35, s * 0.26, s * 0.1, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }
    case 'card_art_02': {
      // Tallow Study Candle: wax pillar, brass saucer, warm layered flame
      ctx.fillStyle = '#8F6A36';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, s * 0.72, s * 0.62, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EDE0C4';
      roundRectPath(ctx, -s * 0.2, -s * 0.08, s * 0.4, s * 0.78, 12);
      ctx.fill();
      ctx.stroke();
      // Wax drip
      ctx.beginPath();
      ctx.moveTo(s * 0.1, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.18, s * 0.26, s * 0.08, s * 0.34);
      ctx.stroke();
      // Flame
      const flameGrad = ctx.createRadialGradient(0, -s * 0.4, s * 0.05, 0, -s * 0.42, s * 0.45);
      flameGrad.addColorStop(0, '#FFF6CF');
      flameGrad.addColorStop(0.5, '#F0A444');
      flameGrad.addColorStop(1, '#D1591D');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.88);
      ctx.bezierCurveTo(s * 0.34, -s * 0.45, s * 0.24, -s * 0.14, 0, -s * 0.14);
      ctx.bezierCurveTo(-s * 0.24, -s * 0.14, -s * 0.34, -s * 0.45, 0, -s * 0.88);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'card_art_03': {
      // Copper Weighing Tongs: crossed apothecary forceps + balance pan
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#C88B59';
      ctx.beginPath();
      ctx.moveTo(-s * 0.56, s * 0.74);
      ctx.quadraticCurveTo(-s * 0.08, 0, s * 0.46, -s * 0.72);
      ctx.moveTo(s * 0.56, s * 0.74);
      ctx.quadraticCurveTo(s * 0.08, 0, -s * 0.46, -s * 0.72);
      ctx.stroke();
      ctx.strokeStyle = lineMain;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = '#3B251A';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.52, s * 0.18, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
      break;
    }
    case 'card_art_04': {
      // Pressed Fern Monograph: open leather book with central botanical frond
      ctx.lineWidth = 4;
      ctx.fillStyle = '#E8DCC2';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.48);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.62, -s * 0.82, -s * 0.42);
      ctx.lineTo(-s * 0.74, s * 0.54);
      ctx.quadraticCurveTo(-s * 0.36, s * 0.36, 0, s * 0.56);
      ctx.quadraticCurveTo(s * 0.36, s * 0.36, s * 0.74, s * 0.54);
      ctx.lineTo(s * 0.82, -s * 0.42);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.62, 0, -s * 0.48);
      ctx.fill();
      ctx.stroke();
      // Spine & frond
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.48);
      ctx.lineTo(0, s * 0.56);
      ctx.stroke();
      ctx.strokeStyle = '#3E6E52';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, s * 0.28);
      ctx.lineTo(-s * 0.32, -s * 0.34);
      for (let i = 0; i < 5; i++) {
        const fy = s * 0.16 - i * s * 0.1;
        ctx.moveTo(-s * 0.38 + i * 0.02 * s, fy);
        ctx.lineTo(-s * 0.56 + i * 0.02 * s, fy - s * 0.06);
        ctx.moveTo(-s * 0.38 + i * 0.02 * s, fy);
        ctx.lineTo(-s * 0.22 + i * 0.02 * s, fy - s * 0.06);
      }
      ctx.stroke();
      // Script lines right page
      ctx.strokeStyle = '#5D4632';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 5; i++) {
        const ly = -s * 0.22 + i * s * 0.13;
        ctx.beginPath();
        ctx.moveTo(s * 0.16, ly);
        ctx.lineTo(s * 0.62, ly - s * 0.02);
        ctx.stroke();
      }
      break;
    }
    case 'card_art_05': {
      // Mothwing Tincture: smoked glass vial + delicate moth wings
      ctx.lineWidth = 3.5;
      ctx.fillStyle = `${fillAccent}66`;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.1);
        ctx.bezierCurveTo(dir * s * 0.95, -s * 0.62, dir * s * 0.98, s * 0.22, dir * s * 0.2, s * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Vial bulb
      ctx.fillStyle = '#4B8E88';
      ctx.beginPath();
      ctx.arc(0, s * 0.24, s * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D8E7E1';
      roundRectPath(ctx, -s * 0.14, -s * 0.56, s * 0.28, s * 0.44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9E6E3B';
      roundRectPath(ctx, -s * 0.16, -s * 0.72, s * 0.32, s * 0.18, 6);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'card_art_06': {
      // Brass Astrolabe: nested eccentric rings + pointer alidade
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#D7B067';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.1, s * 0.08, s * 0.32, 0, Math.PI * 2);
      ctx.stroke();
      // Compass ticks
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * s * 0.66, Math.sin(a) * s * 0.66);
        ctx.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8);
        ctx.stroke();
      }
      // Diagonal pointer
      ctx.strokeStyle = lineMain;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, s * 0.42);
      ctx.lineTo(s * 0.72, -s * 0.42);
      ctx.stroke();
      ctx.fillStyle = '#F0C673';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'card_art_07': {
      // Soot-Glass Lantern: faceted glass cage with suspended ember core
      ctx.lineWidth = 4;
      ctx.fillStyle = 'rgba(130, 181, 167, 0.25)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.32, -s * 0.48);
      ctx.lineTo(s * 0.32, -s * 0.48);
      ctx.lineTo(s * 0.44, s * 0.44);
      ctx.lineTo(-s * 0.44, s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cap & base
      ctx.fillStyle = '#3C322A';
      ctx.beginPath();
      ctx.moveTo(-s * 0.52, -s * 0.48);
      ctx.lineTo(0, -s * 0.82);
      ctx.lineTo(s * 0.52, -s * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, -s * 0.5, s * 0.44, s * 1.0, s * 0.16, 6);
      ctx.fill();
      ctx.stroke();
      // Inner core
      const core = ctx.createRadialGradient(0, 0, s * 0.04, 0, 0, s * 0.35);
      core.addColorStop(0, '#FFF1BA');
      core.addColorStop(0.5, '#EC9142');
      core.addColorStop(1, 'rgba(236,145,66,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Vertical bars
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.48);
      ctx.lineTo(0, s * 0.44);
      ctx.stroke();
      break;
    }
    case 'card_art_08': {
      // Marginalia of Sparks: sweeping quill nib radiating sparks
      ctx.lineWidth = 4;
      ctx.fillStyle = '#E8D5B2';
      ctx.beginPath();
      ctx.moveTo(-s * 0.58, s * 0.72);
      ctx.bezierCurveTo(-s * 0.25, -s * 0.2, s * 0.15, -s * 0.75, s * 0.72, -s * 0.72);
      ctx.bezierCurveTo(s * 0.36, -s * 0.08, -s * 0.08, s * 0.32, -s * 0.58, s * 0.72);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#C99642';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.58, s * 0.72);
      ctx.lineTo(s * 0.58, -s * 0.58);
      ctx.stroke();
      // Sparks radiating around nib
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const r = s * (0.38 + (i % 3) * 0.16);
        const sx = -s * 0.18 + Math.cos(a) * r;
        const sy = s * 0.22 + Math.sin(a) * r;
        ctx.fillStyle = '#F6BB5C';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 16);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx, sy + 16);
        ctx.lineTo(sx - 6, sy);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'card_art_09': {
      // Alembic of First Dawn: coiled swan-neck distillation vessel + rising sun halo
      const sun = ctx.createRadialGradient(0, -s * 0.15, s * 0.06, 0, -s * 0.15, s * 0.65);
      sun.addColorStop(0, '#FFF5C4');
      sun.addColorStop(0.5, '#EBB148');
      sun.addColorStop(1, 'rgba(235,177,72,0)');
      ctx.fillStyle = sun;
      ctx.beginPath();
      ctx.arc(0, -s * 0.15, s * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.fillStyle = '#D99E3D';
      ctx.beginPath();
      ctx.arc(-s * 0.18, s * 0.28, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Swan neck
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.12);
      ctx.bezierCurveTo(-s * 0.18, -s * 0.85, s * 0.46, -s * 0.78, s * 0.56, s * 0.18);
      ctx.stroke();
      // Receiver drop
      ctx.fillStyle = '#FFE89E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s * 0.56, s * 0.28);
      ctx.bezierCurveTo(s * 0.72, s * 0.52, s * 0.56, s * 0.68, s * 0.56, s * 0.68);
      ctx.bezierCurveTo(s * 0.56, s * 0.68, s * 0.4, s * 0.52, s * 0.56, s * 0.28);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'card_art_10': {
      // Codex of Living Ink: vertical grimoire sealed with glowing ink-eye sigil & tendrils
      ctx.lineWidth = 4.5;
      ctx.fillStyle = '#33241B';
      roundRectPath(ctx, -s * 0.54, -s * 0.68, s * 1.08, s * 1.36, 18);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#E4B85A';
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, -s * 0.4, -s * 0.54, s * 0.8, s * 1.08, 10);
      ctx.stroke();
      // Flowing ink tendrils
      ctx.strokeStyle = '#D8A94A';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const oy = -s * 0.3 + i * s * 0.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(dir * s * 0.5, oy - s * 0.22, dir * s * 0.8, oy + s * 0.28, dir * s * 0.9, oy);
        ctx.stroke();
      }
      // Central gilded seal
      ctx.fillStyle = '#E5BA58';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E1510';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.14);
      ctx.lineTo(s * 0.14, 0);
      ctx.lineTo(0, s * 0.14);
      ctx.lineTo(-s * 0.14, 0);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'card_art_11': {
      // Emberheart Crucible: ornate tripod cauldron bursting with molten geometric heart
      ctx.lineWidth = 5;
      ctx.fillStyle = '#F28031';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.lineTo(s * 0.36, -s * 0.16);
      ctx.lineTo(0, s * 0.12);
      ctx.lineTo(-s * 0.36, -s * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner molten core
      ctx.fillStyle = '#FFE89B';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.56);
      ctx.lineTo(s * 0.16, -s * 0.18);
      ctx.lineTo(0, -s * 0.02);
      ctx.lineTo(-s * 0.16, -s * 0.18);
      ctx.closePath();
      ctx.fill();
      // Heavy iron-brass crucible bowl
      ctx.fillStyle = '#3B261C';
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.58, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rim highlight
      ctx.strokeStyle = '#E8A852';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, s * 0.12);
      ctx.lineTo(s * 0.62, s * 0.12);
      ctx.stroke();
      // Tripod legs
      ctx.strokeStyle = lineMain;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-s * 0.36, s * 0.56);
      ctx.lineTo(-s * 0.54, s * 0.86);
      ctx.moveTo(s * 0.36, s * 0.56);
      ctx.lineTo(s * 0.54, s * 0.86);
      ctx.stroke();
      break;
    }
    case 'card_art_12':
    default: {
      // The Alchemist's Sovereign Flame: crowned sunburst alchemy emblem
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2;
        const len = i % 2 === 0 ? s * 0.94 : s * 0.62;
        ctx.strokeStyle = i % 2 === 0 ? '#F6B159' : '#DF6623';
        ctx.lineWidth = i % 2 === 0 ? 5 : 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * s * 0.2, Math.sin(a) * s * 0.2);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      const ember = ctx.createRadialGradient(0, 0, s * 0.04, 0, 0, s * 0.52);
      ember.addColorStop(0, '#FFF8D6');
      ember.addColorStop(0.45, '#F29A3F');
      ember.addColorStop(1, '#B33B17');
      ctx.fillStyle = ember;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = lineMain;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.62);
      ctx.bezierCurveTo(s * 0.58, -s * 0.14, s * 0.42, s * 0.54, 0, s * 0.58);
      ctx.bezierCurveTo(-s * 0.42, s * 0.54, -s * 0.58, -s * 0.14, 0, -s * 0.62);
      ctx.fill();
      ctx.stroke();
      // Sovereign brass crown above core
      ctx.strokeStyle = '#FCE09B';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.52);
      ctx.lineTo(-s * 0.24, -s * 0.78);
      ctx.lineTo(0, -s * 0.6);
      ctx.lineTo(s * 0.24, -s * 0.78);
      ctx.lineTo(s * 0.34, -s * 0.52);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function drawHearthFlameVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  const flame = ctx.createRadialGradient(cx, cy + size * 0.12, size * 0.08, cx, cy, size * 0.9);
  flame.addColorStop(0, '#FFF6C8');
  flame.addColorStop(0.55, '#EB8230');
  flame.addColorStop(1, '#9E2B14');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 0.92);
  ctx.bezierCurveTo(cx + size * 0.72, cy - size * 0.18, cx + size * 0.62, cy + size * 0.75, cx, cy + size * 0.85);
  ctx.bezierCurveTo(cx - size * 0.62, cy + size * 0.75, cx - size * 0.72, cy - size * 0.18, cx, cy - size * 0.92);
  ctx.fill();
  ctx.strokeStyle = '#2B160B';
  ctx.lineWidth = Math.max(1.5, size * 0.09);
  ctx.stroke();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawDomainCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  domain: FrontierDomain,
): void {
  const meta = DOMAIN_META[domain];
  ctx.save();

  // Outer brass shadow bevel
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#26180F';
  ctx.fill();

  // Enameled domain medallion
  const bg = ctx.createRadialGradient(
    cx - radius * 0.25,
    cy - radius * 0.28,
    radius * 0.12,
    cx,
    cy,
    radius,
  );
  bg.addColorStop(0, meta.paletteAnchor);
  bg.addColorStop(0.75, meta.badgeBg);
  bg.addColorStop(1, '#120C08');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.lineWidth = 2.8;
  ctx.strokeStyle = meta.badgeBorder;
  ctx.stroke();

  // Geometric domain glyph inside
  const s = radius * 0.56;
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#FAF0DC';
  ctx.fillStyle = '#FAF0DC';
  ctx.lineWidth = Math.max(2, radius * 0.095);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (domain) {
    case 'Bastion': {
      // 3-crenel castle battlement tower arch
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.72);
      ctx.lineTo(-s * 0.62, -s * 0.72);
      ctx.lineTo(-s * 0.62, -s * 0.36);
      ctx.lineTo(-s * 0.22, -s * 0.36);
      ctx.lineTo(-s * 0.22, -s * 0.72);
      ctx.lineTo(s * 0.22, -s * 0.72);
      ctx.lineTo(s * 0.22, -s * 0.36);
      ctx.lineTo(s * 0.62, -s * 0.36);
      ctx.lineTo(s * 0.62, -s * 0.72);
      ctx.lineTo(s, -s * 0.72);
      ctx.lineTo(s * 0.88, s * 0.78);
      ctx.lineTo(-s * 0.88, s * 0.78);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.38, s * 0.32, Math.PI, 0, false);
      ctx.lineTo(s * 0.32, s * 0.78);
      ctx.lineTo(-s * 0.32, s * 0.78);
      ctx.closePath();
      ctx.fillStyle = '#E8BE7A';
      ctx.fill();
      break;
    }
    case 'Crucible': {
      // Flaming anvil / molten diamond core
      ctx.fillStyle = '#FFDF9E';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.92);
      ctx.lineTo(s * 0.52, -s * 0.14);
      ctx.lineTo(0, s * 0.24);
      ctx.lineTo(-s * 0.52, -s * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F28B54';
      ctx.beginPath();
      ctx.moveTo(-s * 0.86, s * 0.28);
      ctx.lineTo(s * 0.86, s * 0.28);
      ctx.lineTo(s * 0.58, s * 0.78);
      ctx.lineTo(-s * 0.58, s * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'Folio': {
      // Open codex pages & nib diamond
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.42);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.72, -s * 0.88, -s * 0.42);
      ctx.lineTo(-s * 0.82, s * 0.56);
      ctx.quadraticCurveTo(-s * 0.42, s * 0.32, 0, s * 0.64);
      ctx.quadraticCurveTo(s * 0.42, s * 0.32, s * 0.82, s * 0.56);
      ctx.lineTo(s * 0.88, -s * 0.42);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.72, 0, -s * 0.42);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.42);
      ctx.lineTo(0, s * 0.64);
      ctx.stroke();
      ctx.fillStyle = '#C8E6F8';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.92);
      ctx.lineTo(s * 0.26, -s * 0.54);
      ctx.lineTo(0, -s * 0.16);
      ctx.lineTo(-s * 0.26, -s * 0.54);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'Horizon': {
      // Soaring wind-rose star + wing chevron
      drawFourPointStar(ctx, 0, 0, s * 0.96, s * 0.3);
      ctx.fillStyle = '#FFF0BE';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = meta.badgeBg;
      ctx.fill();
      break;
    }
    case 'Wilds': {
      // Triple-leaf botanical bough
      ctx.beginPath();
      ctx.moveTo(0, s * 0.84);
      ctx.lineTo(0, -s * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#B8E4C2';
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.54, s * 0.28, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.44, s * 0.12, s * 0.42, s * 0.2, dir * -0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }
    case 'Mistveil': {
      // Shrouded crescent & mist waves
      ctx.beginPath();
      ctx.arc(s * 0.08, -s * 0.14, s * 0.56, Math.PI * 0.25, Math.PI * 1.75, false);
      ctx.arc(s * 0.34, -s * 0.14, s * 0.42, Math.PI * 1.65, Math.PI * 0.35, true);
      ctx.closePath();
      ctx.fillStyle = '#DCE8F2';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, s * 0.52);
      ctx.quadraticCurveTo(-s * 0.3, s * 0.28, s * 0.12, s * 0.52);
      ctx.quadraticCurveTo(s * 0.5, s * 0.74, s * 0.82, s * 0.52);
      ctx.stroke();
      break;
    }
    case 'Neutral':
    default: {
      // Crossed frontier road-compass / 6-spoke wheel
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#E6D4BC';
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function drawProsperityPips(
  ctx: CanvasRenderingContext2D,
  x: number,
  cy: number,
  prosperity: number,
): void {
  if (!prosperity || prosperity <= 0) return;
  const starCount = Math.min(3, Math.max(1, prosperity));
  const h = 44;
  const starSpacing = 28;
  const w = 48 + starCount * starSpacing;
  const y = cy - h / 2;

  ctx.save();
  // Drop shadow behind plaque
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;

  const plaqueGrad = ctx.createLinearGradient(x, y, x, y + h);
  plaqueGrad.addColorStop(0, '#2A2018');
  plaqueGrad.addColorStop(0.5, '#19120D');
  plaqueGrad.addColorStop(1, '#261C14');
  ctx.fillStyle = plaqueGrad;
  roundRectPath(ctx, x, y, w, h, 22);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E5B95C';
  ctx.stroke();

  // Subtle inner gold hairline
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.45)';
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 18);
  ctx.stroke();

  // Golden 4-point Prosperity stars
  for (let i = 0; i < starCount; i++) {
    const sx = x + 24 + i * starSpacing;
    drawFourPointStar(ctx, sx, cy, 12.5, 4.8);
    ctx.fillStyle = '#F7D275';
    ctx.fill();
    ctx.strokeStyle = '#5C3A12';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Bold numeral summary
  ctx.fillStyle = '#FFF3CE';
  ctx.font = '700 24px "Cinzel", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(prosperity), x + 22 + starCount * starSpacing, cy + 1.5);
  ctx.restore();
}

function drawStatBadgeMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  value: number,
  kind: 'power' | 'resolve' | 'durability' | 'stability',
): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.72)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;

  // Shield/medallion base shape
  const drawShape = (r: number) => {
    ctx.beginPath();
    if (kind === 'durability') {
      // Fortified bastion shield
      ctx.moveTo(cx - r * 0.88, cy - r * 0.78);
      ctx.lineTo(cx + r * 0.88, cy - r * 0.78);
      ctx.lineTo(cx + r * 0.88, cy + r * 0.12);
      ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.78, cx, cy + r * 1.02);
      ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.78, cx - r * 0.88, cy + r * 0.12);
      ctx.closePath();
    } else if (kind === 'resolve') {
      // Rounded heart-shield
      ctx.moveTo(cx, cy + r * 1.02);
      ctx.bezierCurveTo(cx - r * 1.08, cy + r * 0.42, cx - r * 1.06, cy - r * 0.62, cx - r * 0.42, cy - r * 0.84);
      ctx.quadraticCurveTo(cx, cy - r * 0.68, cx + r * 0.42, cy - r * 0.84);
      ctx.bezierCurveTo(cx + r * 1.06, cy - r * 0.62, cx + r * 1.08, cy + r * 0.42, cx, cy + r * 1.02);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
  };

  drawShape(radius + 3);
  ctx.fillStyle = '#24170E';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const fillGrad = ctx.createRadialGradient(
    cx - radius * 0.25,
    cy - radius * 0.3,
    radius * 0.12,
    cx,
    cy,
    radius * 1.05,
  );
  if (kind === 'power') {
    fillGrad.addColorStop(0, '#5A3A24');
    fillGrad.addColorStop(0.6, '#2E2018');
    fillGrad.addColorStop(1, '#150F0B');
  } else if (kind === 'resolve') {
    fillGrad.addColorStop(0, '#A83B28');
    fillGrad.addColorStop(0.65, '#681E15');
    fillGrad.addColorStop(1, '#2E0B07');
  } else if (kind === 'durability') {
    fillGrad.addColorStop(0, '#7B8A94');
    fillGrad.addColorStop(0.6, '#435059');
    fillGrad.addColorStop(1, '#1D252B');
  } else {
    fillGrad.addColorStop(0, '#E39A3C');
    fillGrad.addColorStop(0.6, '#9B4B1A');
    fillGrad.addColorStop(1, '#471B09');
  }

  drawShape(radius);
  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = kind === 'durability' ? '#D6C39A' : '#E8BE6E';
  ctx.stroke();

  // Tiny upper glyph tag (subtle sword / heart / bastion / flame)
  const gy = cy - radius * 0.45;
  ctx.fillStyle = 'rgba(255,244,218,0.88)';
  ctx.strokeStyle = 'rgba(255,244,218,0.88)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (kind === 'power') {
    ctx.beginPath();
    ctx.moveTo(cx - 10, gy + 8);
    ctx.lineTo(cx + 10, gy - 8);
    ctx.moveTo(cx + 10, gy + 8);
    ctx.lineTo(cx - 10, gy - 8);
    ctx.stroke();
  } else if (kind === 'resolve') {
    ctx.beginPath();
    ctx.moveTo(cx, gy + 7);
    ctx.bezierCurveTo(cx - 11, gy, cx - 10, gy - 9, cx, gy - 3);
    ctx.bezierCurveTo(cx + 10, gy - 9, cx + 11, gy, cx, gy + 7);
    ctx.fill();
  } else if (kind === 'durability') {
    ctx.strokeRect(cx - 7, gy - 6, 14, 12);
    ctx.beginPath();
    ctx.moveTo(cx, gy - 6);
    ctx.lineTo(cx, gy + 6);
    ctx.stroke();
  } else {
    drawHearthFlameVector(ctx, cx, gy, 8);
  }

  // Crisp numeral
  ctx.fillStyle = '#FFF6E2';
  ctx.font = `700 ${value >= 10 ? Math.round(radius * 0.84) : Math.round(radius * 0.98)}px "Cinzel", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 4;
  ctx.fillText(String(value), cx, cy + radius * 0.14);
  ctx.restore();
}

function drawCardStatBadges(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  leftPos: [number, number],
  rightPos: [number, number],
  radius = 42,
): void {
  if (card.power !== undefined) {
    drawStatBadgeMedallion(ctx, leftPos[0], leftPos[1], radius, card.power, 'power');
  }
  if (card.resolve !== undefined) {
    drawStatBadgeMedallion(ctx, rightPos[0], rightPos[1], radius, card.resolve, 'resolve');
  } else if (card.durability !== undefined) {
    drawStatBadgeMedallion(ctx, rightPos[0], rightPos[1], radius, card.durability, 'durability');
  } else if (card.stability !== undefined) {
    drawStatBadgeMedallion(ctx, rightPos[0], rightPos[1], radius, card.stability, 'stability');
  }
}

interface AdaptiveRulesOpts {
  x: number;
  y: number;
  maxWidth: number;
  maxBottomY: number;
  rulesColor: string;
  flavorColor: string;
  dividerColor: string;
  hasBottomBadges: boolean;
  shadowColor?: string;
  shadowBlur?: number;
}

const RULES_LEAD_CLAUSES = [
  'Haven [Action, Exhaust, 1 Ember]:',
  'Haven [Action, Exhaust]:',
  'Battlefield:',
  'Overbuild Bonus:',
  'At Dawn:',
  'At Dusk:',
  'Once per round:',
  'Action:',
  '[Ward]',
  '[Action, Exhaust, Ink 3]:',
  '[Action, Exhaust, Ink 2]:',
  '[Action, Exhaust, 2 Ember]:',
  '[Action, Exhaust, 1 Ember]:',
  '[Action, Exhaust]:',
  '[Action, Ink 3]:',
  '[Action, Ink 2]:',
  'Airborne, Swift.',
  'Guard, Ranged, Thorns 2',
  'Guard, Thorns 2.',
  'Guard, Thorns 1',
  'Guard.',
  'Swift.',
  'Airborne.',
  'Ranged.',
];

interface WrappedStyledParagraph {
  lines: Array<{ leadBold: string; rest: string }>;
}

function wrapRulesParagraph(
  ctx: CanvasRenderingContext2D,
  paragraph: string,
  maxWidth: number,
  fontSize: number,
): WrappedStyledParagraph {
  const trimmed = paragraph.trim();
  let leadBold = '';
  let remainder = trimmed;
  for (const clause of RULES_LEAD_CLAUSES) {
    if (trimmed.startsWith(clause)) {
      leadBold = clause;
      remainder = trimmed.slice(clause.length);
      break;
    }
  }

  const lines: Array<{ leadBold: string; rest: string }> = [];
  const words = (remainder.trim() ? remainder.trim().split(/\s+/) : []);
  let firstLine = true;
  let currentText = '';

  const measureLead = () => {
    if (!leadBold) return 0;
    ctx.font = `700 ${fontSize}px "EB Garamond", Georgia, serif`;
    return ctx.measureText(leadBold).width;
  };

  const leadWidth = measureLead();
  ctx.font = `400 ${fontSize}px "EB Garamond", Georgia, serif`;

  if (words.length === 0) {
    lines.push({ leadBold, rest: '' });
    return { lines };
  }

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const spacer = firstLine && leadBold ? (currentText ? ' ' : ' ') : (currentText ? ' ' : '');
    const candidate = currentText ? `${currentText} ${w}` : `${spacer}${w}`;
    const usedW = (firstLine ? leadWidth : 0) + ctx.measureText(candidate).width;
    if (usedW > maxWidth && currentText) {
      lines.push({ leadBold: firstLine ? leadBold : '', rest: currentText });
      firstLine = false;
      currentText = w;
    } else {
      currentText = candidate;
    }
  }
  if (currentText || (firstLine && leadBold)) {
    lines.push({ leadBold: firstLine ? leadBold : '', rest: currentText });
  }
  return { lines };
}

function drawRulesAndFlavorBlock(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  opts: AdaptiveRulesOpts,
): void {
  const rulesText = card.rulesText?.trim() ?? '';
  const flavorQuoted = formatFlavorQuote(card.flavorText);
  const availH = opts.maxBottomY - opts.y;
  const tiers = [
    { rules: 31, flavor: 24, rRatio: 1.24, fRatio: 1.22, gap: 14 },
    { rules: 28, flavor: 22, rRatio: 1.22, fRatio: 1.2, gap: 12 },
    { rules: 25, flavor: 20, rRatio: 1.2, fRatio: 1.18, gap: 10 },
    { rules: 22.5, flavor: 18.5, rRatio: 1.18, fRatio: 1.16, gap: 9 },
    { rules: 20, flavor: 17, rRatio: 1.16, fRatio: 1.14, gap: 8 },
  ];

  // Slightly narrow flavor width if bottom badges encroach on lower corners
  const flavorMaxW = opts.hasBottomBadges ? opts.maxWidth - 96 : opts.maxWidth;
  const flavorX = opts.hasBottomBadges ? opts.x + 48 : opts.x;

  const paragraphs = rulesText ? rulesText.split('\n').filter((p) => p.trim().length > 0) : [];

  let chosen = tiers[tiers.length - 1];
  let chosenParas: WrappedStyledParagraph[] = [];
  let chosenFlavorLines: string[] = [];

  for (const tier of tiers) {
    const rLH = Math.round(tier.rules * tier.rRatio);
    const fLH = Math.round(tier.flavor * tier.fRatio);

    const parsedParas = paragraphs.map((p) => wrapRulesParagraph(ctx, p, opts.maxWidth, tier.rules));
    const totalRulesLines = parsedParas.reduce((sum, p) => sum + p.lines.length, 0);
    const paraGaps = Math.max(0, parsedParas.length - 1) * Math.round(tier.gap * 0.5);
    const rulesH = totalRulesLines * rLH + paraGaps;

    ctx.font = `italic ${tier.flavor}px "EB Garamond", Georgia, serif`;
    const fLines = measureWrappedLines(ctx, flavorQuoted, flavorMaxW);
    const flavorH = fLines.length * fLH;

    const totalH = rulesH + tier.gap * 2 + 2 + flavorH;
    chosen = tier;
    chosenParas = parsedParas;
    chosenFlavorLines = fLines;
    if (totalH <= availH) {
      break;
    }
  }

  const rLH = Math.round(chosen.rules * chosen.rRatio);
  const fLH = Math.round(chosen.flavor * chosen.fRatio);
  let cursorY = opts.y;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  if (opts.shadowColor && opts.shadowBlur) {
    ctx.shadowColor = opts.shadowColor;
    ctx.shadowBlur = opts.shadowBlur;
  }

  chosenParas.forEach((para, pIdx) => {
    para.lines.forEach((line) => {
      let lx = opts.x;
      if (line.leadBold) {
        ctx.fillStyle = opts.rulesColor;
        ctx.font = `700 ${chosen.rules}px "EB Garamond", Georgia, serif`;
        ctx.fillText(line.leadBold, lx, cursorY);
        lx += ctx.measureText(line.leadBold).width;
      }
      if (line.rest) {
        ctx.fillStyle = opts.rulesColor;
        ctx.font = `400 ${chosen.rules}px "EB Garamond", Georgia, serif`;
        ctx.fillText(line.rest, lx, cursorY);
      }
      cursorY += rLH;
    });
    if (pIdx < chosenParas.length - 1) {
      cursorY += Math.round(chosen.gap * 0.5);
    }
  });

  // Thin brass divider
  const divY = cursorY + chosen.gap;
  if (divY + 8 < opts.maxBottomY) {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = opts.dividerColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(opts.x + 28, divY);
    ctx.lineTo(opts.x + opts.maxWidth - 28, divY);
    ctx.stroke();

    // Italic flavor quote
    if (opts.shadowColor && opts.shadowBlur) {
      ctx.shadowColor = opts.shadowColor;
      ctx.shadowBlur = opts.shadowBlur;
    }
    ctx.fillStyle = opts.flavorColor;
    ctx.font = `italic ${chosen.flavor}px "EB Garamond", Georgia, serif`;
    ctx.textAlign = 'center';
    const centerFlavorX = flavorX + flavorMaxW / 2;
    let fy = divY + chosen.gap;
    for (const fl of chosenFlavorLines) {
      if (fy + chosen.flavor > opts.maxBottomY + 6) break;
      ctx.fillText(fl, centerFlavorX, fy);
      fy += fLH;
    }
  }

  ctx.restore();
}

function drawEssencePip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  cost: number,
  isDarkBg: boolean,
  isHearth = false,
): void {
  ctx.save();
  const g = ctx.createRadialGradient(cx - radius * 0.28, cy - radius * 0.3, radius * 0.15, cx, cy, radius);
  g.addColorStop(0, '#F5D38E');
  g.addColorStop(0.55, '#BD8B3D');
  g.addColorStop(1, '#64421A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isDarkBg ? '#F5DEAE' : '#2E1E12';
  ctx.stroke();

  if (isHearth) {
    drawHearthFlameVector(ctx, cx, cy + 1, radius * 0.56);
  } else {
    ctx.fillStyle = '#1E140E';
    ctx.font = `700 ${Math.round(radius * 1.15)}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(cost), cx, cy + 3);
  }
  ctx.restore();
}

function drawRarityGem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rarity: Rarity,
): void {
  const pal = RARITY_PALETTE[rarity];
  ctx.save();
  // Brass bezel
  ctx.fillStyle = '#332419';
  ctx.beginPath();
  ctx.moveTo(cx, cy - size - 6);
  ctx.lineTo(cx + size + 7, cy);
  ctx.lineTo(cx, cy + size + 6);
  ctx.lineTo(cx - size - 7, cy);
  ctx.closePath();
  ctx.fill();

  const gemGrad = ctx.createLinearGradient(cx - size, cy - size, cx + size, cy + size);
  gemGrad.addColorStop(0, pal.gemGlow);
  gemGrad.addColorStop(0.5, pal.gem);
  gemGrad.addColorStop(1, pal.borderOuter);
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size, cy);
  ctx.lineTo(cx, cy + size);
  ctx.lineTo(cx - size, cy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = pal.borderLight;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function renderStandardCard(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  isFoil: boolean,
  onAssetLoad: () => void,
): void {
  const W = CARD_CANVAS_WIDTH;
  const H = CARD_CANVAS_HEIGHT;
  const pal = RARITY_PALETTE[card.rarity];

  const artKey = getCardArtKey(card, 'standard');
  const artImg = artKey ? requestManifestImage(artKey, onAssetLoad) : null;
  const frameImg = requestManifestImage(getStandardFrameKey(card.rarity), onAssetLoad);

  const artX = 78;
  const artY = 188;
  const artW = W - 156;
  const artH = 650;

  if (frameImg) {
    // Art window cutout measured on cropped frame: x=120..901, y=218..772
    const pArtX = 108;
    const pArtY = 206;
    const pArtW = 808;
    const pArtH = 578;
    const isHearth = getCardCategory(card) === 'Hearth';
    const hasBottomBadges =
      card.power !== undefined ||
      card.resolve !== undefined ||
      card.durability !== undefined ||
      card.stability !== undefined;

    ctx.fillStyle = '#4A2D18';
    ctx.fillRect(0, 0, W, H);
    if (artImg) {
      drawImageCover(ctx, artImg, pArtX, pArtY, pArtW, pArtH, 0.32);
    } else {
      drawAlchemicalArt(ctx, card, pArtX, pArtY, pArtW, pArtH, 'standard');
    }
    ctx.drawImage(frameImg, 0, 0, W, H);

    // Prosperity pips plaque on lower-left edge of art window
    drawProsperityPips(ctx, 126, 744, card.prosperity ?? 0);

    // Domain crest seal left of title bar
    drawDomainCrest(ctx, 132, 127, 23, card.domain);

    // Title inside parchment bar (shifted right of crest)
    ctx.fillStyle = '#241A13';
    const titleSize = card.name.length > 34 ? 25 : card.name.length > 26 ? 29 : 36;
    ctx.font = `700 ${titleSize}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.name, 166, 127, 620);

    // Ember cost numeral (or Hearth flame) centered inside circular medallion (870, 129)
    ctx.save();
    if (isHearth) {
      drawHearthFlameVector(ctx, 870, 130, 22);
    } else {
      ctx.font = '700 44px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (card.rarity === 'common') {
        ctx.fillStyle = '#F5EAD4';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
      } else {
        ctx.fillStyle = '#1D130B';
        ctx.shadowColor = 'rgba(255,244,210,0.45)';
        ctx.shadowBlur = 2;
      }
      ctx.fillText(String(getEmberCost(card)), 870, 131);
    }
    ctx.restore();

    // Type line inside parchment bar (x=113..837, y=824..895); painted hex gem sits at (870, 858)
    ctx.fillStyle = '#2B211B';
    ctx.font = '600 30px "EB Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.typeLine, 126, 860, 680);

    // Rules & flavor inside lower parchment box (x=115..916, y=958..1335)
    const rulesText = card.rulesText?.trim();
    if (rulesText) {
      drawRulesAndFlavorBlock(ctx, card, {
        x: 138,
        y: 978,
        maxWidth: 748,
        maxBottomY: hasBottomBadges ? 1276 : 1318,
        rulesColor: '#1E1610',
        flavorColor: '#4A3726',
        dividerColor: 'rgba(130,96,52,0.48)',
        hasBottomBadges,
      });
    } else {
      drawStoryFlavorBlock(ctx, card.flavorText, {
        centerX: 512,
        boxTop: 980,
        boxHeight: hasBottomBadges ? 290 : 330,
        maxWidth: 720,
        color: '#2B1F15',
        sizes: [46, 42, 38, 34, 30],
      });
    }

    // Bottom corner Power / Resolve / Durability / Stability badges
    drawCardStatBadges(ctx, card, [120, 1326], [904, 1326], 42);

    // Footer along bottom wood rail (y=1386), inset clear of stat medallions
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.88)';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#F3E2BE';
    ctx.font = '600 19px "Cinzel", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`INK & EMBER · ${card.setNumber}`, 192, 1386);
    ctx.textAlign = 'right';
    ctx.fillText(isFoil ? 'GILDED FOIL' : card.domain.toUpperCase(), 832, 1386);
    ctx.restore();
    return;
  }

  // Phase 1 procedural fallback frame
  const isHearth = getCardCategory(card) === 'Hearth';
  const hasBottomBadges =
    card.power !== undefined ||
    card.resolve !== undefined ||
    card.durability !== undefined ||
    card.stability !== undefined;

  const outerGrad = ctx.createLinearGradient(0, 0, W, H);
  outerGrad.addColorStop(0, pal.borderOuter);
  outerGrad.addColorStop(0.32, pal.borderMid);
  outerGrad.addColorStop(0.52, pal.borderLight);
  outerGrad.addColorStop(0.75, pal.borderMid);
  outerGrad.addColorStop(1, pal.borderOuter);
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#1E1510';
  roundRectPath(ctx, 36, 36, W - 72, H - 72, 28);
  ctx.fill();

  const plateGrad = ctx.createLinearGradient(0, 52, 0, H - 52);
  plateGrad.addColorStop(0, '#E9DEC8');
  plateGrad.addColorStop(0.5, '#EFE5D2');
  plateGrad.addColorStop(1, '#DCCBB0');
  ctx.fillStyle = plateGrad;
  roundRectPath(ctx, 48, 48, W - 96, H - 96, 22);
  ctx.fill();
  paintPaperGrain(ctx, 48, 48, W - 96, H - 96, 0.045, seedFromString(card.id));

  ctx.strokeStyle = pal.borderMid;
  ctx.lineWidth = 5;
  roundRectPath(ctx, 60, 60, W - 120, H - 120, 18);
  ctx.stroke();

  ctx.fillStyle = 'rgba(42,30,23,0.12)';
  roundRectPath(ctx, 76, 78, W - 152, 92, 12);
  ctx.fill();
  ctx.strokeStyle = pal.borderOuter;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#17110D';
  roundRectPath(ctx, artX - 6, artY - 6, artW + 12, artH + 12, 14);
  ctx.fill();
  if (artImg) {
    drawImageCover(ctx, artImg, artX, artY, artW, artH, 0.36);
  } else {
    drawAlchemicalArt(ctx, card, artX, artY, artW, artH, 'standard');
  }
  ctx.strokeStyle = pal.borderMid;
  ctx.lineWidth = 5;
  ctx.strokeRect(artX, artY, artW, artH);

  drawProsperityPips(ctx, 96, 804, card.prosperity ?? 0);

  const corners = [
    [artX, artY],
    [artX + artW, artY],
    [artX, artY + artH],
    [artX + artW, artY + artH],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = pal.borderLight;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.borderOuter;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  ctx.fillStyle = 'rgba(42,30,23,0.1)';
  roundRectPath(ctx, 76, 860, W - 152, 74, 10);
  ctx.fill();
  ctx.strokeStyle = pal.borderOuter;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = 'rgba(250,245,235,0.72)';
  roundRectPath(ctx, 78, 954, W - 156, 360, 12);
  ctx.fill();
  ctx.strokeStyle = pal.borderMid;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawDomainCrest(ctx, 114, 124, 25, card.domain);

  ctx.fillStyle = '#1A1410';
  const titleSize = card.name.length > 34 ? 27 : card.name.length > 26 ? 31 : 38;
  ctx.font = `700 ${titleSize}px "Cinzel", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, 152, 125, W - 335);

  drawEssencePip(ctx, W - 124, 124, 38, getEmberCost(card), false, isHearth);

  ctx.fillStyle = '#241B14';
  ctx.font = '600 33px "EB Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.typeLine, 102, 898, W - 265);
  drawRarityGem(ctx, W - 122, 897, 22, card.rarity);

  const rulesText = card.rulesText?.trim();
  if (rulesText) {
    drawRulesAndFlavorBlock(ctx, card, {
      x: 112,
      y: 974,
      maxWidth: W - 224,
      maxBottomY: hasBottomBadges ? 1268 : 1296,
      rulesColor: '#1A1614',
      flavorColor: '#4A3A2B',
      dividerColor: 'rgba(130,96,52,0.45)',
      hasBottomBadges,
    });
  } else {
    drawStoryFlavorBlock(ctx, card.flavorText, {
      centerX: W / 2,
      boxTop: 978,
      boxHeight: hasBottomBadges ? 280 : 312,
      maxWidth: W - 240,
      color: '#2B1F15',
      sizes: [46, 42, 38, 34, 30],
    });
  }

  drawCardStatBadges(ctx, card, [112, 1314], [912, 1314], 42);

  ctx.fillStyle = '#534131';
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`INK & EMBER · ${card.setNumber}`, 190, H - 76);
  ctx.textAlign = 'right';
  ctx.fillText(isFoil ? 'GILDED FOIL' : card.domain.toUpperCase(), W - 190, H - 76);
}

function renderBorderlessCard(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  isFoil: boolean,
  onAssetLoad: () => void,
  isHeroPortrait = false,
): void {
  const W = CARD_CANVAS_WIDTH;
  const H = CARD_CANVAS_HEIGHT;
  const pal = RARITY_PALETTE[card.rarity];

  const artKey = getCardArtKey(card, isHeroPortrait ? 'hero' : 'borderless');
  const artImg = artKey ? requestManifestImage(artKey, onAssetLoad) : null;

  // Edge-to-edge full-bleed art
  if (artImg) {
    drawImageCover(ctx, artImg, 0, 0, W, H, 0.42);
  } else {
    drawAlchemicalArt(ctx, card, 0, 0, W, H, isHeroPortrait ? 'hero' : 'borderless');
  }

  // Top feathered dark scrim for legible ivory title
  const topScrim = ctx.createLinearGradient(0, 0, 0, 210);
  topScrim.addColorStop(0, 'rgba(14,10,8,0.88)');
  topScrim.addColorStop(0.6, 'rgba(14,10,8,0.46)');
  topScrim.addColorStop(1, 'rgba(14,10,8,0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, W, 210);

  // Bottom feathered dark-parchment scrim for rules & flavor
  const botScrim = ctx.createLinearGradient(0, 820, 0, H);
  botScrim.addColorStop(0, 'rgba(16,11,8,0)');
  botScrim.addColorStop(0.28, 'rgba(16,11,8,0.78)');
  botScrim.addColorStop(0.6, 'rgba(16,11,8,0.9)');
  botScrim.addColorStop(1, 'rgba(12,8,6,0.96)');
  ctx.fillStyle = botScrim;
  ctx.fillRect(0, 820, W, H - 820);

  // Subtle gilded hairline border + corner accents (elevated warm gold double hairline on Hero Portraits)
  if (isHeroPortrait) {
    ctx.strokeStyle = '#F8D684';
    ctx.lineWidth = 4.5;
    roundRectPath(ctx, 26, 26, W - 52, H - 52, 26);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 177, 106, 0.65)';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 40, 40, W - 80, H - 80, 18);
    ctx.stroke();

    const diamondPts: Array<[number, number]> = [
      [40, 40],
      [W - 40, 40],
      [40, H - 40],
      [W - 40, H - 40],
    ];
    ctx.save();
    ctx.fillStyle = '#F8D684';
    ctx.strokeStyle = '#2B190A';
    ctx.lineWidth = 1.5;
    for (const [dx, dy] of diamondPts) {
      ctx.beginPath();
      ctx.moveTo(dx, dy - 7);
      ctx.lineTo(dx + 7, dy);
      ctx.lineTo(dx, dy + 7);
      ctx.lineTo(dx - 7, dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = pal.borderLight;
    ctx.lineWidth = 4;
    roundRectPath(ctx, 26, 26, W - 52, H - 52, 26);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(243,210,138,0.45)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, 40, 40, W - 80, H - 80, 18);
    ctx.stroke();
  }

  // Header
  const isHearth = getCardCategory(card) === 'Hearth';
  const hasBottomBadges =
    card.power !== undefined ||
    card.resolve !== undefined ||
    card.durability !== undefined ||
    card.stability !== undefined;

  drawDomainCrest(ctx, 88, 108, 27, card.domain);

  ctx.fillStyle = '#F7ECDA';
  const titleSize = card.name.length > 34 ? 27 : card.name.length > 26 ? 32 : 40;
  ctx.font = `700 ${titleSize}px "Cinzel", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 14;
  ctx.fillText(card.name, 128, 108, W - 294);
  ctx.shadowBlur = 0;

  drawEssencePip(ctx, W - 102, 108, 40, getEmberCost(card), true, isHearth);

  // Prosperity pips plaque above type line
  drawProsperityPips(ctx, 76, 910, card.prosperity ?? 0);

  // Type line & rarity gem
  ctx.fillStyle = '#E8D5B2';
  ctx.font = '600 32px "EB Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.typeLine, 78, 962, W - 220);
  drawRarityGem(ctx, W - 104, 962, 23, card.rarity);

  ctx.strokeStyle = 'rgba(243,210,138,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 996);
  ctx.lineTo(W - 76, 996);
  ctx.stroke();

  // Rules & flavor on dark scrim
  const rulesText = card.rulesText?.trim();
  if (rulesText) {
    drawRulesAndFlavorBlock(ctx, card, {
      x: 82,
      y: 1018,
      maxWidth: W - 164,
      maxBottomY: hasBottomBadges ? 1280 : 1326,
      rulesColor: '#F5EAD5',
      flavorColor: 'rgba(232,213,178,0.84)',
      dividerColor: 'rgba(243,210,138,0.42)',
      hasBottomBadges,
      shadowColor: 'rgba(0,0,0,0.72)',
      shadowBlur: 6,
    });
  } else {
    drawStoryFlavorBlock(ctx, card.flavorText, {
      centerX: W / 2,
      boxTop: 1020,
      boxHeight: hasBottomBadges ? 260 : 312,
      maxWidth: W - 180,
      color: '#F5EAD5',
      sizes: [46, 42, 38, 34, 30],
      shadowColor: 'rgba(0,0,0,0.75)',
      shadowBlur: 8,
    });
  }

  drawCardStatBadges(ctx, card, [108, 1334], [916, 1334], 42);

  // Footer inset clear of bottom corner stat medallions
  ctx.fillStyle = '#D2B177';
  ctx.font = '600 19px "Cinzel", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`INK & EMBER · ${card.setNumber}`, 188, H - 58);
  ctx.textAlign = 'right';
  ctx.fillText(
    isHeroPortrait
      ? isFoil
        ? 'HERO PORTRAIT · GILDED'
        : 'HERO PORTRAIT'
      : isFoil
        ? 'BORDERLESS · GILDED'
        : 'BORDERLESS ALT-ART',
    W - 188,
    H - 58,
  );
}

function renderShowcaseCard(
  ctx: CanvasRenderingContext2D,
  card: CardDefinition,
  isFoil: boolean,
  onAssetLoad: () => void,
): void {
  const W = CARD_CANVAS_WIDTH;
  const H = CARD_CANVAS_HEIGHT;
  const pal = RARITY_PALETTE[card.rarity];
  const isHearth = getCardCategory(card) === 'Hearth';
  const hasBottomBadges =
    card.power !== undefined ||
    card.resolve !== undefined ||
    card.durability !== undefined ||
    card.stability !== undefined;

  const artKey = getCardArtKey(card, 'showcase');
  const artImg = artKey ? requestManifestImage(artKey, onAssetLoad) : null;
  const showcaseFrameImg = requestManifestImage('card_frame_showcase', onAssetLoad);

  const archX = 112;
  const archY = 194;
  const archW = W - 224;
  const archH = 640;

  if (showcaseFrameImg) {
    // Art window cutout measured on cropped frame: x=138..884, y=239..801
    const pArchX = 126;
    const pArchY = 227;
    const pArchW = 772;
    const pArchH = 586;

    ctx.fillStyle = '#DFCEAC';
    ctx.fillRect(0, 0, W, H);
    if (artImg) {
      drawImageCover(ctx, artImg, pArchX, pArchY, pArchW, pArchH, 0.34);
    } else {
      drawAlchemicalArt(ctx, card, pArchX, pArchY, pArchW, pArchH, 'showcase');
    }

    ctx.drawImage(showcaseFrameImg, 0, 0, W, H);

    // Prosperity pips plaque at lower-left of art window (clear of painted scroll leaves)
    drawProsperityPips(ctx, 144, 764, card.prosperity ?? 0);

    // Domain crest seal left of title ribbon
    drawDomainCrest(ctx, 162, 147, 21, card.domain);

    // Title on bright cream parchment ribbon (shifted right of crest)
    ctx.fillStyle = '#2B211B';
    const pTitleSize = card.name.length > 34 ? 23 : card.name.length > 26 ? 27 : 33;
    ctx.font = `700 ${pTitleSize}px "Cinzel", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.name, 194, 147, 572);

    // Ember numeral (or Hearth flame) inside bright cream medallion (870, 136)
    ctx.save();
    if (isHearth) {
      drawHearthFlameVector(ctx, 870, 137, 21);
    } else {
      ctx.fillStyle = '#241912';
      ctx.font = '700 44px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(getEmberCost(card)), 870, 138);
    }
    ctx.restore();

    // Type line centered on cream scroll ribbon between sprigs (x=176..847, y=859..927)
    ctx.fillStyle = '#2B211B';
    ctx.font = '600 29px "EB Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.typeLine, 512, 894, 610);

    // Rules & flavor inset cleanly inside botanical corner filigree
    const rulesText = card.rulesText?.trim();
    if (rulesText) {
      drawRulesAndFlavorBlock(ctx, card, {
        x: 204,
        y: 996,
        maxWidth: 616,
        maxBottomY: hasBottomBadges ? 1266 : 1290,
        rulesColor: '#231A13',
        flavorColor: '#513C2A',
        dividerColor: 'rgba(72, 48, 26, 0.42)',
        hasBottomBadges: false, // bottom badges sit outside the inner filigree text box
      });
    } else {
      drawStoryFlavorBlock(ctx, card.flavorText, {
        centerX: W / 2,
        boxTop: 1004,
        boxHeight: 274,
        maxWidth: 584,
        color: '#2B1E14',
        sizes: [40, 37, 34, 31, 28],
      });
    }

    drawCardStatBadges(ctx, card, [148, 1314], [876, 1314], 40);

    // Footer centered inside the clean bottom parchment margin (y=1402..1418)
    ctx.fillStyle = '#3E2D1E';
    ctx.font = '700 17px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isFoil
        ? `GRIMOIRE SHOWCASE · GILDED · ${card.setNumber}`
        : `GRIMOIRE SHOWCASE · ${card.setNumber}`,
      W / 2,
      1410,
    );
    return;
  }

  // Phase 1 procedural illuminated manuscript border
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#D9C4A0');
  bg.addColorStop(0.5, '#ECDEC1');
  bg.addColorStop(1, '#CBB087');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  paintPaperGrain(ctx, 0, 0, W, H, 0.06, seedFromString(card.id) + 5);

  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 10;
  roundRectPath(ctx, 28, 28, W - 56, H - 56, 22);
  ctx.stroke();
  ctx.strokeStyle = pal.borderMid;
  ctx.lineWidth = 5;
  roundRectPath(ctx, 48, 48, W - 96, H - 96, 16);
  ctx.stroke();
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, 64, 64, W - 128, H - 128, 12);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(36,24,18,0.68)';
  ctx.lineWidth = 3;
  [56, W - 56].forEach((mx) => {
    for (let i = 0; i < 8; i++) {
      const cy = 220 + i * 130;
      const dir = mx < W / 2 ? 1 : -1;
      ctx.beginPath();
      ctx.arc(mx + dir * 24, cy, 16, 0, Math.PI * 1.4);
      ctx.stroke();
    }
  });

  const cornerPts = [
    [72, 72],
    [W - 72, 72],
    [72, H - 72],
    [W - 72, H - 72],
  ];
  cornerPts.forEach(([cx, cy]) => {
    ctx.fillStyle = pal.borderMid;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#F5DFAA';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(archX, archY + archH);
  ctx.lineTo(archX, archY + 185);
  ctx.quadraticCurveTo(archX, archY, archX + archW / 2, archY);
  ctx.quadraticCurveTo(archX + archW, archY, archX + archW, archY + 185);
  ctx.lineTo(archX + archW, archY + archH);
  ctx.closePath();
  ctx.clip();
  if (artImg) {
    drawImageCover(ctx, artImg, archX, archY, archW, archH, 0.36);
    ctx.fillStyle = 'rgba(196, 162, 112, 0.14)';
    ctx.fillRect(archX, archY, archW, archH);
  } else {
    drawAlchemicalArt(ctx, card, archX, archY, archW, archH, 'showcase');
  }
  ctx.restore();

  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(archX, archY + archH);
  ctx.lineTo(archX, archY + 185);
  ctx.quadraticCurveTo(archX, archY, archX + archW / 2, archY);
  ctx.quadraticCurveTo(archX + archW, archY, archX + archW, archY + 185);
  ctx.lineTo(archX + archW, archY + archH);
  ctx.closePath();
  ctx.stroke();

  drawProsperityPips(ctx, 128, 800, card.prosperity ?? 0);

  drawDomainCrest(ctx, 134, 128, 25, card.domain);

  ctx.fillStyle = '#1E140E';
  const titleSize = card.name.length > 24 ? 30 : 38;
  ctx.font = `700 ${titleSize}px "Cinzel", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, W / 2, 130, W - 350);
  drawEssencePip(ctx, W - 134, 128, 36, getEmberCost(card), false, isHearth);

  ctx.fillStyle = '#2D1E14';
  ctx.font = '600 31px "EB Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`— ${card.typeLine} —`, W / 2 - 18, 886, W - 290);
  drawRarityGem(ctx, W - 134, 886, 22, card.rarity);

  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(126, 926);
  ctx.lineTo(W - 126, 926);
  ctx.moveTo(126, 1300);
  ctx.lineTo(W - 126, 1300);
  ctx.stroke();

  const rulesText = card.rulesText?.trim();
  if (rulesText) {
    drawRulesAndFlavorBlock(ctx, card, {
      x: 132,
      y: 952,
      maxWidth: W - 264,
      maxBottomY: hasBottomBadges ? 1258 : 1286,
      rulesColor: '#1D1510',
      flavorColor: '#4B3624',
      dividerColor: 'rgba(72, 48, 26, 0.42)',
      hasBottomBadges,
    });
  } else {
    drawStoryFlavorBlock(ctx, card.flavorText, {
      centerX: W / 2,
      boxTop: 952,
      boxHeight: 322,
      maxWidth: W - 260,
      color: '#2B1E14',
      sizes: [46, 42, 38, 34, 30],
    });
  }

  drawCardStatBadges(ctx, card, [136, 1304], [888, 1304], 40);

  ctx.fillStyle = '#2C1D12';
  ctx.font = '700 20px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    isFoil ? `GRIMOIRE SHOWCASE · GILDED · ${card.setNumber}` : `GRIMOIRE SHOWCASE · ${card.setNumber}`,
    W / 2,
    H - 92,
  );
}

export function getCardFrontTexture(instance: PackCardInstance): THREE.CanvasTexture {
  const key = `${instance.card.id}:${instance.frameTreatment}:${instance.isGildedFoil ? 'foil' : 'matte'}`;
  const cached = cardFrontCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    ctx.clearRect(0, 0, CARD_CANVAS_WIDTH, CARD_CANVAS_HEIGHT);
    if (instance.frameTreatment === 'hero') {
      renderBorderlessCard(ctx, instance.card, instance.isGildedFoil, redraw, true);
    } else if (instance.frameTreatment === 'borderless') {
      renderBorderlessCard(ctx, instance.card, instance.isGildedFoil, redraw, false);
    } else if (instance.frameTreatment === 'showcase') {
      renderShowcaseCard(ctx, instance.card, instance.isGildedFoil, redraw);
    } else {
      renderStandardCard(ctx, instance.card, instance.isGildedFoil, redraw);
    }
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cardFrontCache.set(key, tex);
  return tex;
}

/**
 * Renders any card face directly onto a 2D HTMLCanvasElement at arbitrary resolution
 * using the exact same Phase 2 painted / Phase 1 greybox compositors as the 3D scene.
 */
export function renderCardFaceToCanvas(
  canvas: HTMLCanvasElement,
  card: CardDefinition,
  frameTreatment: CardFrameTreatment,
  isGildedFoil: boolean,
  onAssetLoad: () => void,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.scale(w / CARD_CANVAS_WIDTH, h / CARD_CANVAS_HEIGHT);
  if (frameTreatment === 'hero') {
    renderBorderlessCard(ctx, card, isGildedFoil, onAssetLoad, true);
  } else if (frameTreatment === 'borderless') {
    renderBorderlessCard(ctx, card, isGildedFoil, onAssetLoad, false);
  } else if (frameTreatment === 'showcase') {
    renderShowcaseCard(ctx, card, isGildedFoil, onAssetLoad);
  } else {
    renderStandardCard(ctx, card, isGildedFoil, onAssetLoad);
  }
  ctx.restore();
}

/**
 * Renders the card back directly onto a 2D HTMLCanvasElement, honoring the
 * live artMode toggle (Phase 2 painted leather card_back vs procedural fallback).
 */
export function renderCardBackToCanvas(
  canvas: HTMLCanvasElement,
  onAssetLoad: () => void,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const img = requestManifestImage('card_back', onAssetLoad);
  if (img) {
    drawImageCover(ctx, img, 0, 0, w, h);
    return;
  }

  const fallback = getCardBackTexture().image as HTMLCanvasElement;
  ctx.drawImage(fallback, 0, 0, w, h);
}

/**
 * Generates high-contrast grayscale foil mask isolating filigree, corner clasps,
 * rarity gem bezels, and subtle emblem accents while keeping rules text pure black (#000000).
 */
export function getFoilMaskTexture(treatment: CardFrameTreatment): THREE.CanvasTexture {
  const cached = foilMaskCache.get(treatment);
  if (cached) return cached;

  const W = CARD_CANVAS_WIDTH;
  const H = CARD_CANVAS_HEIGHT;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeDataTexture(canvas);

  const redraw = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const maskKey: TextureAssetKey | null =
      treatment === 'showcase'
        ? 'foil_mask_showcase'
        : treatment === 'standard'
          ? 'foil_mask_standard'
          : null;
    const maskImg = maskKey ? requestManifestImage(maskKey, redraw) : null;

    if (maskImg) {
      drawImageCover(ctx, maskImg, 0, 0, W, H);
      // Strictly re-enforce pure black over rules text region so text never muddies
      if (treatment === 'showcase') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(144, 968, 736, 342);
      } else {
        ctx.fillStyle = '#000000';
        ctx.fillRect(112, 954, 800, 386);
      }
    } else if (treatment === 'borderless' || treatment === 'hero') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 14;
      roundRectPath(ctx, 26, 26, W - 52, H - 52, 26);
      ctx.stroke();

      ctx.strokeStyle = '#A8A8A8';
      ctx.lineWidth = 5;
      roundRectPath(ctx, 40, 40, W - 80, H - 80, 18);
      ctx.stroke();

      const artMask = ctx.createRadialGradient(W * 0.5, H * 0.4, 80, W * 0.5, H * 0.4, 420);
      artMask.addColorStop(0, 'rgba(205,205,205,0.65)');
      artMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = artMask;
      ctx.fillRect(60, 180, W - 120, 620);

      // Mask only the outer brass bezel of the essence pip so the numeral stays sharp dark ink
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(W - 102, 108, 40, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(W - 104, 962, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.fillRect(64, 1004, W - 128, 340);
    } else if (treatment === 'showcase') {
      ctx.strokeStyle = '#DADADA';
      ctx.lineWidth = 14;
      roundRectPath(ctx, 48, 48, W - 96, H - 96, 16);
      ctx.stroke();

      [
        [72, 72],
        [W - 72, 72],
        [72, H - 72],
        [W - 72, H - 72],
      ].forEach(([cx, cy]) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, 32, 0, Math.PI * 2);
        ctx.fill();
      });

      const archMask = ctx.createRadialGradient(W * 0.5, 510, 40, W * 0.5, 510, 320);
      archMask.addColorStop(0, 'rgba(180,180,180,0.6)');
      archMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = archMask;
      ctx.fillRect(120, 210, W - 240, 600);

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(W - 134, 128, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W - 134, 886, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.fillRect(110, 932, W - 220, 360);
    } else {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 44;
      ctx.strokeRect(18, 18, W - 36, H - 36);

      ctx.strokeStyle = '#CCCCCC';
      ctx.lineWidth = 10;
      ctx.strokeRect(78, 188, W - 156, 650);

      const artMask = ctx.createRadialGradient(W * 0.5, 510, 30, W * 0.5, 510, 310);
      artMask.addColorStop(0, 'rgba(165,165,165,0.55)');
      artMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = artMask;
      ctx.fillRect(88, 198, W - 176, 630);

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(W - 124, 124, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W - 122, 897, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.fillRect(72, 948, W - 144, 372);
    }
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  foilMaskCache.set(treatment, tex);
  return tex;
}

export function getCardBackTexture(): THREE.CanvasTexture {
  if (cachedCardBack) return cachedCardBack;
  const W = CARD_CANVAS_WIDTH;
  const H = CARD_CANVAS_HEIGHT;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    const img = requestManifestImage('card_back', redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, W, H);
      tex.needsUpdate = true;
      return;
    }

    const bg = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 760);
    bg.addColorStop(0, '#362319');
    bg.addColorStop(0.55, '#20150F');
    bg.addColorStop(1, '#120C09');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    paintPaperGrain(ctx, 0, 0, W, H, 0.04, 77);

    ctx.strokeStyle = '#C89B54';
    ctx.lineWidth = 10;
    roundRectPath(ctx, 42, 42, W - 84, H - 84, 34);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(227,188,118,0.65)';
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, 68, 68, W - 136, H - 136, 24);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(200,155,84,0.16)';
    ctx.lineWidth = 2;
    for (let i = -4; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(80, i * 160);
      ctx.lineTo(W - 80, i * 160 + 520);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(W - 80, i * 160);
      ctx.lineTo(80, i * 160 + 520);
      ctx.stroke();
    }

    const cx = W / 2;
    const cy = H / 2;
    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, 300);
    halo.addColorStop(0, 'rgba(224,109,43,0.42)');
    halo.addColorStop(0.55, 'rgba(200,155,84,0.18)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 300, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#D9B166';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 198, 0, Math.PI * 2);
    ctx.stroke();

    const flame = ctx.createRadialGradient(cx, cy + 16, 12, cx, cy, 150);
    flame.addColorStop(0, '#FFF1BE');
    flame.addColorStop(0.5, '#E47B31');
    flame.addColorStop(1, '#8E2B14');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 135);
    ctx.bezierCurveTo(cx + 95, cy - 35, cx + 82, cy + 105, cx, cy + 128);
    ctx.bezierCurveTo(cx - 82, cy + 105, cx - 95, cy - 35, cx, cy - 135);
    ctx.fill();
    ctx.strokeStyle = '#F3D28A';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = '#EDE3CF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 165);
    ctx.lineTo(cx, cy + 150);
    ctx.stroke();

    [
      [122, 122],
      [W - 122, 122],
      [122, H - 122],
      [W - 122, H - 122],
    ].forEach(([sx, sy]) => {
      ctx.fillStyle = '#D9B166';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 22);
      ctx.lineTo(sx + 8, sy - 8);
      ctx.lineTo(sx + 22, sy);
      ctx.lineTo(sx + 8, sy + 8);
      ctx.lineTo(sx, sy + 22);
      ctx.lineTo(sx - 8, sy + 8);
      ctx.lineTo(sx - 22, sy);
      ctx.lineTo(sx - 8, sy - 8);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(230,190,120,0.88)';
    ctx.font = '700 40px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INK & EMBER', cx, 198);
    ctx.font = '600 24px "Cinzel", Georgia, serif';
    ctx.fillText('ALCHEMY ARCHIVE', cx, H - 196);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedCardBack = tex;
  return cachedCardBack;
}

export function getWalnutWoodTexture(): THREE.CanvasTexture {
  if (cachedWalnut) return cachedWalnut;
  const W = 512;
  const H = 512;
  const [canvas, ctx] = createCanvas(W, H);
  // Warm sunlit honey-oak matching table_playmat.webp outer edge (#8F633B)
  ctx.fillStyle = '#9B693D';
  ctx.fillRect(0, 0, W, H);
  const rng = makeRng(901);
  for (let y = 0; y < H; y += 2) {
    const wave = Math.sin(y * 0.045) * 0.5 + Math.sin(y * 0.13) * 0.25;
    const tone = Math.floor((wave + 1) * 14 + rng() * 6);
    ctx.fillStyle = `rgb(${132 + tone}, ${90 + Math.floor(tone * 0.78)}, ${52 + Math.floor(tone * 0.5)})`;
    ctx.fillRect(0, y, W, 2);
  }
  for (let i = 0; i < 65; i++) {
    ctx.strokeStyle = `rgba(68,40,18,${0.12 + rng() * 0.14})`;
    ctx.lineWidth = 1 + rng() * 3;
    const y0 = rng() * H;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(W * 0.33, y0 + (rng() - 0.5) * 18, W * 0.66, y0 + (rng() - 0.5) * 18, W, y0);
    ctx.stroke();
  }
  cachedWalnut = finalizeColorTexture(canvas, true);
  return cachedWalnut;
}

export function getPlaymatTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (cachedPlaymatColor && cachedPlaymatBump) {
    return { color: cachedPlaymatColor, bump: cachedPlaymatBump };
  }
  const W = 2048;
  const H = 1152;
  const [cc, cctx] = createCanvas(W, H);
  const [bc, bctx] = createCanvas(1024, 576);
  const colorTex = finalizeColorTexture(cc);

  const redrawColor = () => {
    const img = requestManifestImage('table_playmat', redrawColor);
    if (img) {
      drawImageCover(cctx, img, 0, 0, W, H);
      colorTex.needsUpdate = true;
      return;
    }

    const grad = cctx.createRadialGradient(W * 0.5, H * 0.48, 160, W * 0.5, H * 0.5, W * 0.62);
    grad.addColorStop(0, '#2B3831');
    grad.addColorStop(0.58, '#1E2723');
    grad.addColorStop(1, '#141917');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, W, H);

    for (let y = 0; y < H; y += 12) {
      cctx.fillStyle = y % 24 === 0 ? 'rgba(255,255,255,0.014)' : 'rgba(0,0,0,0.018)';
      cctx.fillRect(0, y, W, 4);
    }

    cctx.strokeStyle = 'rgba(200,155,84,0.38)';
    cctx.lineWidth = 6;
    cctx.setLineDash([24, 16]);
    roundRectPath(cctx, 44, 44, W - 88, H - 88, 48);
    cctx.stroke();
    cctx.setLineDash([]);

    const wx = 256;
    const wy = H - 216;
    cctx.strokeStyle = 'rgba(200,155,84,0.12)';
    cctx.lineWidth = 4;
    cctx.beginPath();
    cctx.arc(wx, wy, 112, 0, Math.PI * 2);
    cctx.stroke();
    cctx.beginPath();
    cctx.arc(wx, wy, 72, 0, Math.PI * 2);
    cctx.stroke();
    colorTex.needsUpdate = true;
  };

  registerLiveTexture(redrawColor);
  redrawColor();

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 1024, 576);
  for (let y = 0; y < 576; y += 6) {
    bctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    bctx.fillRect(0, y, 1024, 2);
  }
  for (let x = 0; x < 1024; x += 6) {
    bctx.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
    bctx.fillRect(x, 0, 2, 576);
  }

  cachedPlaymatColor = colorTex;
  cachedPlaymatBump = finalizeDataTexture(bc);
  return { color: cachedPlaymatColor, bump: cachedPlaymatBump };
}

export function getBoxLidTexture(): THREE.CanvasTexture {
  if (cachedBoxLid) return cachedBoxLid;
  const W = 1024;
  const H = 640;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    const img = requestManifestImage('box_lid', redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, W, H);
      // Crisp gold-leaf typography positioned cleanly on top and bottom honey-oak planks
      ctx.save();
      ctx.shadowColor = 'rgba(24, 13, 6, 0.9)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#FAF0D6';
      ctx.font = '700 48px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('INK & EMBER', W / 2, H - 72);

      const subBg = ctx.createRadialGradient(W / 2, 70, 24, W / 2, 70, 290);
      subBg.addColorStop(0, 'rgba(32, 18, 9, 0.62)');
      subBg.addColorStop(1, 'rgba(32, 18, 9, 0)');
      ctx.fillStyle = subBg;
      ctx.fillRect(W / 2 - 300, 44, 600, 52);

      ctx.fillStyle = '#F2D696';
      ctx.font = '600 18px "Cinzel", Georgia, serif';
      ctx.fillText('SET 01: FIRST POUR · 8 SEALED PACKS', W / 2, 70);
      ctx.restore();
      tex.needsUpdate = true;
      return;
    }

    const wood = ctx.createLinearGradient(0, 0, W, H);
    wood.addColorStop(0, '#3D271A');
    wood.addColorStop(0.5, '#2B1B12');
    wood.addColorStop(1, '#1E120C');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, W, H);
    paintPaperGrain(ctx, 0, 0, W, H, 0.035, 313);

    ctx.strokeStyle = '#C89B54';
    ctx.lineWidth = 10;
    roundRectPath(ctx, 32, 32, W - 64, H - 64, 24);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235,199,130,0.65)';
    ctx.lineWidth = 3;
    roundRectPath(ctx, 56, 56, W - 112, H - 112, 14);
    ctx.stroke();

    const cx = W / 2;
    const cy = H / 2 - 12;
    ctx.fillStyle = '#20140D';
    ctx.beginPath();
    ctx.arc(cx, cy, 132, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D9B166';
    ctx.lineWidth = 6;
    ctx.stroke();

    const ember = ctx.createRadialGradient(cx, cy, 10, cx, cy, 90);
    ember.addColorStop(0, '#FFEAB0');
    ember.addColorStop(0.5, '#E4762C');
    ember.addColorStop(1, '#7D2212');
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 82);
    ctx.bezierCurveTo(cx + 58, cy - 18, cx + 48, cy + 62, cx, cy + 78);
    ctx.bezierCurveTo(cx - 48, cy + 62, cx - 58, cy - 18, cx, cy - 82);
    ctx.fill();
    ctx.strokeStyle = '#F2D089';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#F0DEC0';
    ctx.font = '700 58px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INK & EMBER', cx, H - 118);

    ctx.fillStyle = '#C89B54';
    ctx.font = '600 22px "Cinzel", Georgia, serif';
    ctx.fillText('SET 01: FIRST POUR · 8 SEALED PACKS', cx, 98);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedBoxLid = tex;
  return cachedBoxLid;
}

export function getBoxSideTexture(): THREE.CanvasTexture {
  if (cachedBoxSide) return cachedBoxSide;
  const W = 512;
  const H = 192;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    const img = requestManifestImage('box_front', redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#8C5B32';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#CFA14E';
      ctx.lineWidth = 6;
      roundRectPath(ctx, 14, 14, W - 28, H - 28, 10);
      ctx.stroke();
    }
    ctx.save();
    ctx.shadowColor = 'rgba(20,10,4,0.9)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#F5DFAA';
    ctx.font = '700 28px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('INK & EMBER', W / 2, H * 0.76);
    ctx.restore();
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedBoxSide = tex;
  return cachedBoxSide;
}

export function getBoxWallSideTexture(): THREE.CanvasTexture {
  if (cachedBoxWallSide) return cachedBoxWallSide;
  const W = 512;
  const H = 192;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    const img = requestManifestImage('box_side', redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#8C5B32';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#CFA14E';
      ctx.lineWidth = 5;
      roundRectPath(ctx, 14, 14, W - 28, H - 28, 8);
      ctx.stroke();
    }
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedBoxWallSide = tex;
  return cachedBoxWallSide;
}

let cachedActivePackBody: THREE.CanvasTexture | null = null;

export function getActivePackBodyTexture(): THREE.CanvasTexture {
  if (cachedActivePackBody) return cachedActivePackBody;
  const W = 512;
  const H = 896;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    ctx.clearRect(0, 0, W, H);
    const img = requestManifestImage('pack_body', redraw);
    if (img) {
      // Draw full tightly-cropped pouch preserving alpha zig-zag top/bottom teeth
      ctx.drawImage(img, 0, 0, W, H);
      tex.needsUpdate = true;
      return;
    }

    // Fallback: reuse procedural full pack drawn shifted cleanly
    const full = getPackCoverTexture().image as HTMLCanvasElement;
    ctx.drawImage(full, 0, 0, full.width * 0.875, full.height, 0, 0, W, H);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedActivePackBody = tex;
  return cachedActivePackBody;
}

export function getPackCoverTexture(): THREE.CanvasTexture {
  if (cachedPackCover) return cachedPackCover;
  const W = 512;
  const H = 896;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    const img = requestManifestImage('pack_body', redraw);
    if (img) {
      // Slight 3% zoom over warm foil base so 3D box faces never show transparent zig-zag notches
      ctx.fillStyle = '#9F5F2F';
      ctx.fillRect(0, 0, W, H);
      const padX = Math.round(W * 0.015);
      const padY = Math.round(H * 0.025);
      ctx.drawImage(img, -padX, -padY, W + padX * 2, H + padY * 2);
      tex.needsUpdate = true;
      return;
    }

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#4E3928');
    bg.addColorStop(0.28, '#3B2A1E');
    bg.addColorStop(0.65, '#2A1D15');
    bg.addColorStop(1, '#3D2B1F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    paintPaperGrain(ctx, 0, 0, W, H, 0.055, 512);

    const drawCrimp = (cy: number, h: number) => {
      const cg = ctx.createLinearGradient(0, cy, 0, cy + h);
      cg.addColorStop(0, '#9E773A');
      cg.addColorStop(0.5, '#D4AC62');
      cg.addColorStop(1, '#6C4F24');
      ctx.fillStyle = cg;
      ctx.fillRect(0, cy, W, h);
      for (let x = 0; x < W; x += 14) {
        ctx.fillStyle = x % 28 === 0 ? 'rgba(255,235,190,0.22)' : 'rgba(20,12,6,0.28)';
        ctx.fillRect(x, cy, 7, h);
      }
    };
    drawCrimp(0, 62);
    drawCrimp(H - 62, 62);

    ctx.strokeStyle = 'rgba(235,196,120,0.75)';
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W - 64, 62);
    ctx.lineTo(W - 64, H - 62);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#D5AC60';
    ctx.lineWidth = 6;
    roundRectPath(ctx, 32, 86, W - 116, H - 172, 18);
    ctx.stroke();

    const cx = (W - 64) * 0.5;
    const cy = H * 0.48;
    const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, 165);
    aura.addColorStop(0, 'rgba(232,145,58,0.48)');
    aura.addColorStop(0.55, 'rgba(200,155,84,0.22)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#E3BB70';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 104, 0, Math.PI * 2);
    ctx.stroke();

    const ember = ctx.createRadialGradient(cx, cy + 8, 8, cx, cy, 78);
    ember.addColorStop(0, '#FFF1BD');
    ember.addColorStop(0.52, '#E57A30');
    ember.addColorStop(1, '#7B2112');
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 82);
    ctx.bezierCurveTo(cx + 58, cy - 18, cx + 48, cy + 62, cx, cy + 78);
    ctx.bezierCurveTo(cx - 48, cy + 62, cx - 58, cy - 18, cx, cy - 82);
    ctx.fill();
    ctx.strokeStyle = '#F3D28A';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#F2E3C6';
    ctx.font = '700 44px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('INK & EMBER', cx, 182);

    ctx.fillStyle = '#CFA257';
    ctx.font = '600 18px "Cinzel", Georgia, serif';
    ctx.fillText('BOOSTER FOLIO · 7+ CARDS', cx, H - 150);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedPackCover = tex;
  return cachedPackCover;
}

export function getPackStripTexture(): THREE.CanvasTexture {
  if (cachedPackStrip) return cachedPackStrip;
  const W = 128;
  const H = 896;
  const [canvas, ctx] = createCanvas(W, H);
  const tex = finalizeColorTexture(canvas);

  const redraw = () => {
    ctx.clearRect(0, 0, W, H);
    const img = requestManifestImage('pack_tear_strip', redraw);
    if (img) {
      // Preserve crisp perforated edges & top-right tear notch
      ctx.drawImage(img, 0, 0, W, H);
      tex.needsUpdate = true;
      return;
    }

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#A67E3F');
    grad.addColorStop(0.45, '#E4BE74');
    grad.addColorStop(1, '#8D6730');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(42,26,14,0.45)';
    ctx.lineWidth = 5;
    for (let y = 96; y < H - 80; y += 72) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(W / 2, y + 26);
      ctx.lineTo(W - 28, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#8F2D1B';
    ctx.fillRect(0, 0, W, 76);
    ctx.fillStyle = '#FCE6AE';
    ctx.font = '700 22px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▼', W / 2, 40);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedPackStrip = tex;
  return cachedPackStrip;
}

export function getCrinkleHeightTexture(): THREE.CanvasTexture {
  if (cachedCrinkleMap) return cachedCrinkleMap;
  const S = 512;
  const [canvas, ctx] = createCanvas(S, S);
  const tex = finalizeDataTexture(canvas, true);

  const redraw = () => {
    const img = requestManifestImage('pack_crinkle_normal', redraw);
    if (img) {
      drawImageCover(ctx, img, 0, 0, S, S);
      tex.needsUpdate = true;
      return;
    }

    const imgData = ctx.createImageData(S, S);
    const rng = makeRng(444);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const idx = (y * S + x) * 4;
        const nx = (x / S) * Math.PI * 2;
        const ny = (y / S) * Math.PI * 2;
        const v =
          0.5 +
          0.16 * Math.sin(nx * 3 + Math.cos(ny * 2)) +
          0.12 * Math.cos(ny * 5 - Math.sin(nx * 4)) +
          0.09 * Math.sin((nx + ny) * 9) +
          0.06 * Math.cos((nx * 2 - ny) * 11) +
          (rng() - 0.5) * 0.08;
        const byte = Math.max(0, Math.min(255, Math.floor(v * 255)));
        imgData.data[idx] = byte;
        imgData.data[idx + 1] = byte;
        imgData.data[idx + 2] = byte;
        imgData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    tex.needsUpdate = true;
  };

  registerLiveTexture(redraw);
  redraw();
  cachedCrinkleMap = tex;
  return cachedCrinkleMap;
}
