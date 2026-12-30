import { useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import { playChime } from '../../lib/audio';

interface ProposalLanternWishStageProps {
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

const WISH_PRESETS = [
  'Us, always',
  'More late-night talks',
  'Every sunset together',
];

export function ProposalLanternWishStage({
  onCelebrate,
  onNext,
}: ProposalLanternWishStageProps) {
  const [wish, setWish] = useState('Us, always');
  const [lit, setLit] = useState(false);
  const [released, setReleased] = useState(false);

  const handleLight = () => {
    setLit(true);
    playChime();
    onCelebrate(0.5, 0.56, 26);
  };

  const handleRelease = () => {
    setReleased(true);
    playChime();
    onCelebrate(0.5, 0.5, 76);
    window.setTimeout(() => onCelebrate(0.32, 0.32, 34), 240);
    window.setTimeout(() => onCelebrate(0.68, 0.32, 34), 420);
  };

  const trimmedWish = wish.trim() || 'Us, always';

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <p className="text-xs tracking-[0.22em] text-[#ffd98e]/90">
          Make a Wish
        </p>

        <h2 className="font-editorial mt-2 text-[clamp(2rem,4.8vw,3.2rem)] font-medium leading-tight text-[#fffaf0]">
          {released ? (
            <>
              Your lantern is <span className="italic text-[#ffd98e]">in the sky</span>
            </>
          ) : lit ? (
            <>
              Now send it <span className="italic text-[#ffd98e]">floating up</span>
            </>
          ) : (
            <>
              Light a wish <span className="italic text-[#ffd98e]">for us</span>
            </>
          )}
        </h2>

        {/* Hero Interactive Paper Sky Lantern */}
        <div className="relative mt-6 flex h-56 w-48 items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute inset-0 rounded-full blur-3xl transition-all duration-700 ${
              lit && !released
                ? 'scale-110 opacity-100'
                : released
                ? 'scale-50 opacity-0'
                : 'scale-75 opacity-30'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(255,196,94,0.62) 0%, rgba(255,134,54,0.22) 55%, transparent 78%)',
            }}
          />

          <div
            className={`relative flex flex-col items-center transition-all duration-[1800ms] ease-out ${
              released
                ? '-translate-y-[48vh] scale-[0.36] opacity-0'
                : lit
                ? '-translate-y-2 scale-105 opacity-100'
                : 'translate-y-0 scale-100 opacity-95'
            }`}
          >
            <svg
              viewBox="0 0 120 156"
              className={`h-48 w-36 transition-all duration-700 ${
                lit
                  ? 'drop-shadow-[0_0_28px_rgba(255,196,94,0.82)]'
                  : 'drop-shadow-[0_12px_24px_rgba(4,9,22,0.65)]'
              }`}
            >
              <defs>
                <linearGradient id="hero-lantern-lit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d96b27" />
                  <stop offset="46%" stopColor="#ffae42" />
                  <stop offset="84%" stopColor="#ffe599" />
                  <stop offset="100%" stopColor="#fff9df" />
                </linearGradient>
                <linearGradient id="hero-lantern-dim" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#26355c" />
                  <stop offset="65%" stopColor="#3c486b" />
                  <stop offset="100%" stopColor="#525a75" />
                </linearGradient>
              </defs>

              <path
                d="M27 16C42 7 78 7 93 16L106 84C106 112 87 132 76 142H44C33 132 14 112 14 84L27 16Z"
                fill={lit ? 'url(#hero-lantern-lit)' : 'url(#hero-lantern-dim)'}
                stroke={lit ? 'rgba(255,236,184,0.7)' : 'rgba(245,197,107,0.35)'}
                strokeWidth="1.5"
              />
              {/* Bamboo ribs */}
              <path
                d="M60 10V140M40 12C33 60 35 102 48 140M80 12C87 60 85 102 72 140"
                stroke={lit ? 'rgba(130,48,14,0.28)' : 'rgba(255,255,255,0.12)'}
                strokeWidth="1.5"
                fill="none"
              />
              {/* Base rim */}
              <ellipse cx="60" cy="142" rx="18" ry="4.5" fill="#4f2209" opacity="0.65" />
              {lit && (
                <ellipse cx="60" cy="133" rx="12" ry="9" fill="#fffdf2" opacity="0.92" />
              )}
              {/* Written wish on the lantern paper */}
              <foreignObject x="22" y="54" width="76" height="58">
                <div className="flex h-full w-full items-center justify-center px-1 text-center">
                  <p
                    className={`font-editorial text-[12px] italic leading-tight break-words ${
                      lit ? 'text-[#4d1e07] font-semibold' : 'text-[#e6ecf9]/75'
                    }`}
                  >
                    {trimmedWish.slice(0, 32)}
                  </p>
                </div>
              </foreignObject>
            </svg>
          </div>

          {released && (
            <p className="animate-stage-in absolute inset-x-0 font-editorial text-xl italic text-[#ffd98e]">
              “{trimmedWish}”
            </p>
          )}
        </div>

        {/* Wish Input & Presets before releasing */}
        {!released && (
          <div className="mt-4 w-full max-w-sm space-y-3">
            <label htmlFor="lantern-wish-input" className="sr-only">
              Write your wish for us
            </label>
            <input
              id="lantern-wish-input"
              type="text"
              maxLength={32}
              value={wish}
              disabled={lit}
              onChange={(e) => setWish(e.target.value)}
              placeholder="Write a short wish..."
              className="w-full min-h-[48px] rounded-full border border-[#f5c56b]/35 bg-[#0b1633]/65 px-5 text-center text-sm text-[#fffaf0] placeholder:text-[#98a8cc]/70 backdrop-blur-md focus:border-[#ffd98e] focus:outline-none disabled:opacity-75"
            />
            {!lit && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {WISH_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWish(preset)}
                    className="rounded-full border border-[#f5c56b]/25 bg-[#0b1633]/55 px-3 py-1.5 text-xs text-[#d6e0f5] transition-colors hover:border-[#ffd98e] hover:text-[#ffd98e] cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step Controls */}
        <div className="mt-7">
          {!lit ? (
            <button
              type="button"
              onClick={handleLight}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Flame className="h-4 w-4 fill-[#16100a]" aria-hidden="true" />
              <span>Light Lantern</span>
            </button>
          ) : !released ? (
            <button
              type="button"
              onClick={handleRelease}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_48px_rgba(245,184,83,0.52)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Release into the Sky</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="animate-stage-in inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>One Final Question</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
