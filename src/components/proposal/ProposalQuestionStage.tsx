import { useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { PROPOSAL_RING_IMAGE } from '../../data/defaultProposal';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';
import { ResilientImage } from '../ResilientImage';

interface ProposalQuestionStageProps {
  config: ProposalConfig;
  onYes: () => void;
}

export function ProposalQuestionStage({
  config,
  onYes,
}: ProposalQuestionStageProps) {
  const [noAttempts, setNoAttempts] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const phrases = config.noPhrases.length > 0 ? config.noPhrases : ['No'];
  const currentNoText = phrases[Math.min(noAttempts, phrases.length - 1)];
  const yesScale = Math.min(1 + noAttempts * 0.09, 1.44);

  const dodgeNoButton = () => {
    const nextAttempt = noAttempts + 1;
    setNoAttempts(nextAttempt);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxOffsetX = Math.max(70, Math.min(170, vw * 0.28));
    const maxOffsetY = Math.max(48, Math.min(115, vh * 0.16));

    const randX = (Math.random() * 2 - 1) * maxOffsetX;
    const randY = (Math.random() * 2 - 1) * maxOffsetY;
    setNoOffset({ x: Math.round(randX), y: Math.round(randY) });
  };

  const handleAccept = () => {
    playChime();
    onYes();
  };

  return (
    <div
      ref={containerRef}
      className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center"
    >
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        {/* Ring box glowing inside a warm golden lantern halo */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="animate-halo-pulse absolute -inset-4 rounded-[2rem] blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(245,184,83,0.42) 0%, rgba(217,140,43,0.14) 55%, transparent 76%)',
            }}
          />
          <div className="relative w-full max-w-[300px] sm:max-w-[360px] overflow-hidden rounded-3xl border border-[#f5c56b]/55 shadow-[0_24px_72px_rgba(245,184,83,0.34)] aspect-[4/3]">
            <ResilientImage
              src={PROPOSAL_RING_IMAGE}
              alt="Velvet ring box surrounded by warm candles and rose petals"
              className="h-full w-full object-cover"
              fallbackTitle="Will you be mine?"
            />
          </div>
        </div>

        <p className="mt-7 text-xs tracking-[0.22em] text-[#ffd98e]">
          Under a Thousand Lanterns · {config.recipientName}
        </p>

        <h2 className="font-editorial mt-2 text-[clamp(2.35rem,5.8vw,4.15rem)] font-medium italic leading-[1.06] text-[#fffaf0] drop-shadow-[0_4px_24px_rgba(245,184,83,0.22)]">
          {config.questionTitle}
        </h2>

        <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-[#c9d4ee]/82">
          {config.questionSubtitle}
        </p>

        {/* Action Zone: Growing Molten-Gold Yes + Runaway Sapphire No */}
        <div className="relative mt-9 flex min-h-[84px] w-full flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleAccept}
            style={{ transform: `scale(${yesScale})` }}
            className="relative z-10 inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3.5 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_46px_rgba(245,184,83,0.5)] transition-transform duration-200 hover:brightness-105 active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            <Heart className="h-4 w-4 fill-[#16100a]" aria-hidden="true" />
            <span>{config.yesLabel}</span>
          </button>

          <button
            type="button"
            onMouseEnter={dodgeNoButton}
            onPointerDown={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            onClick={dodgeNoButton}
            style={
              noOffset
                ? {
                    transform: `translate3d(${noOffset.x}px, ${noOffset.y}px, 0)`,
                  }
                : undefined
            }
            className="min-h-[48px] rounded-full border border-[#c9d4ee]/30 bg-[#0b1633]/65 px-6 py-2.5 text-sm font-medium text-[#e6ecf9] backdrop-blur-md transition-transform duration-200 ease-out hover:border-[#ffd98e]/50 whitespace-nowrap cursor-pointer select-none"
          >
            {currentNoText}
          </button>
        </div>

        {noAttempts > 0 && (
          <p className="animate-stage-in mt-4 text-xs text-[#ffd98e]/90">
            {noAttempts >= 4
              ? 'Even the lanterns know the answer is Yes.'
              : 'Go on… that No button is shy tonight.'}
          </p>
        )}
      </div>
    </div>
  );
}
