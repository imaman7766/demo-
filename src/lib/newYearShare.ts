import { createNewYearDefault } from '../data/defaultNewYear';
import { NewYearConfig } from '../types/newyear';

export const NEWYEAR_STORAGE_KEY = 'ishq_newyear_evergreen_v1';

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

function sanitizeYearTypos(text: string | undefined, fallbackText: string): string {
  if (typeof text !== 'string') return fallbackText;
  return text.replace(/\b(20\d{2})\d+\b/g, '$1');
}

function mergeNewYearConfig(partial: Partial<NewYearConfig>): NewYearConfig {
  const pov = partial.pov === 'partner' ? 'partner' : 'everyone';
  const fallback = createNewYearDefault(pov, partial.year);
  const rawYear = typeof partial.year === 'string' && /^\d{4}$/.test(partial.year)
    ? partial.year
    : fallback.year;
  const rawPrev = String(Number(rawYear) - 1);
  const legacyGenericSender =
    pov === 'everyone' && (!partial.senderName || partial.senderName === 'Me');

  return {
    ...fallback,
    ...partial,
    pov,
    year: rawYear,
    previousYear: rawPrev,
    senderName: legacyGenericSender ? fallback.senderName : partial.senderName!,
    eyebrow: legacyGenericSender ? fallback.eyebrow : (partial.eyebrow ?? fallback.eyebrow),
    envelopeLabel:
      legacyGenericSender && (!partial.envelopeLabel || partial.envelopeLabel === 'For You')
        ? fallback.envelopeLabel
        : (partial.envelopeLabel ?? fallback.envelopeLabel),
    cardFooter:
      legacyGenericSender && (!partial.cardFooter || partial.cardFooter === 'Wishing you the brightest year ahead')
        ? fallback.cardFooter
        : (partial.cardFooter ?? fallback.cardFooter),
    rangInLine: sanitizeYearTypos(partial.rangInLine, fallback.rangInLine).replace(
      /^Happy (20\d{2})!/i,
      'Happy New Year $1!'
    ),
    momentsHeading: sanitizeYearTypos(partial.momentsHeading, fallback.momentsHeading),
    toastCta: sanitizeYearTypos(partial.toastCta, fallback.toastCta),
    letterBody: sanitizeYearTypos(partial.letterBody, fallback.letterBody),
    letterDateLabel: sanitizeYearTypos(partial.letterDateLabel, fallback.letterDateLabel),
    letGoTags:
      Array.isArray(partial.letGoTags) && partial.letGoTags.length > 0
        ? partial.letGoTags
        : fallback.letGoTags,
    moments:
      Array.isArray(partial.moments) && partial.moments.length > 0
        ? partial.moments.map((m, idx) => ({
            ...m,
            note: sanitizeYearTypos(m.note, fallback.moments[idx]?.note ?? ''),
          }))
        : fallback.moments,
    wordOptions:
      Array.isArray(partial.wordOptions) && partial.wordOptions.length > 0
        ? partial.wordOptions
        : fallback.wordOptions,
  };
}

export function isNewYearSharedLinkActive(): boolean {
  return typeof window !== 'undefined' && window.location.hash.startsWith('#ny=');
}

export function loadSavedNewYear(): NewYearConfig {
  if (typeof window === 'undefined') return createNewYearDefault('everyone');
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#ny=')) {
      const encoded = hash.slice('#ny='.length);
      const parsed = JSON.parse(fromBase64Url(encoded)) as Partial<NewYearConfig>;
      return mergeNewYearConfig(parsed);
    }
    const raw = window.localStorage.getItem(NEWYEAR_STORAGE_KEY);
    if (!raw) return createNewYearDefault('everyone');
    return mergeNewYearConfig(JSON.parse(raw) as Partial<NewYearConfig>);
  } catch {
    return createNewYearDefault('everyone');
  }
}

export function saveNewYear(config: NewYearConfig): void {
  try {
    window.localStorage.setItem(NEWYEAR_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function buildNewYearShareUrl(config: NewYearConfig): {
  url: string;
  skippedCustomPhotos: boolean;
} {
  let skippedCustomPhotos = false;
  const fallback = createNewYearDefault(config.pov, config.year);

  const lightMoments = config.moments.map((m, idx) => {
    if (m.image?.startsWith('data:')) {
      skippedCustomPhotos = true;
      return { ...m, image: fallback.moments[idx]?.image };
    }
    return m;
  });

  const lightToastImage = config.toastImage?.startsWith('data:')
    ? fallback.toastImage
    : config.toastImage;
  if (config.toastImage?.startsWith('data:')) {
    skippedCustomPhotos = true;
  }

  const payload: NewYearConfig = {
    ...config,
    moments: lightMoments,
    toastImage: lightToastImage,
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return { url: `${base}#ny=${encoded}`, skippedCustomPhotos };
}
