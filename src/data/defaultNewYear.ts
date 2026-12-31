import { NewYearConfig, NewYearPov } from '../types/newyear';

export const NEWYEAR_SKYLINE_IMAGE =
  '/src/assets/images/newyear_skyline_fireworks_1798718483059.jpg';
export const NEWYEAR_SPARKLERS_IMAGE =
  '/src/assets/images/newyear_champagne_sparklers_1798718145123.jpg';
export const NEWYEAR_ROOFTOP_IMAGE =
  '/src/assets/images/newyear_fireworks_rooftop_1798718144755.jpg';

/** Automatically picks the upcoming/current New Year based on device date so the template never goes stale. */
export function getAutoNewYearPair(now = new Date()): {
  year: string;
  previousYear: string;
} {
  const currentYear = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  // Jul-Dec celebrates the upcoming year; Jan-Jun celebrates the fresh current year
  const target = month >= 6 ? currentYear + 1 : currentYear;
  return {
    year: String(target),
    previousYear: String(target - 1),
  };
}

export function createNewYearDefault(
  pov: NewYearPov,
  customYear?: string
): NewYearConfig {
  const auto = getAutoNewYearPair();
  const parsed = customYear ? Number(customYear) : NaN;
  const year = Number.isFinite(parsed) && parsed >= 2000 && parsed <= 2100 ? String(Math.round(parsed)) : auto.year;
  const previousYear = String(Number(year) - 1);

  if (pov === 'partner') {
    return {
      pov: 'partner',
      recipientName: 'Aanya',
      senderName: 'Aarav',
      year,
      previousYear,
      eyebrow: 'For Aanya · Tap sky for fireworks',
      heroSubtitle:
        'Before the clock strikes twelve, take a quiet breath and step into our brightest year yet.',
      rangInLine: `Welcome to ${year}, Aanya. May every month shine even brighter with us side by side.`,
      letGoTags: [
        'Overthinking',
        'Bad days',
        'Self-doubt',
        'Old worries',
        'Missed sleep',
        'Stress',
      ],
      momentsHeading: `Best of ${previousYear}`,
      moments: [
        {
          id: 'p1',
          month: 'Highlight I',
          title: 'The laughs that stayed past midnight',
          note: `Every random conversation that turned a regular evening into my favorite memory of ${previousYear}.`,
          image: NEWYEAR_SPARKLERS_IMAGE,
        },
        {
          id: 'p2',
          month: 'Highlight II',
          title: 'Choosing each other again and again',
          note: 'Through the rush, the quiet weeks, and the surprises — thank you for being my calmest place.',
          image: NEWYEAR_ROOFTOP_IMAGE,
        },
        {
          id: 'p3',
          month: 'Highlight III',
          title: 'All the chapters still waiting',
          note: 'Every trip we talked about, every late coffee, and every golden sunset we have yet to see.',
        },
      ],
      toastHeading: 'Pick our word for',
      toastImage: NEWYEAR_SPARKLERS_IMAGE,
      toastCta: 'Raise a Toast',
      wordOptions: ['Love', 'Peace', 'Magic', 'Growth', 'Adventure', 'Joy'],
      envelopeLabel: 'To Aanya',
      letterSalutation: 'My dearest Aanya,',
      letterBody: `Thank you for making ${previousYear} feel lighter, warmer, and so much easier to love.\n\nIf I could pack one thing into ${year}, it would be more unhurried evenings with you, louder laughter, and the quiet comfort of knowing we are walking into the next chapter side by side.\n\nMay this new year bring you gentle mornings, wild new dreams, and every happiness your heart has been wishing for. I will be right here cheering for you through every single month.`,
      letterSignOff: 'Cheers to our forever,',
      letterDateLabel: `January 1, ${year}`,
      cardFooter: 'For Aanya · With love, Aarav',
    };
  }

  const defaultSender = 'Aarav';

  return {
    pov: 'everyone',
    recipientName: 'You',
    senderName: defaultSender,
    year,
    previousYear,
    eyebrow: `From ${defaultSender} · Tap sky for fireworks`,
    heroSubtitle:
      'Before the clock strikes twelve, take a quiet breath and step into your brightest year yet.',
    rangInLine: `Happy New Year ${year}! Wishing you peace, big laughs, good health, and everything you have been hoping for.`,
    letGoTags: [
      'Overthinking',
      'Burnout',
      'Bad days',
      'Self-doubt',
      'Old stress',
      'Comparing yourself',
    ],
    momentsHeading: `Cheers to ${previousYear}`,
    moments: [
      {
        id: 'e1',
        month: 'Chapter I',
        title: 'The laughs that carried the year',
        note: 'To every unexpected joke, late-night chat, and small moment that made hard weeks feel lighter.',
        image: NEWYEAR_SKYLINE_IMAGE,
      },
      {
        id: 'e2',
        month: 'Chapter II',
        title: 'Every quiet win that mattered',
        note: 'Even on the days you felt behind, you kept showing up, learning, and moving forward. Be proud of that.',
      },
      {
        id: 'e3',
        month: 'Chapter III',
        title: 'A whole new sky waiting ahead',
        note: 'New cities, better habits, kinder mornings, and dreams that finally turn into real plans.',
      },
    ],
    toastHeading: 'Choose your word for',
    toastImage: NEWYEAR_SKYLINE_IMAGE,
    toastCta: `Cheers to ${year}`,
    wordOptions: ['Peace', 'Health', 'Growth', 'Joy', 'Courage', 'Luck'],
    envelopeLabel: `From ${defaultSender}`,
    letterSalutation: 'Hey you,',
    letterBody: `As ${previousYear} comes to a close, I just wanted to send you something warm before the rush begins.\n\nThank you for being a part of this year — for the conversations, the smiles, the support, and simply being yourself. Not every day was easy, and that makes everything you made it through worth celebrating.\n\nHere is to ${year} bringing you calm mornings, proud milestones, genuine friendships, good health, and moments that remind you how lucky life can be. May this new year be extraordinarily kind to you.`,
    letterSignOff: 'Warmest wishes,',
    letterDateLabel: `January 1, ${year}`,
    cardFooter: `Warm wishes from ${defaultSender}`,
  };
}

export const DEFAULT_NEWYEAR: NewYearConfig = createNewYearDefault('everyone');

export function syncYearStrings(
  config: NewYearConfig,
  nextYearRaw: string
): NewYearConfig {
  const cleaned = nextYearRaw.replace(/\D/g, '').slice(0, 4);
  const numeric = Number(cleaned);
  if (
    cleaned.length !== 4 ||
    !Number.isFinite(numeric) ||
    numeric < 2000 ||
    numeric > 2100
  ) {
    return config;
  }

  const year = String(Math.round(numeric));
  const previousYear = String(Math.round(numeric) - 1);
  const oldY = config.year;
  const oldPrev = config.previousYear;

  if (oldY === year && oldPrev === previousYear) {
    return config;
  }

  const validOld = [oldY, oldPrev].filter((y) => /^\d{4}$/.test(y));
  const swap = (text: string) => {
    if (validOld.length === 0) return text;
    const pattern = new RegExp(`\\b(${validOld.join('|')})\\b`, 'g');
    return text.replace(pattern, (match) =>
      match === oldY ? year : previousYear
    );
  };

  return {
    ...config,
    year,
    previousYear,
    rangInLine: swap(config.rangInLine),
    momentsHeading: swap(config.momentsHeading),
    moments: config.moments.map((m) => ({ ...m, note: swap(m.note) })),
    toastCta: swap(config.toastCta),
    letterBody: swap(config.letterBody),
    letterDateLabel: swap(config.letterDateLabel),
  };
}
