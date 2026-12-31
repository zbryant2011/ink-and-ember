import {
  ASSET_MANIFEST,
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

/**
 * Warms all enabled manifest textures at app boot so card fronts, frames,
 * and foil masks are already decoded before CARDS_REVEALING mounts.
 */
export function preloadManifestTextures(): void {
  if (typeof Image === 'undefined') return;
  const keys = Object.keys(ASSET_MANIFEST.textures) as TextureAssetKey[];
  for (const key of keys) {
    requestManifestImage(key, () => {});
  }
}
