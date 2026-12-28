import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Scissors, Wind } from 'lucide-react';
import { CAKE_OPTIONS } from '../../data/defaultSurprise';
import { playCandleBlow, playChime } from '../../lib/audio';
import { CakeFlavorId, SurpriseConfig } from '../../types/surprise';
import { ResilientImage } from '../ResilientImage';

interface CakeCandleStageProps {
  config: SurpriseConfig;
  selectedFlavor: CakeFlavorId;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

// Percentage coordinates anchored directly onto each cake photo's top frosting surface
const CAKE_CANDLE_ANCHOR: Record<CakeFlavorId, { top: string; left: string }> = {
  'velvet-rose': { top: '36%', left: '49%' },
  'dark-truffle': { top: '38%', left: '50%' },
  'vanilla-berry': { top: '42%', left: '49%' },
};

export function CakeCandleStage({
  config,
  selectedFlavor,
  onCelebrate,
  onNext,
}: CakeCandleStageProps) {
  const digits = useMemo(() => {
    const clean = (config.birthdayAge || '18').replace(/[^0-9]/g, '').slice(0, 3);
    return (clean || '18').split('');
  }, [config.birthdayAge]);

  const [lit, setLit] = useState<boolean[]>(() => digits.map(() => true));
  const [smokeKeys, setSmokeKeys] = useState<number[]>(() => digits.map(() => 0));
  const [sliced, setSliced] = useState(false);

  useEffect(() => {
    setLit(digits.map(() => true));
    setSmokeKeys(digits.map(() => 0));
    setSliced(false);
  }, [digits.join('')]);

  const cake = CAKE_OPTIONS.find((c) => c.id === selectedFlavor) || CAKE_OPTIONS[0];
  const anchor = CAKE_CANDLE_ANCHOR[cake.id];
  const litCount = lit.filter(Boolean).length;
  const allOut = litCount === 0;

  const blowOne = (idx: number) => {
    if (!lit[idx]) return;
    playCandleBlow();
    setLit((prev) => {
      const next = [...prev];
      next[idx] = false;
      if (next.every((v) => !v)) {
        window.setTimeout(() => {
          playChime();
          onCelebrate(0.5, 0.42, 95);
        }, 180);
      }
      return next;
    });
    setSmokeKeys((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] || 0) + 1;
      return next;
    });
  };

  const blowAll = () => {
    if (allOut) return;
    playCandleBlow();
    setLit(digits.map(() => false));
    setSmokeKeys((prev) => prev.map((k) => k + 1));
    window.setTimeout(() => {
      playChime();
      onCelebrate(0.5, 0.4, 110);
    }, 200);
  };

  const cutCake = () => {
    setSliced(true);
    playChime();
    onCelebrate(0.5, 0.48, 85);
  };

  const ageLabel = digits.join('');
  const ordinalAge = formatOrdinal(Number(ageLabel));

  return (
    <div className="animate-stage-in soft-scroll flex h-full w-full flex-col items-center overflow-y-auto px-4 sm:px-8 pt-16 pb-20 sm:py-16 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <p className="text-xs tracking-[0.18em] text-[#ffd98e] tabular-nums">
          {allOut
            ? sliced
              ? `Happy ${ordinalAge}, ${config.recipientName}`
              : 'Make a wish'
            : `Turning ${ageLabel} · ${litCount} of ${digits.length} lit`}
        </p>

        <h2 className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,3.25rem)] font-medium leading-tight text-white">
          {allOut
            ? sliced
              ? 'May every wish come true'
              : config.candleWishTitle
            : 'Tap each flame or blow them out'}
        </h2>

        {/* Centered glowing cake stage — aspect-[4/3] ensures candle base stays locked to frosting on every device */}
        <div className="relative mt-6 w-full max-w-[360px] sm:max-w-[490px] overflow-hidden rounded-3xl border border-rose-soft/30 bg-black/30 shadow-[0_24px_70px_rgba(232,76,124,0.28)] aspect-[4/3]">
          <ResilientImage
            src={cake.image}
            alt={`${cake.name} birthday cake with number ${ageLabel} candles`}
            className={`h-full w-full object-cover transition-transform duration-700 ${
              sliced ? 'scale-105' : 'scale-100'
            }`}
            fallbackTitle={cake.name}
          />

          {/* Soft atmospheric scrim behind top edge so flames glow warmly */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[50%] bg-gradient-to-b from-black/35 via-black/12 to-transparent" />

          {/* Warm ambient candlelight cast down onto frosting when lit */}
          {litCount > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-700"
              style={{
                left: anchor.left,
                top: `calc(${anchor.top} - 14%)`,
                width: '58%',
                height: '44%',
                background:
                  'radial-gradient(circle, rgba(255,214,130,0.42) 0%, rgba(255,158,92,0.18) 45%, transparent 72%)',
                opacity: litCount / digits.length,
              }}
            />
          )}

          {/* Realistic Metallic Gold/Rose Number Candles firmly planted on cake frosting */}
          <div
            aria-label={`Birthday number ${ageLabel} candles`}
            className="absolute z-10 flex items-end justify-center gap-0.5 sm:gap-1"
            style={{
              left: anchor.left,
              top: anchor.top,
              transform: 'translate(-50%, -100%)',
            }}
          >
            {/* Soft contact shadow on frosting surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-1/2 h-2.5 w-[112%] -translate-x-1/2 rounded-full bg-black/45 blur-[4px]"
            />

            {digits.map((digit, idx) => {
              const isLit = lit[idx] ?? false;
              const smokeKey = smokeKeys[idx] ?? 0;

              return (
                <button
                  key={`${digit}-${idx}`}
                  type="button"
                  onClick={() => blowOne(idx)}
                  disabled={!isLit}
                  aria-label={
                    isLit
                      ? `Blow out number ${digit} candle`
                      : `Number ${digit} candle is blown out`
                  }
                  className={`group relative flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-warm rounded-lg ${
                    isLit ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {/* Realistic layered glowing flame directly on top of wick */}
                  {isLit && (
                    <span
                      aria-hidden="true"
                      className="animate-flame absolute left-1/2 -top-6 sm:-top-7 flex flex-col items-center justify-end"
                      style={{ animationDelay: `${idx * 0.22}s` }}
                    >
                      {/* Outer warm orange glow halo */}
                      <span className="h-6 w-3.5 sm:h-7 sm:w-4 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-white shadow-[0_0_24px_rgba(255,196,86,0.98),0_0_48px_rgba(255,140,60,0.65)]" />
                      {/* Inner bright core */}
                      <span className="absolute bottom-1 h-2.5 w-1.5 rounded-full bg-white/95" />
                    </span>
                  )}

                  {/* Rising smoke wisp after blowing out */}
                  {!isLit && smokeKey > 0 && (
                    <span
                      key={smokeKey}
                      aria-hidden="true"
                      className="animate-smoke pointer-events-none absolute left-1/2 -top-3 h-3.5 w-3.5 rounded-full bg-white/80 blur-[3px]"
                    />
                  )}

                  {/* Tiny dark wick */}
                  <span
                    aria-hidden="true"
                    className={`h-2 w-[2px] rounded-full ${
                      isLit ? 'bg-[#2a1710]' : 'bg-[#66524b]'
                    }`}
                  />

                  {/* Metallic 3D-shaded SVG Number Wax Candle */}
                  <svg
                    viewBox="0 0 64 88"
                    className="h-14 w-10 sm:h-20 sm:w-14 -mt-0.5 drop-shadow-[0_6px_10px_rgba(20,8,14,0.48)] transition-transform duration-150 group-hover:scale-105"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`wax-gold-${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fff4d6" />
                        <stop offset="32%" stopColor="#f0bd65" />
                        <stop offset="68%" stopColor="#c48134" />
                        <stop offset="100%" stopColor="#f6d591" />
                      </linearGradient>
                    </defs>

                    {/* White/cream skewer stick inserted into cake frosting */}
                    <rect
                      x="29.5"
                      y="68"
                      width="5"
                      height="20"
                      rx="2"
                      fill="#f5ebe1"
                      opacity="0.92"
                    />

                    {/* Thick back bevel for real 3D wax depth */}
                    <text
                      x="33.5"
                      y="66.5"
                      textAnchor="middle"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontWeight="800"
                      fontSize="74"
                      fill="#7c471b"
                    >
                      {digit}
                    </text>

                    {/* Outer wax contour */}
                    <text
                      x="31"
                      y="64"
                      textAnchor="middle"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontWeight="800"
                      fontSize="74"
                      fill={`url(#wax-gold-${idx})`}
                      stroke="#fff8e8"
                      strokeWidth="1.6"
                    >
                      {digit}
                    </text>
                  </svg>
                </button>
              );
            })}
          </div>

          {/* Sliced celebratory message */}
          {sliced && (
            <div className="animate-stage-in absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/48 to-transparent px-5 pt-12 pb-4 sm:pb-5 text-white">
              <p className="font-serif text-lg sm:text-xl italic text-[#ffd98e]">
                {cake.wishLine}
              </p>
            </div>
          )}
        </div>

        {allOut && !sliced && (
          <p className="mt-5 max-w-md text-sm text-white/75 leading-relaxed">
            {config.candleWishMessage}
          </p>
        )}

        {/* Primary Action */}
        <div className="mt-6 sm:mt-7 flex w-full sm:w-auto items-center justify-center">
          {!allOut ? (
            <button
              type="button"
              onClick={blowAll}
              className="inline-flex min-h-[50px] sm:min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#f6c97a] to-[#e69d52] px-8 py-3 text-sm sm:text-base font-semibold text-[#2a1419] shadow-[0_12px_38px_rgba(246,201,122,0.42)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
              <span>Blow Out Candles</span>
            </button>
          ) : !sliced ? (
            <button
              type="button"
              onClick={cutCake}
              className="inline-flex min-h-[50px] sm:min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              <span>Cut the Cake</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[50px] sm:min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>See Our Memories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function formatOrdinal(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return `${num}`;
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1:
      return `${num}st`;
    case 2:
      return `${num}nd`;
    case 3:
      return `${num}rd`;
    default:
      return `${num}th`;
  }
}
