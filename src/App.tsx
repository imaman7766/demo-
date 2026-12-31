import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Volume2, VolumeX } from 'lucide-react';
import { NewYearApp } from './components/newyear/NewYearApp';
import { NewYearBackdrop } from './components/newyear/NewYearBackdrop';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';
import { ProposalApp } from './components/proposal/ProposalApp';
import { ProposalBackdrop } from './components/proposal/ProposalBackdrop';
import { RomanticBackdrop } from './components/RomanticBackdrop';
import { BalloonsStage } from './components/stages/BalloonsStage';
import { CakeCandleStage } from './components/stages/CakeCandleStage';
import { CakeChoiceStage } from './components/stages/CakeChoiceStage';
import { GreetingStage } from './components/stages/GreetingStage';
import { LetterFinaleStage } from './components/stages/LetterFinaleStage';
import { LightsStage } from './components/stages/LightsStage';
import { PhotoStackStage } from './components/stages/PhotoStackStage';
import { SecretCodeStage } from './components/stages/SecretCodeStage';
import { createNewYearDefault } from './data/defaultNewYear';
import { getDisplayDefault } from './data/stagePalette';
import { playChime, setMusicMode, startMusic, stopMusic } from './lib/audio';
import { fireConfetti } from './lib/confetti';
import {
  isNewYearSharedLinkActive,
  loadSavedNewYear,
  NEWYEAR_STORAGE_KEY,
  saveNewYear,
} from './lib/newYearShare';
import {
  isSharedLinkActive,
  loadSavedSurprise,
  saveSurprise,
} from './lib/share';
import { NewYearConfig } from './types/newyear';
import { CakeFlavorId, SurpriseConfig } from './types/surprise';

const TOTAL_STEPS = 7;

type TemplateId = 'newyear' | 'proposal' | 'birthday';

