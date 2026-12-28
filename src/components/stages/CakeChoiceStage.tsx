import { ArrowRight, Check } from 'lucide-react';
import { CAKE_OPTIONS } from '../../data/defaultSurprise';
import { CakeFlavorId } from '../../types/surprise';
import { ResilientImage } from '../ResilientImage';

interface CakeChoiceStageProps {
  selectedFlavor: CakeFlavorId;
  onSelect: (flavor: CakeFlavorId) => void;
  onNext: () => void;
}

export function CakeChoiceStage({
  selectedFlavor,
  onSelect,
  onNext,
}: CakeChoiceStageProps) {
  return (
    <div className="animate-stage-in soft-scroll flex h-full w-full flex-col items-center overflow-y-auto px-4 sm:px-8 pt-16 pb-20 sm:py-16 text-center">
      <div className="my-auto flex w-full max-w-4xl flex-col items-center">
        <p className="text-xs tracking-[0.18em] text-rose-soft/90">Sweetest part</p>
        <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,4.5vw,3.5rem)] font-medium leading-tight text-white">
          Pick your birthday cake
        </h2>

        {/* Compact horizontal cards on phones (fits all 3 without scrolling); 3-column showcase on tablet/desktop */}
        <div className="mt-6 sm:mt-8 grid w-full grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {CAKE_OPTIONS.map((cake) => {
            const active = cake.id === selectedFlavor;
            return (
              <button
                key={cake.id}
                type="button"
                onClick={() => onSelect(cake.id)}
                aria-pressed={active}
                className={`group relative flex flex-row sm:flex-col items-center sm:items-stretch gap-3.5 sm:gap-0 overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft ${
                  active
                    ? 'border-rose-soft bg-white/15 sm:scale-[1.03] shadow-[0_12px_36px_rgba(232,76,124,0.34)]'
                    : 'border-white/15 bg-white/6 hover:bg-white/10 hover:border-white/30'
                }`}
              >
                <div className="relative h-20 w-24 shrink-0 sm:h-auto sm:w-full sm:aspect-[4/3] overflow-hidden rounded-xl">
                  <ResilientImage
                    src={cake.image}
                    alt={cake.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={cake.name}
                  />
                  {active && (
                    <span className="hidden sm:flex absolute right-2.5 top-2.5 h-7 w-7 items-center justify-center rounded-full bg-[#e84c7c] text-white shadow-lg">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="flex flex-1 min-w-0 flex-col justify-center sm:px-1.5 sm:pt-3 sm:pb-1.5">
                  <p className="font-serif text-xl sm:text-2xl leading-snug text-white truncate">
                    {cake.name}
                  </p>
                  <p className="mt-0.5 text-xs text-white/65 line-clamp-2 sm:line-clamp-none">
                    {cake.subtitle}
                  </p>
                </div>

                {/* Mobile selected indicator on the right edge */}
                <span
                  aria-hidden="true"
                  className={`flex sm:hidden mr-1 h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? 'border-[#e84c7c] bg-[#e84c7c] text-white shadow-md'
                      : 'border-white/25 bg-transparent text-transparent'
                  }`}
                >
                  <Check className="h-4 w-4" />
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          className="mt-7 sm:mt-9 inline-flex min-h-[50px] sm:min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          <span>Bring Out the Candles</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
