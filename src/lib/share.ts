import { DEFAULT_SURPRISE } from '../data/defaultSurprise';
import { SurpriseConfig } from '../types/surprise';

const STORAGE_KEY = 'ishq_birthday_surprise_v2';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function loadSavedSurprise(): SurpriseConfig {
  if (typeof window === 'undefined') return DEFAULT_SURPRISE;
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#gift=')) {
      const encoded = hash.slice('#gift='.length);
      const parsed = JSON.parse(fromBase64Url(encoded)) as Partial<SurpriseConfig>;
      return mergeConfig(parsed);
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SURPRISE;
    return mergeConfig(JSON.parse(raw) as Partial<SurpriseConfig>);
  } catch {
    return DEFAULT_SURPRISE;
  }
}

export function isSharedLinkActive(): boolean {
  return typeof window !== 'undefined' && window.location.hash.startsWith('#gift=');
}

export function saveSurprise(config: SurpriseConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function buildShareUrl(config: SurpriseConfig): { url: string; skippedCustomPhotos: boolean } {
  let skippedCustomPhotos = false;
  const lightMemories = config.memories.map((mem, idx) => {
    if (mem.image && mem.image.startsWith('data:')) {
      skippedCustomPhotos = true;
      return {
        ...mem,
        image: DEFAULT_SURPRISE.memories[idx]?.image,
      };
    }
    return mem;
  });

  const payload: SurpriseConfig = {
    ...config,
    memories: lightMemories,
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return { url: `${base}#gift=${encoded}`, skippedCustomPhotos };
}

export function hasCustomUploadedPhotos(config: SurpriseConfig): boolean {
  return config.memories.some((m) => Boolean(m.image?.startsWith('data:')));
}

function mergeConfig(partial: Partial<SurpriseConfig>): SurpriseConfig {
  return {
    ...DEFAULT_SURPRISE,
    ...partial,
    birthdayAge:
      typeof partial.birthdayAge === 'string' && partial.birthdayAge.trim().length > 0
        ? partial.birthdayAge.trim()
        : DEFAULT_SURPRISE.birthdayAge,
    balloons:
      Array.isArray(partial.balloons) && partial.balloons.length > 0
        ? partial.balloons
        : DEFAULT_SURPRISE.balloons,
    memories:
      Array.isArray(partial.memories) && partial.memories.length > 0
        ? partial.memories
        : DEFAULT_SURPRISE.memories,
  };
}
