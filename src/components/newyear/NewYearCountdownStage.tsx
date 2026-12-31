import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { playCountdownTick, playFireworkPop } from '../../lib/audio';
import { NewYearConfig, NewYearPov } from '../../types/newyear';

interface NewYearCountdownStageProps {
  config: NewYearConfig;
  pov: NewYearPov;
  onChangePov: (pov: NewYearPov) => void;
  onStartMusic: () => void;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onFinaleChange: (finale: boolean) => void;
  onNext: () => void;
}

function getTimeLeft(targetYear: number) {
  const target = new Date(targetYear, 0, 1, 0, 0, 0).getTime();
  const diff = Math.max(0, target - Date.now());
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    diff,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function NewYearCountdownStage({
  config,
  pov,
  onChangePov,
  onStartMusic,
  onCelebrate,
  onFinaleChange,
  onNext,
}: NewYearCountdownStageProps) {
  const targetYear = Number(config.year) || 2027;
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetYear));
  const [counting, setCounting] = useState<number | null>(null);
  const [rangIn, setRangIn] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getTimeLeft(targetYear));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetYear]);

  const startCountdown = () => {
    onStartMusic();
    setCounting(3);
    playCountdownTick(false, 3);

    window.setTimeout(() => {
      setCounting(2);
      playCountdownTick(false, 2);
    }, 950);

    window.setTimeout(() => {
      setCounting(1);
      playCountdownTick(false, 1);
    }, 1900);

    window.setTimeout(() => {
      setCounting(null);
      setRangIn(true);
      onFinaleChange(true);
      playCountdownTick(true);
      playFireworkPop();
      onCelebrate(0.5, 0.38, 120);
      window.setTimeout(() => onCelebrate(0.22, 0.3, 60), 220);
      window.setTimeout(() => onCelebrate(0.78, 0.3, 60), 420);
    }, 2850);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-2xl flex-col items-center">
        {counting !== null ? (
          <div key={counting} className="animate-countdown-pop flex flex-col items-center">
            <p className="text-xs tracking-[0.28em] text-[#f2ce7e]">
              Almost Midnight
            </p>
            <span className="font-gala gold-foil-text mt-2 text-[clamp(7rem,26vw,14rem)] font-semibold leading-none tabular-nums">
              {counting}
            </span>
          </div>
        ) : (
          <>
            {/* Discreet POV selector: share with anyone OR romantic partner */}
            <div
              role="group"
              aria-label="Select who this New Year wish is for"
              className="mb-5 inline-flex items-center gap-0.5 rounded-full border border-[#f2ce7e]/25 bg-[#120e0a]/65 p-1 backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => onChangePov('everyone')}
                aria-pressed={pov === 'everyone'}
                className={`min-h-[30px] rounded-full px-3.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  pov === 'everyone'
                    ? 'bg-[#f2ce7e]/22 font-semibold text-[#fce7b2]'
                    : 'text-[#c7b9a1] hover:text-white'
                }`}
              >
                For Everyone
              </button>
              <button
                type="button"
                onClick={() => onChangePov('partner')}
                aria-pressed={pov === 'partner'}
                className={`min-h-[30px] rounded-full px-3.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  pov === 'partner'
                    ? 'bg-[#f2ce7e]/22 font-semibold text-[#fce7b2]'
                    : 'text-[#c7b9a1] hover:text-white'
                }`}
              >
                For Partner
              </button>
            </div>

            <p className="text-xs sm:text-sm tracking-[0.26em] text-[#f2ce7e]/90">
              {config.eyebrow}
            </p>

            <h1 className="font-gala gold-foil-text mt-3 text-[clamp(3.6rem,12vw,7.4rem)] font-semibold leading-none tracking-[0.06em] tabular-nums">
              {rangIn ? `Happy ${config.year}` : config.year}
            </h1>

            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-[#e8decb]/80">
              {rangIn ? config.rangInLine : config.heroSubtitle}
            </p>

            {!rangIn && (
              <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-sm">
                {[
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Minutes', value: timeLeft.minutes },
                  { label: 'Seconds', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl border border-[#f2ce7e]/30 bg-[#14100b]/70 px-3 py-4 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                  >
                    <p className="font-gala text-2xl sm:text-4xl font-semibold text-[#fce7b2] tabular-nums">
                      {unit.value}
                    </p>
                    <p className="mt-1 text-[11px] tracking-[0.16em] text-[#c7b9a1]">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-9">
              {!rangIn ? (
                <button
                  type="button"
                  onClick={startCountdown}
                  className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-9 py-3.5 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_16px_48px_rgba(229,169,72,0.42)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Ring In {config.year}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNext}
                  className="animate-stage-in inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-9 py-3.5 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_16px_48px_rgba(229,169,72,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <span>Say Goodbye to {config.previousYear}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
