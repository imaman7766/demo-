import { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';

interface ProposalQuizStageProps {
  config: ProposalConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function ProposalQuizStage({
  config,
  onCelebrate,
  onNext,
}: ProposalQuizStageProps) {
  const [qIdx, setQIdx] = useState(0);
  const [answered, setAnswered] = useState(false);

  const current = config.quiz[qIdx];
  const isLast = qIdx >= config.quiz.length - 1;

  const pickAnswer = () => {
    setAnswered(true);
    playChime();
    onCelebrate(0.5, 0.45, 36);
  };

  const advance = () => {
    if (isLast) {
      onNext();
      return;
    }
    setAnswered(false);
    setQIdx((prev) => prev + 1);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#f5c56b]/45 bg-[#0b1633]/65 text-[#ffd98e] shadow-[0_0_44px_rgba(245,184,83,0.32)] backdrop-blur-md">
          <Star className="h-7 w-7 fill-[#ffd98e]/25" aria-hidden="true" />
        </div>

        <p className="text-xs tracking-[0.22em] text-[#ffd98e]/90 tabular-nums">
          Question {qIdx + 1} of {config.quiz.length}
        </p>

        <h2 className="font-editorial mt-3 text-[clamp(2rem,4.8vw,3.15rem)] font-medium leading-[1.12] text-[#fffaf0]">
          {current.question}
        </h2>

        {!answered ? (
          <div className="mt-8 flex w-full flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
            {current.options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={pickAnswer}
                className="min-h-[52px] w-full sm:w-auto flex-1 rounded-full border border-[#f5c56b]/38 bg-[#0b1633]/65 px-6 py-3 text-sm font-medium text-[#fff8e8] backdrop-blur-md shadow-[0_8px_28px_rgba(4,9,22,0.45)] transition-all hover:scale-[1.03] hover:border-[#ffe5a3] hover:bg-gradient-to-r hover:from-[#ffdf99] hover:to-[#e39d3b] hover:text-[#16100a] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <div className="animate-stage-in mt-7 flex flex-col items-center">
            <p className="font-editorial max-w-md rounded-2xl border border-[#f5c56b]/40 bg-[#0b1633]/72 px-6 py-4 text-xl sm:text-2xl italic text-[#ffd98e] shadow-[0_14px_40px_rgba(245,184,83,0.16)] backdrop-blur-md">
              “{current.reply}”
            </p>

            <button
              type="button"
              onClick={advance}
              className="mt-8 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.42)] transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>{isLast ? 'See Why I Fell For You' : 'Next Question'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
