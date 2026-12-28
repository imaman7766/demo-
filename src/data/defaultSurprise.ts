import { CakeOption, SurpriseConfig } from '../types/surprise';

export const HERO_TABLE_IMAGE =
  '/src/assets/images/birthday_hero_table_1798443884639.jpg';

export const CAKE_OPTIONS: CakeOption[] = [
  {
    id: 'velvet-rose',
    name: 'Velvet Rose',
    subtitle: 'Blush cream · Dried rose petals',
    image: '/src/assets/images/cake_velvet_rose_1798443886016.jpg',
    wishLine: 'May every quiet morning feel soft, unhurried, and deeply loved.',
    accentHex: '#b8254a',
  },
  {
    id: 'dark-truffle',
    name: 'Dark Truffle',
    subtitle: 'Bittersweet ganache · Fresh cherries',
    image: '/src/assets/images/cake_dark_truffle_1798443885852.jpg',
    wishLine: 'Here is to rich laughter, late-night talks, and every bold dream ahead.',
    accentHex: '#5c2c2c',
  },
  {
    id: 'vanilla-berry',
    name: 'Vanilla Berry',
    subtitle: 'Chantilly cream · Garden berries',
    image: '/src/assets/images/cake_vanilla_berry_1798443886344.jpg',
    wishLine: 'Wishing you bright afternoons, easy smiles, and sweet surprises all year.',
    accentHex: '#a34a54',
  },
];

export const DEFAULT_SURPRISE: SurpriseConfig = {
  brandTitle: 'Ishq',
  recipientName: 'Ananya',
  senderName: 'Rohan',
  birthdayDate: '2026-12-28',
  birthdayAge: '18',
  headline: 'Happy Birthday, Ananya',
  subheadline:
    'I tucked a few small moments, quiet wishes, and our favorite memories into one page — made just for you to open at your own pace.',
  lockEnabled: true,
  passcode: '1402',
  passcodeHint: 'Our first coffee date (DDMM)',
  defaultCake: 'velvet-rose',
  candleWishTitle: 'Close your eyes and make a wish',
  candleWishMessage:
    'No matter what you wished for just now, I hope I get to stand beside you and watch it come true.',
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
  bonusBalloonNote:
    'Every note is open. Check your coat pocket tonight — there is one real envelope waiting for you after dinner.',
  memories: [
    {
      id: 'm1',
      title: 'The Evening Walk',
      date: 'October 2025',
      caption: 'When the sky turned amber and we forgot to check the time for two whole hours.',
      kind: 'photo',
      image: '/src/assets/images/memory_sunset_walk_1798443885599.jpg',
      rotation: -1.8,
    },
    {
      id: 'm2',
      title: 'Corner Table for Two',
      date: 'February 2026',
      caption: 'Two cold lattes because we could not stop talking long enough to drink them.',
      kind: 'photo',
      image: '/src/assets/images/memory_coffee_date_1798443888755.jpg',
      rotation: 1.4,
    },
    {
      id: 'm3',
      title: 'Our Small Ritual',
      date: 'Always',
      caption: 'Texting "reached home?" even on nights when we barely left the block.',
      kind: 'quote',
      quoteText: 'Love rarely arrives with fireworks. Mostly, it arrives as someone remembering how you take your chai.',
      rotation: 1.1,
    },
    {
      id: 'm4',
      title: 'Next Chapter',
      date: 'Coming Soon',
      caption: 'Reserved for the weekend trip, the rainy drive, and the photos we have not taken yet.',
      kind: 'quote',
      quoteText: 'Keep a spare page in your camera roll. The best part of this story has barely begun.',
      rotation: -1.3,
    },
  ],
  letterSalutation: 'My dearest Ananya,',
  letterBody:
    'I sat down wanting to write something grand, the kind of birthday note people underline in books. Then I realized what I actually love most about us is never loud.\n\nIt is how easy it feels to tell you about my worst day and hear you soften it within minutes. It is the playlists you send at midnight, the way you notice stray flowers on the sidewalk, and the quiet certainty I feel whenever you are in the room.\n\nOn your birthday, I do not just wish for big milestones for you — though I know you will earn every single one. I wish you gentle mornings, unbothered peace, good coffee, and enough laughter to ache a little.\n\nThank you for letting me be a part of your year. I am cheering for you today and every day after.',
  letterSignOff: 'Always yours,',
  letterDateLabel: 'December 28, 2026',
};
