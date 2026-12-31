export type NewYearPov = 'everyone' | 'partner';

export interface NewYearMoment {
  id: string;
  month: string;
  title: string;
  note: string;
  image?: string;
}

export interface NewYearConfig {
  pov: NewYearPov;
  recipientName: string;
  senderName: string;
  year: string;
  previousYear: string;
  eyebrow: string;
  heroSubtitle: string;
  rangInLine: string;
  letGoTags: string[];
  momentsHeading: string;
  moments: NewYearMoment[];
  toastHeading: string;
  toastImage: string;
  toastCta: string;
  wordOptions: string[];
  envelopeLabel: string;
  letterSalutation: string;
  letterBody: string;
  letterSignOff: string;
  letterDateLabel: string;
  cardFooter: string;
}
