import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ASSET_MANIFEST,
  getOptionalAudioPath,
  getOptionalTexturePath,
  resolveAssetUrl,
  setArtMode,
  setAudioMode,
  type AudioAssetKey,
  type TextureAssetKey,
} from '../src/assets/assetManifest';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('ASSET_MANIFEST integrity, PWA artifacts, and live toggles', () => {
  afterEach(() => {
    setArtMode('phase2');
    setAudioMode('foley');
  });

  it('has all 101 enabled textures and 12 audio files present under public/ with non-zero size', () => {
    const textureEntries = Object.entries(ASSET_MANIFEST.textures);
    const audioEntries = Object.entries(ASSET_MANIFEST.audioOverrides);

    let enabledTextures = 0;
    for (const [key, entry] of textureEntries) {
      if (!entry.enabled) continue;
      enabledTextures++;
      const diskPath = path.join(PUBLIC_DIR, entry.path.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing texture for ${key}: ${diskPath}`).toBe(true);
      expect(fs.statSync(diskPath).size, `Empty texture for ${key}`).toBeGreaterThan(0);
    }

    let enabledAudio = 0;
    for (const [key, entry] of audioEntries) {
      if (!entry.enabled) continue;
      enabledAudio++;
      const diskPath = path.join(PUBLIC_DIR, entry.path.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Missing audio for ${key}: ${diskPath}`).toBe(true);
      expect(fs.statSync(diskPath).size, `Empty audio for ${key}`).toBeGreaterThan(0);
    }

    expect(enabledTextures).toBe(101);
    expect(enabledAudio).toBe(12);
  });

  it('ships valid fullscreen landscape PWA manifest, service worker, and icons', () => {
    const manifestPath = path.join(PUBLIC_DIR, 'manifest.webmanifest');
    expect(fs.existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      display: string;
      orientation: string;
      start_url: string;
      scope: string;
      icons: Array<{ src: string; sizes: string; purpose?: string }>;
    };

    expect(manifest.display).toBe('fullscreen');
    expect(manifest.orientation).toBe('landscape');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);

    for (const icon of manifest.icons) {
      const iconPath = path.join(PUBLIC_DIR, icon.src.replace(/^\.\//, ''));
      expect(fs.existsSync(iconPath), `Missing icon: ${iconPath}`).toBe(true);
      expect(fs.statSync(iconPath).size).toBeGreaterThan(0);
    }

    const appleIconPath = path.join(PUBLIC_DIR, 'icons', 'apple-touch-icon-180.png');
    expect(fs.existsSync(appleIconPath)).toBe(true);
    expect(fs.statSync(appleIconPath).size).toBeGreaterThan(0);

    const swPath = path.join(PUBLIC_DIR, 'sw.js');
    expect(fs.existsSync(swPath)).toBe(true);
    expect(fs.statSync(swPath).size).toBeGreaterThan(0);
  });

  it('returns null when toggled to greybox / synth mode and restores paths cleanly', () => {
    const texKey: TextureAssetKey = 'card_frame_rare';
    const audioKey: AudioAssetKey = 'pack_tear_loop';

    expect(getOptionalTexturePath(texKey)).toBe(
      resolveAssetUrl('/assets/cards/frames/frame_rare.webp'),
    );
    expect(getOptionalAudioPath(audioKey)).toBe(
      resolveAssetUrl('/assets/audio/pack_tear_loop.wav'),
    );

    setArtMode('greybox');
    setAudioMode('synth');
    expect(getOptionalTexturePath(texKey)).toBeNull();
    expect(getOptionalAudioPath(audioKey)).toBeNull();

    setArtMode('phase2');
    setAudioMode('foley');
    expect(getOptionalTexturePath(texKey)).toBe(
      resolveAssetUrl('/assets/cards/frames/frame_rare.webp'),
    );
    expect(getOptionalAudioPath(audioKey)).toBe(
      resolveAssetUrl('/assets/audio/pack_tear_loop.wav'),
    );
  });

  it('resolves asset URLs cleanly across root, relative, and subpath base URLs', () => {
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.webp', '/')).toBe(
      '/assets/cards/frames/frame_rare.webp',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.webp', './')).toBe(
      './assets/cards/frames/frame_rare.webp',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.webp', '/ink-and-ember/')).toBe(
      '/ink-and-ember/assets/cards/frames/frame_rare.webp',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.webp', '/ink-and-ember')).toBe(
      '/ink-and-ember/assets/cards/frames/frame_rare.webp',
    );
  });
});
