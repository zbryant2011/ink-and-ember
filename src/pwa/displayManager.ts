import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface WebkitFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface WebkitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
}

interface LockableScreenOrientation extends ScreenOrientation {
  lock?: (orientation: 'landscape' | 'portrait' | 'any' | 'natural') => Promise<void>;
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) return true;
  if (typeof window.matchMedia === 'function') {
    if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
    if (window.matchMedia('(display-mode: standalone)').matches) return true;
  }
  return false;
}

export function isDocumentFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as WebkitDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as WebkitDocument;
  const el = document.documentElement as WebkitFullscreenElement;
  if (doc.fullscreenEnabled === false && doc.webkitFullscreenEnabled === false) {
    return false;
  }
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

export async function enterLandscapeFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined' || !isFullscreenSupported()) return false;
  const el = document.documentElement as WebkitFullscreenElement;
  let entered = isDocumentFullscreen();

  if (!entered) {
    try {
      if (el.requestFullscreen) {
        try {
          await el.requestFullscreen({ navigationUI: 'hide' });
        } catch {
          await el.requestFullscreen();
        }
        entered = true;
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        entered = true;
      }
    } catch {
      return false;
    }
  }

  // Best-effort landscape orientation lock (silently ignored on unsupported platforms like iOS Safari).
  try {
    const orientation = window.screen?.orientation as LockableScreenOrientation | undefined;
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Expected on desktop browsers or browsers that disallow orientation lock.
  }

  return entered;
}

export async function exitFullscreen(): Promise<void> {
  if (typeof document === 'undefined' || !isDocumentFullscreen()) return;
  const doc = document as WebkitDocument;
  try {
    if (doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitExitFullscreen) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore errors if already exited.
  }
}

export async function toggleLandscapeFullscreen(): Promise<boolean> {
  if (isDocumentFullscreen()) {
    await exitFullscreen();
    return false;
  }
  return enterLandscapeFullscreen();
}

export function usePwaInstallPrompt(): {
  canInstall: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
} {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => isStandaloneDisplayMode());

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (outcome === 'accepted') setInstalled(true);
      return outcome;
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  return {
    canInstall: Boolean(deferredPrompt) && !installed,
    promptInstall,
  };
}

export function useFullscreenState(): {
  isFullscreen: boolean;
  isStandalone: boolean;
  supported: boolean;
  toggle: () => Promise<boolean>;
} {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isDocumentFullscreen());
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isStandaloneDisplayMode());
  const supported = isFullscreenSupported();

  useEffect(() => {
    const sync = () => {
      setIsFullscreen(isDocumentFullscreen());
      setIsStandalone(isStandaloneDisplayMode());
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    const mqFullscreen = window.matchMedia?.('(display-mode: fullscreen)');
    const mqStandalone = window.matchMedia?.('(display-mode: standalone)');
    mqFullscreen?.addEventListener?.('change', sync);
    mqStandalone?.addEventListener?.('change', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      mqFullscreen?.removeEventListener?.('change', sync);
      mqStandalone?.removeEventListener?.('change', sync);
    };
  }, []);

  const toggle = useCallback(() => toggleLandscapeFullscreen(), []);

  return { isFullscreen, isStandalone, supported, toggle };
}
