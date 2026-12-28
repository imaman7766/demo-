import { DEFAULT_SURPRISE } from '../data/defaultSurprise';
import { SurpriseConfig } from '../types/surprise';

export const STAGE_COLORS = {
  rose: '#e84c7c',
  roseDark: '#b8254a',
  gold: '#f6c97a',
};

export const SHORT_BALLOON_WORDS: Record<string, string> = {
  b1: 'You are',
  b2: 'my favorite',
  b3: 'reason to',
  b4: 'smile a',
  b5: 'little softer',
  b6: 'every day',
};

export function getDisplayDefault(): SurpriseConfig {
  return {
    ...DEFAULT_SURPRISE,
    balloons: [
      {
        id: 'b1',
        label: 'First',
        color: '#e84c7c',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'You make ordinary days feel like warm magic.',
      },
      {
        id: 'b2',
        label: 'Second',
        color: '#c9386b',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'Your laugh is still my favorite sound in the world.',
      },
      {
        id: 'b3',
        label: 'Third',
        color: '#f28aa7',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'Thank you for every sweet call and quiet moment.',
      },
      {
        id: 'b4',
        label: 'Fourth',
        color: '#d97a96',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'Every sunset looks better when I share it with you.',
      },
      {
        id: 'b5',
        label: 'Fifth',
        color: '#a9345d',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'You deserve all the peace, joy, and soft mornings.',
      },
      {
        id: 'b6',
        label: 'Sixth',
        color: '#f0b27a',
        stringColor: 'rgba(255,220,232,0.55)',
        note: 'Here is to another year of us — forever my favorite.',
      },
    ],
  };
}
