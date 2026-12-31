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

describe('ASSET_MANIFEST integrity and live toggles', () => {
  afterEach(() => {
    setArtMode('phase2');
    setAudioMode('foley');
  });

  it('has every enabled texture and audio file present under public/ with non-zero size', () => {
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

    expect(enabledTextures).toBeGreaterThanOrEqual(21);
    expect(enabledAudio).toBe(12);
  });

  it('returns null when toggled to greybox / synth mode and restores paths cleanly', () => {
    const texKey: TextureAssetKey = 'card_frame_rare';
    const audioKey: AudioAssetKey = 'pack_tear_loop';

    expect(getOptionalTexturePath(texKey)).toBe(
      resolveAssetUrl('/assets/cards/frames/frame_rare.png'),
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
      resolveAssetUrl('/assets/cards/frames/frame_rare.png'),
    );
    expect(getOptionalAudioPath(audioKey)).toBe(
      resolveAssetUrl('/assets/audio/pack_tear_loop.wav'),
    );
  });

  it('resolves asset URLs cleanly across root, relative, and subpath base URLs', () => {
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.png', '/')).toBe(
      '/assets/cards/frames/frame_rare.png',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.png', './')).toBe(
      './assets/cards/frames/frame_rare.png',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.png', '/ink-and-ember/')).toBe(
      '/ink-and-ember/assets/cards/frames/frame_rare.png',
    );
    expect(resolveAssetUrl('/assets/cards/frames/frame_rare.png', '/ink-and-ember')).toBe(
      '/ink-and-ember/assets/cards/frames/frame_rare.png',
    );
  });
});
