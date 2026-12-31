import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { NewYearConfig } from '../../types/newyear';

interface NewYearReleaseStageProps {
  config: NewYearConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function NewYearReleaseStage({
  config,
  onCelebrate,
  onNext,
}: NewYearReleaseStageProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState('');
  const [released, setReleased] = useState(false);

  const toggleTag = (tag: string) => {
    if (released) return;
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleRelease = () => {
    setReleased(true);
    playChime();
    onCelebrate(0.5, 0.45, 72);
  };

  const hasChoice = selected.length > 0 || custom.trim().length > 0;

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-xl flex-col items-center">
        <p className="text-xs tracking-[0.24em] text-[#f2ce7e]/90">
          Leave Behind {config.previousYear}
        </p>

        <h2 className="font-gala mt-2.5 text-[clamp(1.9rem,4.8vw,3.1rem)] font-medium leading-tight text-[#fff8e8]">
          {released ? (
            <>
              Lighter &amp; ready for{' '}
              <span className="gold-foil-text">{config.year}</span>
            </>
          ) : (
            <>
              Drop what stays in{' '}
              <span className="gold-foil-text">{config.previousYear}</span>
            </>
          )}
        </h2>

        <p className="mt-3 max-w-md text-sm text-[#cfc2ab]/80">
          {released
            ? 'All of that dissolved into midnight dust. You are stepping forward with a clean slate.'
            : 'Tap anything you do not want to carry into the new year.'}
        </p>

        {/* Interactive dissolving tags */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 max-w-md">
          {config.letGoTags.map((tag) => {
            const active = selected.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`min-h-[42px] rounded-full border px-4 py-2 text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                  released && active
                    ? 'animate-dissolve border-[#fce7b2] bg-[#e5a948]/25 text-[#fce7b2] pointer-events-none'
                    : active
                    ? 'border-[#fce7b2] bg-[#e5a948]/22 text-[#fce7b2] shadow-[0_0_20px_rgba(229,169,72,0.28)]'
                    : 'border-white/20 bg-[#14100b]/65 text-[#e8decb]/80 hover:border-[#f2ce7e]/55 backdrop-blur-md'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {!released && (
          <div className="mt-5 w-full max-w-xs">
            <label htmlFor="let-go-custom" className="sr-only">
              Add something else to leave behind
            </label>
            <input
              id="let-go-custom"
              type="text"
              maxLength={40}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Or type something else..."
              className="w-full min-h-[46px] rounded-full border border-[#f2ce7e]/30 bg-[#14100b]/70 px-5 text-center text-sm text-[#fff8e8] placeholder:text-[#a89a82]/75 backdrop-blur-md focus:border-[#fce7b2] focus:outline-none"
            />
          </div>
        )}

        <div className="mt-8">
          {!released ? (
            <button
              type="button"
              onClick={handleRelease}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-8 py-3 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_14px_42px_rgba(229,169,72,0.38)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {hasChoice
                  ? `Leave in ${config.previousYear}`
                  : `Step Into ${config.year}`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="animate-stage-in inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-8 py-3 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_14px_42px_rgba(229,169,72,0.42)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Our {config.previousYear} Highlights</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
