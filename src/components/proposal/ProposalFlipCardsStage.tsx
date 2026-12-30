import { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';

interface ProposalFlipCardsStageProps {
  config: ProposalConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function ProposalFlipCardsStage({
  config,
  onCelebrate,
  onNext,
}: ProposalFlipCardsStageProps) {
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  const total = config.reasons.length;
  const flippedCount = config.reasons.filter((r) => flippedIds.includes(r.id)).length;
  const allFlipped = flippedCount === total;

  const toggleCard = (id: string) => {
    setFlippedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length === total) {
        playChime();
        onCelebrate(0.5, 0.45, 80);
      } else {
        onCelebrate(0.5, 0.48, 20);
      }
      return next;
    });
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-4 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-4xl flex-col items-center">
        <p className="text-xs tracking-[0.22em] text-[#ffd98e]/90 tabular-nums">
          {flippedCount} of {total} lit up
        </p>
        <h2 className="font-editorial mt-2 text-[clamp(2rem,4.6vw,3.3rem)] font-medium leading-tight text-[#fffaf0]">
          Why I fell <span className="italic text-[#ffd98e]">for you</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#c9d4ee]/72">
          Tap each card to light up a reason
        </p>

        {/* Responsive 2x3 on phone, 3x2 on desktop */}
        <div className="mt-6 sm:mt-8 grid w-full grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
          {config.reasons.map((card) => {
            const isFlipped = flippedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                aria-label={`Light up reason ${card.label}`}
                className={`flip-scene h-36 sm:h-44 w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd98e] rounded-2xl cursor-pointer ${
                  isFlipped ? 'flipped' : ''
                }`}
              >
                <div className="flip-inner">
                  {/* Front: Deep sapphire night card with glowing star */}
                  <div className="flip-face flex flex-col items-center justify-center rounded-2xl border border-[#f5c56b]/32 bg-[#0b1633]/68 p-4 backdrop-blur-md shadow-[0_14px_34px_rgba(4,9,22,0.5)] transition-colors hover:border-[#ffd98e]/70 hover:bg-[#12224a]/78">
                    <Star
                      className="h-5 w-5 text-[#ffd98e] fill-[#ffd98e]/20 mb-2 drop-shadow-[0_0_8px_rgba(255,217,142,0.7)]"
                      aria-hidden="true"
                    />
                    <span className="font-editorial text-2xl sm:text-3xl italic text-[#fffaf0]">
                      {card.label}
                    </span>
                    <span className="mt-1 text-[11px] text-[#b8c6e6]/70">
                      Tap to reveal
                    </span>
                  </div>

                  {/* Back: Glowing lantern-lit warm amber/indigo card */}
                  <div className="flip-face flip-back flex flex-col items-center justify-center rounded-2xl border border-[#ffe29e]/60 bg-gradient-to-br from-[#3b2912] via-[#1c223f] to-[#0d1730] p-3.5 sm:p-5 text-center shadow-[0_14px_40px_rgba(245,184,83,0.34)]">
                    <p className="font-editorial text-[14.5px] sm:text-[17px] italic leading-snug text-[#fff6df]">
                      “{card.reason}”
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          className={`mt-7 sm:mt-9 inline-flex min-h-[52px] items-center gap-2.5 rounded-full px-8 py-3 text-sm sm:text-base transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap ${
            allFlipped
              ? 'bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.44)]'
              : 'border border-[#f5c56b]/38 bg-[#0b1633]/68 font-medium text-[#fffaf0] backdrop-blur-md hover:border-[#ffd98e]'
          }`}
        >
          <span>{allFlipped ? 'Now, My Question' : 'Continue to the Question'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
