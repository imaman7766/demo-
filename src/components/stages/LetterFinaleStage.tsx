import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { SurpriseConfig } from '../../types/surprise';

interface LetterFinaleStageProps {
  config: SurpriseConfig;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onReplay: () => void;
}

export function LetterFinaleStage({
  config,
  onCelebrate,
  onReplay,
}: LetterFinaleStageProps) {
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
      // Gentle natural handwriting pace (~2 chars per tick at 38ms)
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
    onCelebrate(0.5, 0.45, 90);
    window.setTimeout(() => onCelebrate(0.25, 0.35, 50), 260);
    window.setTimeout(() => onCelebrate(0.75, 0.35, 50), 460);
  };

  const skipTyping = () => {
    setVisibleChars(totalChars);
    setTypingDone(true);
  };

  const celebrateAgain = () => {
    playChime();
    onCelebrate(0.5, 0.42, 100);
    window.setTimeout(() => onCelebrate(0.2, 0.5, 45), 180);
    window.setTimeout(() => onCelebrate(0.8, 0.5, 45), 320);
  };

  return (
    <div className="animate-stage-in flex h-full w-full flex-col items-center justify-center px-5 sm:px-8 py-14 text-center">
      {!opened ? (
        <>
          <p className="text-xs tracking-[0.18em] text-rose-soft/90">
            One last thing
          </p>
          <h2 className="mt-2 font-serif text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-tight text-white">
            A sealed letter for you
          </h2>

          {/* Glowing Midnight Envelope */}
          <button
            type="button"
            onClick={openEnvelope}
            aria-label="Break wax seal and open letter"
            className="group relative mt-9 block w-full max-w-md overflow-hidden rounded-2xl border border-rose-soft/30 bg-[#f6e4e1] aspect-[16/10] shadow-[0_28px_80px_rgba(232,76,124,0.34)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-warm cursor-pointer"
          >
            <svg
              viewBox="0 0 500 310"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polygon points="0,310 250,155 500,310" fill="#ebd3cf" />
              <polygon points="0,0 250,155 0,310" fill="#f1ddd9" />
              <polygon points="500,0 250,155 500,310" fill="#e7cbc6" />
              <polygon
                points="0,0 250,178 500,0"
                fill="#faeae7"
                stroke="rgba(42,20,25,0.08)"
                strokeWidth="1.5"
              />
            </svg>

            <span className="absolute left-6 top-5 font-serif text-sm italic text-[#6b424c]">
              To {config.recipientName}
            </span>

            <span className="animate-heartbeat absolute left-1/2 top-[56%] flex h-16 w-16 sm:h-[74px] sm:w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#e84c7c] via-[#b8254a] to-[#75102b] text-[#fff3f6] shadow-[0_12px_28px_rgba(184,37,74,0.52)] ring-4 ring-[#e84c7c]/25 transition-transform duration-200 group-hover:scale-110">
              <span className="font-serif text-3xl font-medium">{initial}</span>
            </span>

            <span className="absolute inset-x-0 bottom-5 text-center text-xs font-medium text-[#70444e]">
              Tap the seal to open
            </span>
          </button>
        </>
      ) : (
        <div className="animate-letter-open flex w-full max-w-xl flex-col items-center max-h-[82dvh]">
          {/* Animated Parchment Letter */}
          <article
            ref={sheetRef}
            className="letter-sheet soft-scroll w-full overflow-y-auto rounded-3xl px-7 py-8 sm:px-11 sm:py-10 text-left shadow-[0_28px_80px_rgba(232,76,124,0.3)] border border-white/60 min-h-[260px]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#2b121b]/10 pb-4 text-xs text-[#7a545d]">
              <span>{config.letterDateLabel}</span>
              {!typingDone ? (
                <button
                  type="button"
                  onClick={skipTyping}
                  className="text-xs font-medium text-[#b8254a] underline underline-offset-4 hover:text-[#8f1837] cursor-pointer"
                >
                  Show full letter
                </button>
              ) : (
                <span>For {config.recipientName}</span>
              )}
            </div>

            <p className="animate-stage-in mt-6 font-serif text-2xl sm:text-3xl font-medium text-[#2b121b]">
              {config.letterSalutation}
            </p>

            <div className="mt-4 space-y-4 font-serif text-lg sm:text-[20px] leading-[1.68] text-[#3a1d26]">
              {typedParagraphs.map((paragraph, idx) => {
                const isLast = idx === typedParagraphs.length - 1;
                return (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                    {isLast && !typingDone && (
                      <span
                        aria-hidden="true"
                        className="animate-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.15em] rounded-full bg-[#b8254a]"
                      />
                    )}
                  </p>
                );
              })}
            </div>

            <div
              className={`mt-8 pt-2 transition-all duration-700 ${
                typingDone
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-3 pointer-events-none'
              }`}
            >
              <p className="font-serif text-lg italic text-[#7a545d]">
                {config.letterSignOff}
              </p>
              <p className="font-serif text-3xl font-medium text-[#b8254a]">
                {config.senderName}
              </p>
            </div>
          </article>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={celebrateAgain}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-7 py-2.5 text-sm font-medium text-white shadow-[0_12px_34px_rgba(232,76,124,0.42)] transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
              <span>Celebrate Again</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay Surprise</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
