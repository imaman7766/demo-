export type CakeFlavorId = 'velvet-rose' | 'dark-truffle' | 'vanilla-berry';

export interface CakeOption {
  id: CakeFlavorId;
  name: string;
  subtitle: string;
  image: string;
  wishLine: string;
  accentHex: string;
}

export interface BalloonNote {
  id: string;
  label: string;
  color: string;
  stringColor: string;
  note: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  date: string;
  caption: string;
  kind: 'photo' | 'quote';
  image?: string;
  quoteText?: string;
  rotation: number;
}

export interface SurpriseConfig {
  brandTitle: string;
  recipientName: string;
  senderName: string;
  birthdayDate: string; // YYYY-MM-DD
  birthdayAge: string; // e.g. "18"
  headline: string;
  subheadline: string;
  lockEnabled: boolean;
  passcode: string;
  passcodeHint: string;
  defaultCake: CakeFlavorId;
  candleWishTitle: string;
  candleWishMessage: string;
  balloons: BalloonNote[];
  bonusBalloonNote: string;
  memories: MemoryItem[];
  letterSalutation: string;
  letterBody: string;
  letterSignOff: string;
  letterDateLabel: string;
}
