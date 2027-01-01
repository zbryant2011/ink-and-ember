import type { PackCardInstance } from '../data/types';
import {
  ASSET_MANIFEST,
  OPENING_TEXTURE_KEYS,
  STAGE_TEXTURE_KEYS,
  getOptionalTexturePath,
  type TextureAssetKey,
} from './assetManifest';

const loadedImages = new Map<TextureAssetKey, HTMLImageElement>();
const pendingCallbacks = new Map<TextureAssetKey, Set<() => void>>();
const failedKeys = new Set<TextureAssetKey>();

/**
 * Returns the cached HTMLImageElement for a manifest texture if loaded AND
 * currently active (respects live artMode toggle to greybox).
 */
export function getLoadedImage(key: TextureAssetKey): HTMLImageElement | null {
  if (!getOptionalTexturePath(key)) return null;
  return loadedImages.get(key) ?? null;
}

/**
 * Browser-safe deduplicated image loader keyed by TextureAssetKey.
 * Immediately returns the image if already loaded; otherwise initiates a single
 * Image fetch and invokes onLoad when ready so offscreen canvases redraw in place.
 */
export function requestManifestImage(
  key: TextureAssetKey,
  onLoad: () => void,
): HTMLImageElement | null {
  const path = getOptionalTexturePath(key);
  if (!path || typeof Image === 'undefined') return null;

  const cached = loadedImages.get(key);
  if (cached) return cached;

  if (failedKeys.has(key)) return null;

  let listeners = pendingCallbacks.get(key);
  if (listeners) {
    listeners.add(onLoad);
    return null;
  }

  listeners = new Set<() => void>([onLoad]);
  pendingCallbacks.set(key, listeners);

  const img = new Image();
  if (/^https?:\/\//i.test(path)) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    loadedImages.set(key, img);
    const cbs = pendingCallbacks.get(key);
    pendingCallbacks.delete(key);
    cbs?.forEach((cb) => cb());
  };
  img.onerror = () => {
    failedKeys.add(key);
    pendingCallbacks.delete(key);
  };
  img.src = path;

  return null;
}

/**
 * Aspect-preserving cover-crop helper so painted images never stretch or squash
 * across rectangular or arched card windows.
 */
export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focalY = 0.5,
  focalX = 0.5,
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (iw <= 0 || ih <= 0) return;

  const srcAspect = iw / ih;
  const dstAspect = w / h;

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (srcAspect > dstAspect) {
    sw = ih * dstAspect;
    sx = (iw - sw) * focalX;
  } else if (srcAspect < dstAspect) {
    sh = iw / dstAspect;
    sy = (ih - sh) * focalY;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function preloadKeys(keys: TextureAssetKey[]): void {
  if (typeof Image === 'undefined') return;
  for (const key of keys) {
    requestManifestImage(key, () => {});
  }
}

/**
 * Preloads the 4 layered opening-screen textures immediately on boot.
 */
export function preloadOpeningTextures(): void {
  preloadKeys(OPENING_TEXTURE_KEYS);
}

/**
 * Preloads the 18 tabletop, box, pack, frame, mask, and VFX textures
 * so entering the tavern reveals a crisp, fully textured 3D table.
 */
export function preloadStageTextures(): void {
  preloadKeys(STAGE_TEXTURE_KEYS);
}

/**
 * Preloads only the artwork for cards inside the active pack right as the
 * player pulls a pack to center (well before cards begin flipping).
 */
export function preloadCardArtForPack(cards: PackCardInstance[]): void {
  if (typeof Image === 'undefined') return;
  for (const inst of cards) {
    const { card, frameTreatment } = inst;
    if (frameTreatment !== 'standard' && card.altArtId && card.altArtId in ASSET_MANIFEST.textures) {
      requestManifestImage(card.altArtId as TextureAssetKey, () => {});
    }
    if (card.artId in ASSET_MANIFEST.textures) {
      requestManifestImage(card.artId as TextureAssetKey, () => {});
    }
  }
}

/**
 * Backwards-compatible alias that warms core stage textures without eagerly
 * downloading all 39 card paintings at initial page load.
 */
export function preloadManifestTextures(): void {
  preloadStageTextures();
}
