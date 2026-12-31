import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { playChime, playFireworkPop } from '../../lib/audio';
import { NewYearConfig } from '../../types/newyear';
import { ResilientImage } from '../ResilientImage';

interface NewYearToastStageProps {
  config: NewYearConfig;
  wordOfYear: string;
  onSelectWord: (word: string) => void;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function NewYearToastStage({
  config,
  wordOfYear,
  onSelectWord,
  onCelebrate,
  onNext,
}: NewYearToastStageProps) {
  const [clinked, setClinked] = useState(false);

  const handleToast = () => {
    setClinked(true);
    playChime();
    playFireworkPop();
    onCelebrate(0.5, 0.42, 95);
    window.setTimeout(() => onCelebrate(0.25, 0.36, 42), 200);
    window.setTimeout(() => onCelebrate(0.75, 0.36, 42), 380);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <p className="text-xs tracking-[0.24em] text-[#f2ce7e]/90">
          {config.year} Intention
        </p>

        <h2 className="font-gala mt-2 text-[clamp(1.9rem,4.7vw,3rem)] font-medium leading-tight text-[#fff8e8]">
          {config.toastHeading}{' '}
          <span className="gold-foil-text">{config.year}</span>
        </h2>

        <div className="relative mt-5 w-full max-w-[300px] sm:max-w-[340px] overflow-hidden rounded-3xl border border-[#f2ce7e]/45 shadow-[0_22px_68px_rgba(229,169,72,0.28)] aspect-[4/3]">
          <ResilientImage
            src={config.toastImage}
            alt={`Celebrating ${config.year} with golden fireworks`}
            className={`h-full w-full object-cover transition-transform duration-500 ${
              clinked ? 'scale-105' : 'scale-100'
            }`}
            fallbackTitle={`Cheers to ${config.year}`}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-10 pb-3.5">
            <p className="font-gala text-lg tracking-widest text-[#fce7b2]">
              {wordOfYear}
            </p>
          </div>
        </div>

        {/* Word selection */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 max-w-md">
          {config.wordOptions.map((word) => {
            const active = word === wordOfYear;
            return (
              <button
                key={word}
                type="button"
                onClick={() => onSelectWord(word)}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#fce7b2] bg-gradient-to-r from-[#fce7b2] to-[#e5a948] font-semibold text-[#161108] shadow-[0_8px_24px_rgba(229,169,72,0.38)]'
                    : 'border-white/20 bg-[#14100b]/65 text-[#e8decb]/85 hover:border-[#f2ce7e]/55 backdrop-blur-md'
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div className="mt-7">
          {!clinked ? (
            <button
              type="button"
              onClick={handleToast}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-8 py-3 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_14px_44px_rgba(229,169,72,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{config.toastCta}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="animate-stage-in inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-8 py-3 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_14px_44px_rgba(229,169,72,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Open My {config.year} Note</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
