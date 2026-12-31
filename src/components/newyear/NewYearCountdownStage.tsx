import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { playCountdownTick, playFireworkPop } from '../../lib/audio';
import { NewYearConfig, NewYearPov } from '../../types/newyear';

interface NewYearCountdownStageProps {
  config: NewYearConfig;
  pov: NewYearPov;
  previewRequested?: boolean;
  onPreviewConsumed?: () => void;
  isUnlocked: boolean;
  onUnlock: () => void;
  onChangePov: (pov: NewYearPov) => void;
  onStartMusic: () => void;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onFinaleChange: (finale: boolean) => void;
  onNext: () => void;
}

function getTimeLeft(targetYear: number) {
  const target = new Date(targetYear, 0, 1, 0, 0, 0).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    diff,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

function getRollProgress(diffMs: number, rolled: boolean): number {
  if (rolled || diffMs <= 0) return 1;
  const dayMs = 24 * 60 * 60 * 1000;
  const raw = 1 - Math.min(diffMs, dayMs) / dayMs; // 0 at 24h left, 1 at midnight
  // Starts at 0.16 so 100% of 6 stays bright & clear while ~30% of 7 peeks unmistakably from above,
  // progressing smoothly toward 0.94 right before midnight
  return Math.max(0.16, Math.min(0.94, 0.16 + Math.pow(raw, 2.0) * 0.78));
}

interface RollingYearProps {
  fromYear: string;
  toYear: string;
  /** Target live progress: 0 = pure fromYear, ~0.18 = full 6 + 7 peeking clearly above, 1 = pure toYear */
  progress: number;
  isFinalSnap: boolean;
}

/** Mechanical watch drum: animates smoothly on load from 0 (2026) to target progress and HOLDS steady there.
 *  At midnight (isFinalSnap), finishes rolling 6 completely down & locks 7 dead-center (2027). */
function RollingYear({ fromYear, toYear, progress, isFinalSnap }: RollingYearProps) {
  const fromDigits = fromYear.padStart(4, '0').split('');
  const toDigits = toYear.padStart(4, '0').split('');
  const [introReady, setIntroReady] = useState(isFinalSnap);

  useEffect(() => {
    if (isFinalSnap) {
      setIntroReady(true);
      return;
    }
    let rafId = 0;
    const timerId = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => setIntroReady(true));
    }, 450);
    return () => {
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(rafId);
    };
  }, [isFinalSnap]);

  const clamped = introReady ? Math.max(0, Math.min(1, progress)) : 0;
  const drumStepEm = 0.98;
  const transitionMs = isFinalSnap ? 2400 : 3400;
  const easeCurve = 'cubic-bezier(0.16, 1, 0.3, 1)';
  let changingOrder = 0;

  return (
    <h1
      aria-label={progress >= 1 ? `Happy New Year ${toYear}` : `${fromYear} transitioning into ${toYear}`}
      className="font-gala mt-2 inline-flex items-center justify-center text-[clamp(4.1rem,15.5vw,8.4rem)] font-semibold leading-none tracking-[0.06em] tabular-nums select-none"
    >
      {fromDigits.map((oldChar, i) => {
        const newChar = toDigits[i] ?? oldChar;
        if (oldChar === newChar) {
          return (
            <span
              key={i}
              className="gold-foil-text inline-flex h-[1.36em] items-center justify-center leading-none"
            >
              {oldChar}
            </span>
          );
        }

        const delayMs = isFinalSnap ? changingOrder * 180 : 0;
        changingOrder += 1;

        const outY = clamped >= 1 ? 1.24 : clamped * drumStepEm;
        const inY = clamped >= 1 ? 0 : (clamped - 1.06) * drumStepEm;
        const outOpacity = clamped >= 1 ? 0 : Math.max(0.45, 1 - clamped * 0.35);
        const inOpacity = clamped >= 1 ? 1 : Math.min(1, 0.7 + clamped * 0.3);

        return (
          <span
            key={i}
            className="relative inline-flex h-[1.36em] items-center justify-center overflow-hidden px-[0.03em] leading-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_4%,black_96%,transparent_100%)]"
          >
            {/* Invisible spacer keeps exact serif width matching 202 */}
            <span className="invisible inline-block leading-none" aria-hidden="true">
              {progress >= 1 ? newChar : oldChar}
            </span>

            {/* Outgoing digit (6) smoothly sliding DOWN on load, holding steady, exiting at midnight */}
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(0, ${outY.toFixed(3)}em, 0)`,
                opacity: outOpacity,
                transition: `transform ${transitionMs}ms ${easeCurve} ${delayMs}ms, opacity ${transitionMs}ms ease-out ${delayMs}ms`,
              }}
              className="gold-foil-text absolute inset-0 flex items-center justify-center leading-none will-change-transform"
            >
              {oldChar}
            </span>

            {/* Incoming digit (7) smoothly descending IN from top on load, holding steady, locking center at midnight */}
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(0, ${inY.toFixed(3)}em, 0)`,
                opacity: inOpacity,
                transition: `transform ${transitionMs}ms ${easeCurve} ${delayMs}ms, opacity ${transitionMs}ms ease-out ${delayMs}ms`,
              }}
              className="gold-foil-text absolute inset-0 flex items-center justify-center leading-none will-change-transform"
            >
              {newChar}
            </span>
          </span>
        );
      })}
    </h1>
  );
}