export default function App() {
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>(() => {
    if (isSharedLinkActive()) return 'birthday';
    if (isNewYearSharedLinkActive()) return 'newyear';
    return 'newyear';
  });
  const [config, setConfig] = useState<SurpriseConfig>(() => {
    const loaded = loadSavedSurprise();
    return loaded;
  });
  const [nyConfig, setNyConfig] = useState<NewYearConfig>(() =>
    loadSavedNewYear()
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !config.lockEnabled);
  const [step, setStep] = useState(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [selectedCake, setSelectedCake] = useState<CakeFlavorId>(config.defaultCake);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nyDrawerOpen, setNyDrawerOpen] = useState(false);
  const [proposalSkyBoosted, setProposalSkyBoosted] = useState(false);
  const [newYearFinale, setNewYearFinale] = useState(false);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  const isProposal = activeTemplate === 'proposal';
  const isNewYear = activeTemplate === 'newyear';

  useEffect(() => {
    if (!isSharedLinkActive()) {
      saveSurprise(config);
    }
  }, [config]);

  useEffect(() => {
    if (!isNewYearSharedLinkActive()) {
      saveNewYear(nyConfig);
    }
  }, [nyConfig]);

  useEffect(() => {
    setMusicMode(activeTemplate);
  }, [activeTemplate]);

  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, []);

  const celebrate = useCallback(
    (ox = 0.5, oy = 0.45, count = 64) => {
      fireConfetti(confettiRef.current, ox, oy, count, activeTemplate);
    },
    [activeTemplate]
  );

  const ensureMusicPlaying = useCallback(() => {
    startMusic(activeTemplate);
    setMusicPlaying(true);
  }, [activeTemplate]);

  const toggleMusic = () => {
    if (musicPlaying) {
      stopMusic();
      setMusicPlaying(false);
    } else {
      startMusic(activeTemplate);
      setMusicPlaying(true);
    }
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
    setStep(0);
    celebrate(0.5, 0.4, 58);
    startMusic('birthday');
    setMusicPlaying(true);
  };

  const handleStart = () => {
    if (!musicPlaying) {
      startMusic('birthday');
      setMusicPlaying(true);
    }
    playChime();
    celebrate(0.5, 0.45, 42);
    setStep(1);
  };

  const handleTurnOnLights = () => {
    setLightsOn(true);
    playChime();
    celebrate(0.5, 0.25, 78);
    window.setTimeout(() => celebrate(0.2, 0.3, 40), 220);
    window.setTimeout(() => celebrate(0.8, 0.3, 40), 360);
  };

  const handleReplay = () => {
    setLightsOn(false);
    setStep(0);
    if (config.lockEnabled) {
      stopMusic();
      setMusicPlaying(false);
      setIsUnlocked(false);
    }
  };

  const handleConfigChange = (next: SurpriseConfig) => {
    setConfig(next);
    if (!next.lockEnabled && !isUnlocked) {
      setIsUnlocked(true);
    }
  };

  const handleReset = () => {
    const fresh = getDisplayDefault();
    setConfig(fresh);
    setSelectedCake(fresh.defaultCake);
    setLightsOn(false);
    setStep(0);
    setIsUnlocked(!fresh.lockEnabled);
    try {
      window.localStorage.removeItem('ishq_birthday_surprise_v2');
      if (window.location.hash.startsWith('#gift=')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleResetNewYear = () => {
    const fresh = createNewYearDefault('everyone');
    setNyConfig(fresh);
    try {
      window.localStorage.removeItem(NEWYEAR_STORAGE_KEY);
      if (window.location.hash.startsWith('#ny=')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectStepDot = (targetStep: number) => {
    if (targetStep >= 2 && !lightsOn) {
      setLightsOn(true);
    }
    setStep(targetStep);
  };

  const locked = config.lockEnabled && !isUnlocked;

  return (
    <div
      className={`relative h-[100dvh] w-full overflow-hidden transition-colors duration-500 ${
        isNewYear
          ? 'bg-[#070506] text-[#f8f2e4]'
          : isProposal
          ? 'bg-[#050a18] text-[#fdf6e9]'
          : 'bg-[#110814] text-white'
      }`}
    >
      {/* Distinct atmosphere per template */}
      {isNewYear ? (
        <NewYearBackdrop finale={newYearFinale} />
      ) : isProposal ? (
        <ProposalBackdrop boosted={proposalSkyBoosted} />
      ) : (
        <RomanticBackdrop lightsOn={lightsOn} />
      )}

      {/* Confetti canvas overlay */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      {/* Discreet top-left template switcher styled to match active canvas */}
      <div
        role="group"
        aria-label="Choose template"
        className={`fixed left-3 sm:left-4 top-4 z-30 inline-flex items-center gap-0.5 rounded-full p-1 backdrop-blur-md transition-colors ${
          isNewYear
            ? 'border border-[#f2ce7e]/30 bg-[#0d0a07]/65'
            : isProposal
            ? 'border border-[#f5c56b]/30 bg-[#071026]/55'
            : 'border border-white/15 bg-black/28'
        }`}
      >
        {(
          [
            { id: 'newyear', label: 'New Year' },
            { id: 'proposal', label: 'Proposal' },
            { id: 'birthday', label: 'Birthday' },
          ] as const
        ).map((item) => {
          const active = activeTemplate === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTemplate(item.id)}
              aria-pressed={active}
              className={`min-h-[32px] rounded-full px-2.5 sm:px-3 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? item.id === 'newyear'
                    ? 'bg-gradient-to-r from-[#fce7b2] to-[#e5a948] font-semibold text-[#161108]'
                    : item.id === 'proposal'
                    ? 'bg-gradient-to-r from-[#ffdf99] to-[#e8a84b] font-semibold text-[#16100a]'
                    : 'bg-[#e84c7c] font-medium text-white shadow-sm'
                  : 'text-white/70 hover:text-white font-medium'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Ultra-minimal floating icon-only controls */}
      <div className="fixed right-3 sm:right-4 top-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? 'Mute music' : 'Play music'}
          aria-pressed={musicPlaying}
          className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
            isNewYear
              ? 'border border-[#f2ce7e]/35 bg-[#0d0a07]/65 text-[#fff8e8] hover:bg-[#1a140d] focus-visible:ring-[#fce7b2]'
              : isProposal
              ? 'border border-[#f5c56b]/32 bg-[#071026]/55 text-[#fffaf0] hover:bg-[#102046]/75 focus-visible:ring-[#ffd98e]'
              : 'border border-white/15 bg-black/25 text-white/85 hover:bg-white/15 hover:text-white focus-visible:ring-rose-soft'
          }`}
        >
          {musicPlaying ? (
            <Volume2
              className={`h-4 w-4 ${
                isNewYear
                  ? 'text-[#fce7b2]'
                  : isProposal
                  ? 'text-[#ffd98e]'
                  : 'text-[#ff9eb8]'
              }`}
              aria-hidden="true"
            />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {(activeTemplate === 'birthday' || activeTemplate === 'newyear') && (
          <button
            type="button"
            onClick={() =>
              activeTemplate === 'newyear'
                ? setNyDrawerOpen(true)
                : setDrawerOpen(true)
            }
            aria-label={
              activeTemplate === 'newyear'
                ? 'Edit New Year template'
                : 'Personalize surprise'
            }
            className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
              isNewYear
                ? 'border border-[#f2ce7e]/35 bg-[#0d0a07]/65 text-[#fff8e8] hover:bg-[#1a140d] focus-visible:ring-[#fce7b2]'
                : 'border border-white/15 bg-black/25 text-white/75 hover:bg-white/15 hover:text-white focus-visible:ring-rose-soft'
            }`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isNewYear ? (
        <NewYearApp
          config={nyConfig}
          drawerOpen={nyDrawerOpen}
          onChangeConfig={setNyConfig}
          onCloseDrawer={() => setNyDrawerOpen(false)}
          onResetConfig={handleResetNewYear}
          onCelebrate={celebrate}
          onStartMusic={ensureMusicPlaying}
          onFinaleChange={setNewYearFinale}
        />
      ) : isProposal ? (
        <ProposalApp
          onCelebrate={celebrate}
          onStartMusic={ensureMusicPlaying}
          onBoostSky={setProposalSkyBoosted}
        />
      ) : (
        <>
          {/* Active Full-Screen Step Stage */}
          <main className="relative z-10 h-full w-full">
            {locked ? (
              <SecretCodeStage config={config} onUnlock={handleUnlock} />
            ) : (
              <>
                {step === 0 && (
                  <GreetingStage config={config} onStart={handleStart} />
                )}

                {step === 1 && (
                  <LightsStage
                    config={config}
                    lightsOn={lightsOn}
                    onTurnOnLights={handleTurnOnLights}
                    onNext={() => setStep(2)}
                  />
                )}

                {step === 2 && (
                  <BalloonsStage
                    config={config}
                    onCelebrate={celebrate}
                    onNext={() => setStep(3)}
                  />
                )}

                {step === 3 && (
                  <CakeChoiceStage
                    selectedFlavor={selectedCake}
                    onSelect={(flavor) => {
                      setSelectedCake(flavor);
                      setConfig((prev) => ({ ...prev, defaultCake: flavor }));
                    }}
                    onNext={() => setStep(4)}
                  />
                )}

                {step === 4 && (
                  <CakeCandleStage
                    config={config}
                    selectedFlavor={selectedCake}
                    onCelebrate={celebrate}
                    onNext={() => setStep(5)}
                  />
                )}

                {step === 5 && (
                  <PhotoStackStage config={config} onNext={() => setStep(6)} />
                )}

                {step === 6 && (
                  <LetterFinaleStage
                    config={config}
                    onCelebrate={celebrate}
                    onReplay={handleReplay}
                  />
                )}
              </>
            )}
          </main>

          {/* Subtle bottom progress dots (hidden while locked) */}
          {!locked && (
            <nav
              aria-label="Surprise steps"
              className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3.5 py-2 backdrop-blur-md border border-white/10"
            >
              {Array.from({ length: TOTAL_STEPS }, (_, i) => {
                const active = i === step;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectStepDot(i)}
                    aria-label={`Go to step ${i + 1}`}
                    aria-current={active ? 'step' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-6 bg-[#ff7aa2] shadow-[0_0_10px_rgba(255,122,162,0.85)]'
                        : i < step
                        ? 'w-2 bg-white/55 hover:bg-white/80'
                        : 'w-2 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                );
              })}
            </nav>
          )}

          {/* Personalize Slide-Over Sheet */}
          <PersonalizeDrawer
            open={drawerOpen}
            config={config}
            onChange={handleConfigChange}
            onClose={() => setDrawerOpen(false)}
            onReset={handleReset}
            onPreviewLock={() => {
              setDrawerOpen(false);
              handleReplay();
            }}
          />
        </>
      )}
    </div>
  );
}
