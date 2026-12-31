import { useEffect, useState } from 'react';
import { createNewYearDefault } from '../../data/defaultNewYear';
import { NewYearConfig, NewYearPov } from '../../types/newyear';
import { NewYearCountdownStage } from './NewYearCountdownStage';
import { NewYearEditDrawer } from './NewYearEditDrawer';
import { NewYearLetterStage } from './NewYearLetterStage';
import { NewYearMemoriesStage } from './NewYearMemoriesStage';
import { NewYearReleaseStage } from './NewYearReleaseStage';
import { NewYearToastStage } from './NewYearToastStage';

interface NewYearAppProps {
  config: NewYearConfig;
  drawerOpen: boolean;
  onChangeConfig: (next: NewYearConfig) => void;
  onCloseDrawer: () => void;
  onResetConfig: () => void;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onStartMusic: () => void;
  onFinaleChange?: (finale: boolean) => void;
}

const TOTAL_NEWYEAR_STEPS = 5;

export function NewYearApp({
  config,
  drawerOpen,
  onChangeConfig,
  onCloseDrawer,
  onResetConfig,
  onCelebrate,
  onStartMusic,
  onFinaleChange,
}: NewYearAppProps) {
  const [step, setStep] = useState(0);
  const [countdownUnlocked, setCountdownUnlocked] = useState(false);
  const [previewRequested, setPreviewRequested] = useState(false);
  const [wordOfYear, setWordOfYear] = useState(config.wordOptions[0] || 'Peace');

  const safeWord = config.wordOptions.includes(wordOfYear)
    ? wordOfYear
    : config.wordOptions[0] || 'Peace';

  const handleChangePov = (nextPov: NewYearPov) => {
    const nextConfig = createNewYearDefault(nextPov, config.year);
    onChangeConfig(nextConfig);
    setWordOfYear(nextConfig.wordOptions[0] || 'Peace');
  };

  const handleReplay = () => {
    onFinaleChange?.(false);
    setCountdownUnlocked(false);
    setStep(0);
  };

  const handlePreviewMidnight = () => {
    onCloseDrawer();
    onFinaleChange?.(false);
    setCountdownUnlocked(false);
    setStep(0);
    setPreviewRequested(true);
  };

  useEffect(() => {
    onFinaleChange?.(false);
    // Reset finale only when entering the New Year experience fresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="theme-newyear relative z-10 h-full w-full text-[#f8f2e4]">
      <main className="relative z-10 h-full w-full">
        {step === 0 && (
          <NewYearCountdownStage
            config={config}
            pov={config.pov}
            previewRequested={previewRequested}
            onPreviewConsumed={() => setPreviewRequested(false)}
            isUnlocked={countdownUnlocked}
            onUnlock={() => setCountdownUnlocked(true)}
            onChangePov={handleChangePov}
            onStartMusic={onStartMusic}
            onCelebrate={onCelebrate}
            onFinaleChange={(f) => onFinaleChange?.(f)}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <NewYearReleaseStage
            config={config}
            onCelebrate={onCelebrate}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <NewYearMemoriesStage
            config={config}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <NewYearToastStage
            config={config}
            wordOfYear={safeWord}
            onSelectWord={setWordOfYear}
            onCelebrate={onCelebrate}
            onNext={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <NewYearLetterStage
            config={config}
            wordOfYear={safeWord}
            onCelebrate={onCelebrate}
            onReplay={handleReplay}
          />
        )}
      </main>

      {/* Bottom champagne-gold progress dots (hidden until midnight countdown unlocks) */}
      {countdownUnlocked && (
        <nav
          aria-label="New Year steps"
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#f2ce7e]/25 bg-[#0c0907]/65 px-3.5 py-2 backdrop-blur-md"
        >
          {Array.from({ length: TOTAL_NEWYEAR_STEPS }, (_, i) => {
            const active = i === step;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (i > 0) onFinaleChange?.(true);
                  setStep(i);
                }}
                aria-label={`Go to step ${i + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-6 bg-[#fce7b2] shadow-[0_0_12px_rgba(252,231,178,0.85)]'
                    : i < step
                    ? 'w-2 bg-[#e5a948]/55 hover:bg-[#fce7b2]'
                    : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </nav>
      )}

      {/* Evergreen Edit & Share Drawer */}
      <NewYearEditDrawer
        open={drawerOpen}
        config={config}
        onChange={onChangeConfig}
        onClose={onCloseDrawer}
        onReset={onResetConfig}
        onPreviewUnlock={handlePreviewMidnight}
      />
    </div>
  );
}
