import { Heart, ArrowRight } from 'lucide-react';
import { SurpriseConfig } from '../../types/surprise';

interface GreetingStageProps {
  config: SurpriseConfig;
  onStart: () => void;
}

export function GreetingStage({ config, onStart }: GreetingStageProps) {
  return (
    <div className="animate-stage-in flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <div className="animate-heartbeat mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-rose-glow/15 ring-1 ring-rose-soft/35 shadow-[0_0_50px_rgba(232,76,124,0.38)]">
        <Heart className="h-9 w-9 fill-[#ff6d99] text-[#ff6d99]" aria-hidden="true" />
      </div>

      <p className="text-xs sm:text-sm tracking-[0.2em] text-rose-soft/85">
        For {config.recipientName}
      </p>

      <h1 className="mt-4 max-w-2xl font-serif text-[clamp(2.6rem,6vw,4.75rem)] font-medium leading-[1.08] tracking-tight text-white">
        Someone made a little surprise for you
      </h1>

      <p className="mt-5 max-w-md text-sm sm:text-base leading-relaxed text-white/70">
        Turn your volume up a little, take a deep breath, and step through it one screen at a time.
      </p>

      <button
        type="button"
        onClick={onStart}
        className="mt-10 inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3.5 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all duration-200 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft whitespace-nowrap cursor-pointer"
      >
        <span>Open Your Surprise</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <p className="mt-6 text-xs text-white/45">
        With love from {config.senderName}
      </p>
    </div>
  );
}
