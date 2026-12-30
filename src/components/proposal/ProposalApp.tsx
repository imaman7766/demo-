import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DEFAULT_PROPOSAL } from '../../data/defaultProposal';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';
import { ProposalFlipCardsStage } from './ProposalFlipCardsStage';
import { ProposalLanternWishStage } from './ProposalLanternWishStage';
import { ProposalLetterStage } from './ProposalLetterStage';
import { ProposalLockStage } from './ProposalLockStage';
import { ProposalQuestionStage } from './ProposalQuestionStage';
import { ProposalQuizStage } from './ProposalQuizStage';
import { ProposalScratchStage } from './ProposalScratchStage';
import { ProposalYesStage } from './ProposalYesStage';

interface ProposalAppProps {
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onStartMusic: () => void;
  onBoostSky?: (boosted: boolean) => void;
}

const TOTAL_PROPOSAL_STEPS = 8;

export function ProposalApp({
  onCelebrate,
  onStartMusic,
  onBoostSky,
}: ProposalAppProps) {
  const [config] = useState<ProposalConfig>(DEFAULT_PROPOSAL);
  const [isUnlocked, setIsUnlocked] = useState(!config.lockEnabled);
  const [step, setStep] = useState(0);

  const handleUnlock = () => {
    setIsUnlocked(true);
    setStep(0);
    onStartMusic();
    onCelebrate(0.5, 0.4, 58);
  };

  const handleStart = () => {
    onStartMusic();
    playChime();
    onCelebrate(0.5, 0.45, 42);
    setStep(1);
  };

  const handleYes = () => {
    onBoostSky?.(true);
    onCelebrate(0.5, 0.42, 118);
    window.setTimeout(() => onCelebrate(0.2, 0.35, 58), 220);
    window.setTimeout(() => onCelebrate(0.8, 0.35, 58), 420);
    setStep(6);
  };

  const handleReplay = () => {
    onBoostSky?.(false);
    setStep(0);
    if (config.lockEnabled) {
      setIsUnlocked(false);
    }
  };

  const handleSelectStep = (idx: number) => {
    onBoostSky?.(idx >= 6);
    setStep(idx);
  };

  const locked = config.lockEnabled && !isUnlocked;

  return (
    <div className="theme-proposal relative z-10 h-full w-full text-[#fdf6e9]">
      <main className="relative z-10 h-full w-full">
        {locked ? (
          <ProposalLockStage config={config} onUnlock={handleUnlock} />
        ) : step === 0 ? (
          <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-6 pt-20 pb-24 text-center">
            <div className="my-auto flex w-full max-w-xl flex-col items-center">
              <div className="animate-halo-pulse mb-7 flex h-20 w-20 items-center justify-center rounded-full border border-[#f5c56b]/50 bg-[#0b1633]/65 shadow-[0_0_54px_rgba(245,184,83,0.38)] backdrop-blur-md">
                <Sparkles className="h-8 w-8 text-[#ffd98e]" aria-hidden="true" />
              </div>

              <p className="text-xs tracking-[0.26em] text-[#ffd98e]/90">
                For {config.recipientName}
              </p>

              <h1 className="font-editorial mt-4 text-[clamp(2.55rem,5.9vw,4.55rem)] font-medium leading-[1.06] tracking-tight text-[#fffaf0]">
                I saved a quiet sky{' '}
                <span className="italic text-[#ffd98e]">just for you</span>
              </h1>

              <p className="mt-5 max-w-md text-sm sm:text-base leading-relaxed text-[#c9d4ee]/82">
                {config.greetingLine}
              </p>

              <button
                type="button"
                onClick={handleStart}
                className="mt-9 inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-9 py-3.5 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_44px_rgba(245,184,83,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <span>Begin</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="font-editorial mt-7 text-sm italic text-[#b8c6e6]/75">
                From {config.senderName}
              </p>
            </div>
          </div>
        ) : step === 1 ? (
          <ProposalQuizStage
            config={config}
            onCelebrate={onCelebrate}
            onNext={() => setStep(2)}
          />
        ) : step === 2 ? (
          <ProposalFlipCardsStage
            config={config}
            onCelebrate={onCelebrate}
            onNext={() => setStep(3)}
          />
        ) : step === 3 ? (
          <ProposalScratchStage
            recipientName={config.recipientName}
            onCelebrate={onCelebrate}
            onNext={() => setStep(4)}
          />
        ) : step === 4 ? (
          <ProposalLanternWishStage
            onCelebrate={onCelebrate}
            onNext={() => setStep(5)}
          />
        ) : step === 5 ? (
          <ProposalQuestionStage config={config} onYes={handleYes} />
        ) : step === 6 ? (
          <ProposalYesStage config={config} onNext={() => setStep(7)} />
        ) : (
          <ProposalLetterStage
            config={config}
            onCelebrate={onCelebrate}
            onReplay={handleReplay}
          />
        )}
      </main>

      {/* Bottom glowing lantern-gold step bar */}
      {!locked && (
        <nav
          aria-label="Proposal steps"
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#f5c56b]/25 bg-[#071026]/55 px-3.5 py-2 backdrop-blur-md"
        >
          {Array.from({ length: TOTAL_PROPOSAL_STEPS }, (_, i) => {
            const active = i === step;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectStep(i)}
                aria-label={`Go to step ${i + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-6 bg-[#ffd98e] shadow-[0_0_12px_rgba(255,217,142,0.9)]'
                    : i < step
                    ? 'w-2 bg-[#f5c56b]/55 hover:bg-[#ffd98e]'
                    : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </nav>
      )}
    </div>
  );
}
