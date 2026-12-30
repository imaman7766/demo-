import { ProposalConfig } from '../types/proposal';

export const PROPOSAL_RING_IMAGE =
  '/src/assets/images/proposal_ring_candles_1798590096742.jpg';

export const PROPOSAL_HANDS_IMAGE =
  '/src/assets/images/proposal_holding_hands_1798590097847.jpg';

export const DEFAULT_PROPOSAL: ProposalConfig = {
  recipientName: 'Ananya',
  senderName: 'Rohan',
  lockEnabled: true,
  passcode: '1402',
  passcodeHint: 'The day everything changed (DDMM)',
  greetingLine: 'I have been holding onto a quiet question for a while now.',
  questionTitle: 'Will you be mine?',
  questionSubtitle: 'Not just for today, but for every slow morning, sunset drive, and silly laugh ahead.',
  yesLabel: 'Yes, always',
  noPhrases: [
    'No',
    'Are you sure?',
    'Think again!',
    'Pretty please?',
    'My heart said nope',
    'Nice try, cutie',
  ],
  yesHeadline: 'You just made my whole year',
  yesMessage:
    'I promise to keep choosing you in the loud celebrations and in the quiet ordinary days too.',
  quiz: [
    {
      id: 'q1',
      question: 'Quick question first — are you smiling right now?',
      options: ['Maybe a little', 'Obviously yes'],
      reply: 'Good. Because your smile is literally how this whole page started.',
    },
    {
      id: 'q2',
      question: 'Who do you think crosses my mind first every morning?',
      options: ['Coffee', 'You, every single time'],
      reply: 'Always you. Even before coffee, and that says a lot.',
    },
  ],
  reasons: [
    {
      id: 'r1',
      label: '01',
      reason: 'How calm everything feels the moment I hear your voice.',
    },
    {
      id: 'r2',
      label: '02',
      reason: 'The gentle way you care about people without making it loud.',
    },
    {
      id: 'r3',
      label: '03',
      reason: 'That half-second laugh you try to hide right before a joke lands.',
    },
    {
      id: 'r4',
      label: '04',
      reason: 'How you turn boring errands into memories I want to keep.',
    },
    {
      id: 'r5',
      label: '05',
      reason: 'The quiet comfort of knowing I can be completely myself with you.',
    },
    {
      id: 'r6',
      label: '06',
      reason: 'Simply because life feels softer, brighter, and funnier with you in it.',
    },
  ],
  letterDateLabel: 'Forever starts today',
  letterSalutation: 'My dearest Ananya,',
  letterBody:
    'Thank you for saying yes — and honestly, thank you for walking into my life the way you did.\n\nI did not fall for one dramatic movie moment. I fell for the small things: your late-night playlists, the warmth in how you listen, and the strange way every place feels more like home when you are beside me.\n\nHere is my quiet promise: I will celebrate your wins like they are mine, stay gentle on your hard days, and never stop trying to make you laugh like you did just now.\n\nThis is only the beginning of our favorite chapter.',
  letterSignOff: 'Always and only yours,',
};