export function NewYearCountdownStage({
  config,
  pov,
  previewRequested = false,
  onPreviewConsumed,
  isUnlocked,
  onUnlock,
  onChangePov,
  onStartMusic,
  onCelebrate,
  onFinaleChange,
  onNext,
}: NewYearCountdownStageProps) {
  const targetYear = Number(config.year) || new Date().getFullYear() + 1;
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetYear));
  const [counting, setCounting] = useState<number | null>(null);
  const [revealing, setRevealing] = useState(isUnlocked);
  const [yearRolled, setYearRolled] = useState(isUnlocked);
  const [rangIn, setRangIn] = useState(isUnlocked);
  const timersRef = useRef<number[]>([]);
  const autoTriggeredRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Re-sync when targetYear changes in editor
  useEffect(() => {
    const next = getTimeLeft(targetYear);
    setTimeLeft(next);
    autoTriggeredRef.current = false;
  }, [targetYear]);

  const startCountdown = () => {
    if (counting !== null) return;
    clearTimers();
    onStartMusic();
    setRevealing(false);
    setYearRolled(false);
    setRangIn(false);
    setCounting(3);
    playCountdownTick(false, 3);

    timersRef.current.push(
      window.setTimeout(() => {
        setCounting(2);
        playCountdownTick(false, 2);
      }, 950)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCounting(1);
        playCountdownTick(false, 1);
      }, 1900)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setCounting(null);
        // First mount outgoing year (2026), then trigger the smooth vertical flip (6 down, 7 in)
        setRevealing(true);
        setYearRolled(false);

        timersRef.current.push(
          window.setTimeout(() => {
            setYearRolled(true);
            setRangIn(true);
            onUnlock();
            onFinaleChange(true);
            playCountdownTick(true);
            playFireworkPop(1);
            onCelebrate(0.5, 0.36, 125);
            timersRef.current.push(
              window.setTimeout(() => onCelebrate(0.22, 0.3, 60), 220),
              window.setTimeout(() => onCelebrate(0.78, 0.3, 60), 420)
            );
          }, 180)
        );
      }, 2850)
    );
  };

  // Live ticker: automatically launches 3-2-1 roll the moment the real clock hits midnight!
  useEffect(() => {
    const initialDiff = getTimeLeft(targetYear).diff;
    const id = window.setInterval(() => {
      const next = getTimeLeft(targetYear);
      setTimeLeft(next);
      // Only auto-trigger if the viewer actually watched the timer reach 0 from > 0
      if (
        initialDiff > 0 &&
        next.diff <= 0 &&
        !autoTriggeredRef.current &&
        !rangIn &&
        !revealing &&
        counting === null
      ) {
        autoTriggeredRef.current = true;
        startCountdown();
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetYear, rangIn, revealing, counting]);

  // Creator preview trigger from the Edit Drawer
  useEffect(() => {
    if (previewRequested) {
      onPreviewConsumed?.();
      startCountdown();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewRequested]);

  const midnightReached = timeLeft.diff <= 0;
  const showDays = Number(timeLeft.days) > 0;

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

            {rangIn && (
              <p className="animate-stage-in font-gala gold-foil-text mt-3 text-[clamp(1.35rem,3.6vw,2.2rem)] font-medium tracking-[0.22em] uppercase">
                Happy New Year
              </p>
            )}

            {/* Real-time clock drum: 6 slides down & 7 descends in as time passes, snapping to 2027 at 12:00 AM */}
            <RollingYear
              fromYear={config.previousYear}
              toYear={config.year}
              progress={getRollProgress(timeLeft.diff, yearRolled)}
              isFinalSnap={yearRolled}
            />

            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-[#e8decb]/82">
              {rangIn
                ? config.rangInLine
                : midnightReached
                ? `It is midnight. Tap below to roll into ${config.year} and open your wish.`
                : config.heroSubtitle}
            </p>

            {!rangIn && !revealing && !midnightReached && (
              <div
                className={`mt-8 grid gap-3 sm:gap-4 w-full ${
                  showDays
                    ? 'grid-cols-4 max-w-md'
                    : 'grid-cols-3 max-w-sm'
                }`}
              >
                {[
                  ...(showDays ? [{ label: 'Days', value: timeLeft.days }] : []),
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Minutes', value: timeLeft.minutes },
                  { label: 'Seconds', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl border border-[#f2ce7e]/30 bg-[#14100b]/70 px-2.5 sm:px-3 py-4 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                  >
                    <p className="font-gala text-2xl sm:text-4xl font-semibold text-[#fce7b2] tabular-nums">
                      {unit.value}
                    </p>
                    <p className="mt-1 text-[10px] sm:text-[11px] tracking-[0.14em] text-[#c7b9a1]">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-9">
              {rangIn ? (
                <button
                  type="button"
                  onClick={onNext}
                  className="animate-stage-in inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-9 py-3.5 text-sm sm:text-base font-semibold text-[#161108] shadow-[0_16px_48px_rgba(229,169,72,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <span>Say Goodbye to {config.previousYear}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : midnightReached ? (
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
                  disabled
                  className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full border border-[#f2ce7e]/30 bg-[#14100b]/70 px-7 py-3 text-xs sm:text-sm font-medium text-[#e8decb]/75 backdrop-blur-md cursor-not-allowed whitespace-nowrap"
                >
                  <Lock className="h-4 w-4 text-[#f2ce7e]" aria-hidden="true" />
                  <span>Opens at 12:00 AM · Jan 1, {config.year}</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
