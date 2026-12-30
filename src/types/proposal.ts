export interface ProposalReasonCard {
  id: string;
  label: string;
  reason: string;
}

export interface ProposalQuizQuestion {
  id: string;
  question: string;
  options: string[];
  reply: string;
}

export interface ProposalConfig {
  recipientName: string;
  senderName: string;
  lockEnabled: boolean;
  passcode: string;
  passcodeHint: string;
  greetingLine: string;
  questionTitle: string;
  questionSubtitle: string;
  yesLabel: string;
  noPhrases: string[];
  yesHeadline: string;
  yesMessage: string;
  quiz: ProposalQuizQuestion[];
  reasons: ProposalReasonCard[];
  letterDateLabel: string;
  letterSalutation: string;
  letterBody: string;
  letterSignOff: string;
}
