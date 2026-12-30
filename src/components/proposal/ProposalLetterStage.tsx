import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';

interface ProposalLetterStageProps {
  config: ProposalConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onReplay: () => void;
}

export function ProposalLetterStage({
  config,
  onCelebrate,
  onReplay,
}: ProposalLetterStageProps) {
  const [opened, setOpened] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const sheetRef = useRef<HTMLElement | null>(null);

  const initial = (config.recipientName || 'A').trim().charAt(0).toUpperCase();
  const fullBody = useMemo(() => config.letterBody.trim(), [config.letterBody]);
  const totalChars = fullBody.length;

  useEffect(() => {
    if (!opened) {
      setVisibleChars(0);
      setTypingDone(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || totalChars === 0) {
      setVisibleChars(totalChars);
      setTypingDone(true);
      return;
    }

    let current = 0;
    const timer = window.setInterval(() => {
      const nextChar = fullBody[current];
      const step = nextChar === '\n' || nextChar === '.' || nextChar === ',' ? 1 : 2;
      current = Math.min(totalChars, current + step);
      setVisibleChars(current);

      if (sheetRef.current) {
        sheetRef.current.scrollTop = sheetRef.current.scrollHeight;
      }

      if (current >= totalChars) {
        window.clearInterval(timer);
        setTypingDone(true);
      }
    }, 36);

    return () => window.clearInterval(timer);
  }, [opened, fullBody, totalChars]);

  const typedText = fullBody.slice(0, visibleChars);
  const typedParagraphs = typedText.split(/\n{2,}/);

  const openEnvelope = () => {
    setOpened(true);
    playChime();
    onCelebrate(0.5, 0.45, 96);
    window.setTimeout(() => onCelebrate(0.24, 0.36, 50), 240);
    window.setTimeout(() => onCelebrate(0.76, 0.36, 50), 420);
  };

  const skipTyping = () => {
    setVisibleChars(totalChars);
    setTypingDone(true);
  };

  const celebrateAgain = () => {
    playChime();
    onCelebrate(0.5, 0.42, 102);
    window.setTimeout(() => onCelebrate(0.22, 0.48, 46), 190);
    window.setTimeout(() => onCelebrate(0.78, 0.48, 46), 340);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      {!opened ? (
        <div className="my-auto flex w-full flex-col items-center">
          <p className="text-xs tracking-[0.22em] text-[#ffd98e]">
            Sealed With A Promise
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(2.2rem,5vw,3.7rem)] font-medium leading-tight text-[#fffaf0]">
            A letter <span className="italic text-[#ffd98e]">for you</span>
          </h2>

          {/* Midnight sapphire & gold foil wax-seal envelope */}
          <button
            type="button"
            onClick={openEnvelope}
            aria-label="Break gold seal and open promise letter"
            className="group relative mt-9 block w-full max-w-md overflow-hidden rounded-2xl border border-[#f5c56b]/55 bg-[#0e1b3d] aspect-[16/10] shadow-[0_28px_82px_rgba(245,184,83,0.34)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd98e] cursor-pointer"
          >
            <svg
              viewBox="0 0 500 310"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polygon points="0,310 250,158 500,310" fill="#0b1530" />
              <polygon points="0,0 250,158 0,310" fill="#101f44" />
              <polygon points="500,0 250,158 500,310" fill="#091229" />
              <polygon
                points="0,0 250,178 500,0"
                fill="#152857"
                stroke="rgba(245,197,107,0.52)"
                strokeWidth="1.8"
              />
            </svg>

            <span className="font-editorial absolute left-6 top-5 text-sm italic text-[#ffe29e]">
              To {config.recipientName}
            </span>

            {/* Glowing gold foil seal */}
            <span className="animate-heartbeat absolute left-1/2 top-[56%] flex h-16 w-16 sm:h-[74px] sm:w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#ffe8ad] via-[#eab14d] to-[#b5741d] text-[#1c1306] shadow-[0_12px_32px_rgba(245,184,83,0.62)] ring-4 ring-[#ffd98e]/30 transition-transform duration-200 group-hover:scale-110">
              <span className="font-editorial text-3xl font-semibold italic">
                {initial}
              </span>
            </span>

            <span className="absolute inset-x-0 bottom-5 text-center text-xs tracking-wide text-[#f2dfba]/85">
              Tap the gold seal to open
            </span>
          </button>
        </div>
      ) : (
        <div className="my-auto animate-letter-open flex w-full max-w-xl flex-col items-center max-h-[78dvh]">
          <article
            ref={sheetRef}
            className="proposal-letter-sheet soft-scroll-gold w-full overflow-y-auto rounded-3xl border border-[#f5c56b]/55 px-7 py-8 sm:px-11 sm:py-10 text-left shadow-[0_28px_86px_rgba(245,184,83,0.28)] min-h-[260px]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#b5873d]/30 pb-4 text-xs text-[#69553b]">
              <span>{config.letterDateLabel}</span>
              {!typingDone ? (
                <button
                  type="button"
                  onClick={skipTyping}
                  className="text-xs font-medium text-[#9e6918] underline underline-offset-4 hover:text-[#6e460c] cursor-pointer"
                >
                  Show full letter
                </button>
              ) : (
                <span>For {config.recipientName}</span>
              )}
            </div>

            <p className="font-editorial animate-stage-in mt-6 text-2xl sm:text-3xl font-medium italic text-[#141c33]">
              {config.letterSalutation}
            </p>

            <div className="font-editorial mt-4 space-y-4 text-lg sm:text-[19.5px] leading-[1.7] text-[#222c47]">
              {typedParagraphs.map((paragraph, idx) => {
                const isLast = idx === typedParagraphs.length - 1;
                return (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                    {isLast && !typingDone && (
                      <span
                        aria-hidden="true"
                        className="animate-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.14em] bg-[#b5741d]"
                      />
                    )}
                  </p>
                );
              })}
            </div>

            <div
              className={`mt-8 border-t border-[#b5873d]/25 pt-5 transition-all duration-700 ${
                typingDone
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-3 pointer-events-none'
              }`}
            >
              <p className="font-editorial text-base italic text-[#69553b]">
                {config.letterSignOff}
              </p>
              <p className="font-editorial mt-0.5 text-3xl font-medium text-[#9e6918]">
                {config.senderName}
              </p>
            </div>
          </article>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={celebrateAgain}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-7 py-2.5 text-sm font-semibold text-[#16100a] shadow-[0_12px_36px_rgba(245,184,83,0.42)] transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Heart className="h-4 w-4 fill-[#16100a]" aria-hidden="true" />
              <span>Light Up The Sky</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#f5c56b]/38 bg-[#0b1633]/70 px-6 py-2.5 text-sm font-medium text-[#fffaf0] backdrop-blur-md transition-colors hover:border-[#ffd98e] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
