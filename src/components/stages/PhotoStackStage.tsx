import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SurpriseConfig } from '../../types/surprise';
import { ResilientImage } from '../ResilientImage';

interface PhotoStackStageProps {
  config: SurpriseConfig;
  onNext: () => void;
}

export function PhotoStackStage({ config, onNext }: PhotoStackStageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const memories = config.memories;
  const total = memories.length;
  const isLast = currentIndex >= total - 1;

  const goNextCard = () => {
    if (isLast) {
      onNext();
      return;
    }
    setCurrentIndex((prev) => Math.min(prev + 1, total - 1));
  };

  const goPrevCard = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <div className="animate-stage-in flex h-full w-full flex-col items-center justify-center px-5 sm:px-8 py-14 text-center">
      <p className="text-xs tracking-[0.18em] text-rose-soft/90 tabular-nums">
        Memory {currentIndex + 1} of {total}
      </p>
      <h2 className="mt-2 font-serif text-[clamp(2rem,4.5vw,3.4rem)] font-medium leading-tight text-white">
        Some moments I never want to forget
      </h2>

      {/* Stacked Polaroid Deck */}
      <div className="relative mt-7 h-[390px] sm:h-[430px] w-full max-w-[330px] sm:max-w-[380px]">
        {memories.map((memory, idx) => {
          const offset = idx - currentIndex;
          const isCurrent = offset === 0;
          const isPast = offset < 0;
          const isVisible = offset >= 0 && offset <= 3;

          if (!isVisible && !isPast) return null;

          const rotate = isCurrent
            ? memory.rotation * 0.6
            : isPast
            ? -18
            : offset * 3.5;
          const translateX = isPast ? -120 : offset * 8;
          const translateY = isPast ? -24 : offset * 10;
          const scale = isPast ? 0.9 : Math.max(0.86, 1 - offset * 0.045);
          const opacity = isPast ? 0 : Math.max(0.55, 1 - offset * 0.22);

          return (
            <button
              key={memory.id}
              type="button"
              onClick={isCurrent ? goNextCard : undefined}
              disabled={!isCurrent}
              aria-label={isCurrent ? 'Next memory card' : memory.title}
              className={`absolute inset-0 flex flex-col rounded-2xl bg-[#fff8f6] p-3.5 pb-6 text-left shadow-[0_24px_60px_rgba(0,0,0,0.48)] transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft ${
                isCurrent ? 'cursor-pointer hover:-translate-y-1' : 'pointer-events-none'
              }`}
              style={{
                zIndex: total - Math.abs(offset),
                transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) rotate(${rotate}deg)`,
                opacity,
              }}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f3e3e4]">
                {memory.image ? (
                  <ResilientImage
                    src={memory.image}
                    alt={memory.title}
                    className="h-full w-full object-cover"
                    fallbackTitle={memory.title}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#f8e7ea] via-[#f2dce0] to-[#ebcfd3] p-5 text-[#2b121b]">
                    <span className="font-serif text-4xl leading-none text-[#b8254a]/45" aria-hidden="true">
                      “
                    </span>
                    <p className="font-serif text-xl sm:text-[22px] leading-snug">
                      {memory.quoteText || memory.caption}
                    </p>
                    <span className="h-px w-8 bg-[#b8254a]/40" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-1 flex-col justify-between px-1 text-[#2b121b]">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#7a545d]">
                    {memory.date}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-medium">
                    {memory.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#6b4851]">
                    {memory.caption}
                  </p>
                </div>

                {isCurrent && (
                  <p className="mt-3 text-right text-[11px] font-medium text-[#b8254a]">
                    {isLast ? 'Tap to open letter →' : 'Tap card for next →'}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-8 flex items-center gap-3">
        <button
          type="button"
          onClick={goPrevCard}
          disabled={currentIndex === 0}
          aria-label="Previous memory"
          className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={goNextCard}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-7 py-3 text-sm font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          <span>{isLast ? 'Read My Letter' : 'Next Memory'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
