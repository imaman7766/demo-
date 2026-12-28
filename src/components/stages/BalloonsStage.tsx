import { CSSProperties, MouseEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { playBalloonPop, playChime } from '../../lib/audio';
import { SurpriseConfig } from '../../types/surprise';

interface BalloonsStageProps {
  config: SurpriseConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function BalloonsStage({ config, onCelebrate, onNext }: BalloonsStageProps) {
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [poppingIds, setPoppingIds] = useState<string[]>([]);

  const total = config.balloons.length;
  const poppedCount = config.balloons.filter((b) => poppedIds.includes(b.id)).length;
  const allPopped = total > 0 && poppedCount === total;

  const popOne = (id: string, e: MouseEvent<HTMLButtonElement>) => {
    if (poppedIds.includes(id) || poppingIds.includes(id)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    playBalloonPop();
    setPoppingIds((prev) => [...prev, id]);

    const nextTotal = poppedCount + 1;
    onCelebrate(ox, oy, nextTotal === total ? 96 : 30);

    window.setTimeout(() => {
      setPoppedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setPoppingIds((prev) => prev.filter((item) => item !== id));
      if (nextTotal === total) {
        playChime();
      }
    }, 220);
  };

  return (
    <div className="animate-stage-in soft-scroll flex h-full w-full flex-col items-center overflow-y-auto px-4 sm:px-8 pt-16 pb-20 sm:py-16 text-center">
      <div className="my-auto flex w-full max-w-5xl flex-col items-center">
      <p className="text-xs tracking-[0.18em] text-rose-soft/90 tabular-nums">
        {poppedCount} of {total} popped
      </p>
      <h2 className="mt-2 font-serif text-[clamp(2rem,4.5vw,3.4rem)] font-medium leading-tight text-white">
        {allPopped ? 'Every secret note is yours' : 'Pop all the balloons'}
      </h2>

      {/* Balloons Grid */}
      <div className="mt-6 sm:mt-8 grid w-full max-w-5xl grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5 items-center">
        {config.balloons.map((balloon, idx) => {
          const isPopped = poppedIds.includes(balloon.id);
          const isPopping = poppingIds.includes(balloon.id);
          const swayStyle = {
            '--sway-dur': `${4 + (idx % 3) * 0.65}s`,
            '--sway-delay': `${idx * 0.3}s`,
          } as CSSProperties;

          return (
            <div
              key={balloon.id}
              className="flex min-h-[160px] sm:min-h-[210px] items-center justify-center"
            >
              {!isPopped ? (
                <button
                  type="button"
                  onClick={(e) => popOne(balloon.id, e)}
                  aria-label={`Pop balloon ${idx + 1}`}
                  style={swayStyle}
                  className={`group flex flex-col items-center rounded-2xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft cursor-pointer ${
                    isPopping ? 'animate-pop' : 'animate-balloon'
                  }`}
                >
                  <svg
                    viewBox="0 0 110 175"
                    className="h-36 w-24 sm:h-44 sm:w-28 transition-transform duration-150 group-hover:scale-105 group-active:scale-95 drop-shadow-[0_14px_26px_rgba(232,76,124,0.35)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M55 114 C 46 134, 62 148, 53 171"
                      fill="none"
                      stroke="rgba(255,228,236,0.55)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M55 8 C 82 8, 99 30, 99 58 C 99 88, 76 106, 55 112 C 34 106, 11 88, 11 58 C 11 30, 28 8, 55 8 Z"
                      fill={balloon.color}
                    />
                    <ellipse
                      cx="36"
                      cy="38"
                      rx="9"
                      ry="18"
                      transform="rotate(20 36 38)"
                      fill="rgba(255,255,255,0.22)"
                    />
                    <path d="M51 111 L59 111 L56 118 L54 118 Z" fill={balloon.color} />
                    <text
                      x="55"
                      y="64"
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.92)"
                      fontSize="18"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      fontWeight="600"
                    >
                      0{indexLabel(idx)}
                    </text>
                  </svg>
                  <span className="text-[11px] text-white/60 group-hover:text-white transition-colors">
                    Tap me
                  </span>
                </button>
              ) : (
                <div className="animate-stage-in flex min-h-[145px] sm:min-h-[175px] w-full flex-col justify-center rounded-2xl border border-rose-soft/30 bg-white/10 p-3.5 sm:p-4 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.25)]">
                  <p className="font-serif text-[16px] sm:text-[18px] leading-snug text-white">
                    “{balloon.note}”
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bonus message + CTA once all popped */}
      <div className="mt-7 sm:mt-8 min-h-[72px] flex flex-col items-center justify-center">
        {allPopped ? (
          <div className="animate-stage-in flex flex-col items-center gap-5">
            <p className="max-w-lg font-serif text-lg sm:text-xl italic text-[#ffd98e]">
              {config.bonusBalloonNote}
            </p>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Choose Your Cake</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-white/55">
            Tap every floating balloon to unlock the cake surprise
          </p>
        )}
      </div>
      </div>
    </div>
  );
}

function indexLabel(i: number) {
  return i + 1;
}
