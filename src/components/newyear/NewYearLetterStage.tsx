import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, RotateCcw } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { downloadNewYearCardPng } from '../../lib/newYearCard';
import { NewYearConfig } from '../../types/newyear';

interface NewYearLetterStageProps {
  config: NewYearConfig;
  wordOfYear: string;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onReplay: () => void;
}

export function NewYearLetterStage({
  config,
  wordOfYear,
  onCelebrate,
  onReplay,
}: NewYearLetterStageProps) {
  const [opened, setOpened] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const sheetRef = useRef<HTMLElement | null>(null);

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
      const ch = fullBody[current];
      const step = ch === '\n' || ch === '.' || ch === ',' ? 1 : 2;
      current = Math.min(totalChars, current + step);
      setVisibleChars(current);
      if (sheetRef.current) {
        sheetRef.current.scrollTop = sheetRef.current.scrollHeight;
      }
      if (current >= totalChars) {
        window.clearInterval(timer);
        setTypingDone(true);
      }
    }, 34);

    return () => window.clearInterval(timer);
  }, [opened, fullBody, totalChars]);

  const typedParagraphs = fullBody.slice(0, visibleChars).split(/\n{2,}/);

  const openEnvelope = () => {
    setOpened(true);
    playChime();
    onCelebrate(0.5, 0.42, 95);
    window.setTimeout(() => onCelebrate(0.24, 0.35, 48), 240);
    window.setTimeout(() => onCelebrate(0.76, 0.35, 48), 420);
  };

  const handleSaveCard = () => {
    downloadNewYearCardPng({
      recipientName: config.recipientName,
      senderName: config.senderName,
      year: config.year,
      wordOfYear,
      footerText: config.cardFooter,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      {!opened ? (
        <div className="my-auto flex w-full flex-col items-center">
          <p className="text-xs tracking-[0.24em] text-[#f2ce7e]">
            Time Capsule · {config.year}
          </p>
          <h2 className="font-gala mt-2.5 text-[clamp(2rem,4.8vw,3.4rem)] font-medium leading-tight text-[#fff8e8]">
            A note for your <span className="gold-foil-text">{config.year}</span>
          </h2>

          {/* Obsidian velvet & gold foil envelope */}
          <button
            type="button"
            onClick={openEnvelope}
            aria-label="Open gold foil New Year envelope"
            className="group relative mt-9 block w-full max-w-md overflow-hidden rounded-2xl border border-[#f2ce7e]/55 bg-[#120e0a] aspect-[16/10] shadow-[0_28px_84px_rgba(229,169,72,0.28)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
          >
            <svg
              viewBox="0 0 500 310"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polygon points="0,310 250,158 500,310" fill="#0d0a07" />
              <polygon points="0,0 250,158 0,310" fill="#17120d" />
              <polygon points="500,0 250,158 500,310" fill="#0a0806" />
              <polygon
                points="0,0 250,178 500,0"
                fill="#1f1811"
                stroke="rgba(242,206,126,0.52)"
                strokeWidth="1.8"
              />
            </svg>

            <span className="font-gala absolute left-6 top-5 text-xs tracking-widest text-[#f2ce7e]">
              {config.envelopeLabel}
            </span>

            <span className="animate-heartbeat absolute left-1/2 top-[56%] flex h-16 w-16 sm:h-[76px] sm:w-[76px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#fff0c4] via-[#e5a948] to-[#a96e1c] text-[#1a1206] shadow-[0_12px_34px_rgba(229,169,72,0.62)] ring-4 ring-[#f2ce7e]/30 transition-transform duration-200 group-hover:scale-110">
              <span className="font-gala text-sm font-bold tracking-wider">
                {config.year}
              </span>
            </span>

            <span className="absolute inset-x-0 bottom-5 text-center text-xs tracking-wide text-[#e8decb]/75">
              Tap the {config.year} seal to open
            </span>
          </button>
        </div>
      ) : (
        <div className="my-auto animate-letter-open flex w-full max-w-xl flex-col items-center max-h-[78dvh]">
          <article
            ref={sheetRef}
            className="newyear-letter-sheet soft-scroll-gold w-full overflow-y-auto rounded-3xl border border-[#f2ce7e]/45 px-7 py-8 sm:px-11 sm:py-10 text-left shadow-[0_28px_86px_rgba(229,169,72,0.24)] min-h-[260px]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#f2ce7e]/25 pb-4 text-xs text-[#cfc2ab]">
              <span>
                {config.letterDateLabel} · Word: <strong className="text-[#fce7b2]">{wordOfYear}</strong>
              </span>
              {!typingDone && (
                <button
                  type="button"
                  onClick={() => {
                    setVisibleChars(totalChars);
                    setTypingDone(true);
                  }}
                  className="text-xs font-medium text-[#fce7b2] underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Show full letter
                </button>
              )}
            </div>

            <p className="font-gala mt-6 text-xl sm:text-2xl text-[#fce7b2]">
              {config.letterSalutation}
            </p>

            <div className="mt-4 space-y-4 text-[15.5px] sm:text-base leading-[1.78] text-[#efe5d3]/92">
              {typedParagraphs.map((paragraph, idx) => {
                const isLast = idx === typedParagraphs.length - 1;
                return (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                    {isLast && !typingDone && (
                      <span
                        aria-hidden="true"
                        className="animate-caret ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] bg-[#f2ce7e]"
                      />
                    )}
                  </p>
                );
              })}
            </div>

            <div
              className={`mt-8 border-t border-[#f2ce7e]/22 pt-5 transition-all duration-700 ${
                typingDone
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-3 pointer-events-none'
              }`}
            >
              <p className="text-sm text-[#c7b9a1]">{config.letterSignOff}</p>
              <p className="font-gala mt-1 text-2xl gold-foil-text font-semibold">
                {config.pov === 'everyone' ? `Happy ${config.year}` : config.senderName}
              </p>
            </div>
          </article>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSaveCard}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#fce7b2] via-[#e5a948] to-[#c9882b] px-7 py-2.5 text-sm font-semibold text-[#161108] shadow-[0_12px_36px_rgba(229,169,72,0.4)] transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Saved {config.year} Card</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Save {config.year} Card</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#f2ce7e]/35 bg-[#14100b]/75 px-6 py-2.5 text-sm font-medium text-[#fff8e8] backdrop-blur-md transition-colors hover:border-[#fce7b2] whitespace-nowrap cursor-pointer"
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
