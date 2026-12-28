import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Volume2, VolumeX } from 'lucide-react';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';
import { RomanticBackdrop } from './components/RomanticBackdrop';
import { BalloonsStage } from './components/stages/BalloonsStage';
import { CakeCandleStage } from './components/stages/CakeCandleStage';
import { CakeChoiceStage } from './components/stages/CakeChoiceStage';
import { GreetingStage } from './components/stages/GreetingStage';
import { LetterFinaleStage } from './components/stages/LetterFinaleStage';
import { LightsStage } from './components/stages/LightsStage';
import { PhotoStackStage } from './components/stages/PhotoStackStage';
import { SecretCodeStage } from './components/stages/SecretCodeStage';
import { getDisplayDefault } from './data/stagePalette';
import { playChime, startMusic, stopMusic } from './lib/audio';
import { fireConfetti } from './lib/confetti';
import {
  isSharedLinkActive,
  loadSavedSurprise,
  saveSurprise,
} from './lib/share';
import { CakeFlavorId, SurpriseConfig } from './types/surprise';

const TOTAL_STEPS = 7;

export default function App() {
  const [config, setConfig] = useState<SurpriseConfig>(() => {
    const loaded = loadSavedSurprise();
    return loaded;
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !config.lockEnabled);
  const [step, setStep] = useState(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [selectedCake, setSelectedCake] = useState<CakeFlavorId>(config.defaultCake);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isSharedLinkActive()) {
      saveSurprise(config);
    }
  }, [config]);

  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, []);

  const celebrate = useCallback((ox = 0.5, oy = 0.45, count = 64) => {
    fireConfetti(confettiRef.current, ox, oy, count);
  }, []);

  const toggleMusic = () => {
    if (musicPlaying) {
      stopMusic();
      setMusicPlaying(false);
    } else {
      startMusic();
      setMusicPlaying(true);
    }
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
    setStep(0);
    celebrate(0.5, 0.4, 58);
    startMusic();
    setMusicPlaying(true);
  };

  const handleStart = () => {
    if (!musicPlaying) {
      startMusic();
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

  const handleSelectStepDot = (targetStep: number) => {
    if (targetStep >= 2 && !lightsOn) {
      setLightsOn(true);
    }
    setStep(targetStep);
  };

  const locked = config.lockEnabled && !isUnlocked;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#110814] text-white">
      {/* Starry night sky + fairy lights + floating hearts */}
      <RomanticBackdrop lightsOn={lightsOn} />

      {/* Confetti canvas overlay */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      {/* Ultra-minimal floating icon-only controls (NO navbar clutter!) */}
      <div className="fixed right-4 top-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? 'Mute music' : 'Play music'}
          aria-pressed={musicPlaying}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/85 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft"
        >
          {musicPlaying ? (
            <Volume2 className="h-4 w-4 text-[#ff9eb8]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Personalize surprise"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/75 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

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
    </div>
  );
}
