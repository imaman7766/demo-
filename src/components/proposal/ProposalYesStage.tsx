import { useState } from 'react';
import { ArrowRight, Check, Download, Heart } from 'lucide-react';
import { PROPOSAL_HANDS_IMAGE } from '../../data/defaultProposal';
import { downloadKeepsakePng } from '../../lib/keepsakeCard';
import { ProposalConfig } from '../../types/proposal';
import { ResilientImage } from '../ResilientImage';

interface ProposalYesStageProps {
  config: ProposalConfig;
  onNext: () => void;
}

export function ProposalYesStage({ config, onNext }: ProposalYesStageProps) {
  const [saved, setSaved] = useState(false);

  const handleSaveCard = () => {
    downloadKeepsakePng({
      recipientName: config.recipientName,
      senderName: config.senderName,
      dateLabel: config.letterDateLabel,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <div className="animate-heartbeat mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#ffe29e]/55 bg-[#f5b853]/25 shadow-[0_0_52px_rgba(245,184,83,0.52)]">
          <Heart className="h-7 w-7 fill-[#ffd98e] text-[#ffd98e]" aria-hidden="true" />
        </div>

        <p className="text-xs tracking-[0.22em] text-[#ffd98e]">
          The Sky Just Lit Up For Us
        </p>

        <h2 className="font-editorial mt-2 text-[clamp(2.25rem,5.4vw,3.95rem)] font-medium leading-[1.08] text-[#fffaf0]">
          {config.yesHeadline}
        </h2>

        <div className="relative mt-6">
          <div
            aria-hidden="true"
            className="animate-halo-pulse absolute -inset-4 rounded-[2rem] blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(245,184,83,0.4) 0%, rgba(217,140,43,0.14) 58%, transparent 76%)',
            }}
          />
          <div className="relative w-full max-w-[340px] sm:max-w-[420px] overflow-hidden rounded-3xl border border-[#f5c56b]/50 shadow-[0_24px_76px_rgba(245,184,83,0.34)] aspect-[4/3]">
            <ResilientImage
              src={PROPOSAL_HANDS_IMAGE}
              alt="Couple holding hands against warm golden fairy lights"
              className="h-full w-full object-cover"
              fallbackTitle={`${config.recipientName} & ${config.senderName}`}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050a18]/85 via-[#050a18]/30 to-transparent px-5 pt-12 pb-4 text-white">
              <p className="font-editorial text-xl sm:text-2xl italic text-[#ffd98e]">
                {config.recipientName} &amp; {config.senderName}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 max-w-md text-sm sm:text-base leading-relaxed text-[#e6ecf9]/82">
          {config.yesMessage}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-7 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_44px_rgba(245,184,83,0.46)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            <span>Open My Promise Letter</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleSaveCard}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#f5c56b]/42 bg-[#0b1633]/70 px-6 py-3 text-sm font-medium text-[#fffaf0] backdrop-blur-md transition-colors hover:border-[#ffd98e] whitespace-nowrap cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="h-4 w-4 text-[#ffd98e]" aria-hidden="true" />
                <span>Saved Keepsake</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 text-[#ffd98e]" aria-hidden="true" />
                <span>Save Keepsake Card</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
