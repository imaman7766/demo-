import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { NewYearConfig } from '../../types/newyear';
import { ResilientImage } from '../ResilientImage';

interface NewYearMemoriesStageProps {
  config: NewYearConfig;
  onNext: () => void;
}

export function NewYearMemoriesStage({
  config,
  onNext,
}: NewYearMemoriesStageProps) {
  const [idx, setIdx] = useState(0);
  const moments = config.moments;
  const current = moments[idx];
  const isLast = idx === moments.length - 1;

  const advance = () => {
    playChime();
    if (isLast) {
      onNext();
      return;
    }
    setIdx((prev) => prev + 1);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <p className="text-xs tracking-[0.24em] text-[#f2ce7e]/90 tabular-nums">
          {current.month} · {idx + 1} of {moments.length}
        </p>

        <h2 className="font-gala mt-2 text-[clamp(1.85rem,4.5vw,2.85rem)] font-medium leading-tight text-[#fff8e8]">
          {config.momentsHeading}
        </h2>

        <div
          key={current.id}
          className="animate-stage-in mt-6 w-full overflow-hidden rounded-3xl border border-[#f2ce7e]/40 bg-[#14100b]/78 shadow-[0_26px_74px_rgba(0,0,0,0.58)] backdrop-blur-md"
        >
          {current.image ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover"
                fallbackTitle={current.title}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d0a07] via-[#0d0a07]/45 to-transparent h-20" />
            </div>
          ) : (
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[#2a1f12] via-[#17120c] to-[#0a0806]">
              <span className="font-gala gold-foil-text text-5xl sm:text-6xl font-semibold tracking-widest">
                {config.year}
              </span>
            </div>
          )}

          <div className="px-6 pt-5 pb-7 text-center">
            <h3 className="font-gala text-xl sm:text-2xl text-[#fce7b2]">
              {current.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#e6dac6]/82">
              {current.note}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={advance}
          className="mt-7 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-8 py-3 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_14px_42px_rgba(229,169,72,0.4)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          <span>{isLast ? `Make a Toast to ${config.year}` : 'Next Highlight'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
