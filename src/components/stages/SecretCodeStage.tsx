import { FormEvent, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { SurpriseConfig } from '../../types/surprise';

interface SecretCodeStageProps {
  config: SurpriseConfig;
  onUnlock: () => void;
}

export function SecretCodeStage({ config, onUnlock }: SecretCodeStageProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = value.trim().toLowerCase();
    const expected = config.passcode.trim().toLowerCase();

    if (cleaned === expected) {
      setError('');
      setUnlocking(true);
      playChime();
      window.setTimeout(() => {
        onUnlock();
      }, 480);
    } else {
      setError('Wrong secret code — try again or peek at the hint.');
      setShakeKey((k) => k + 1);
    }
  };

  return (
    <div
      className={`animate-stage-in flex h-full w-full flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ${
        unlocking ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div
        className={`mb-7 flex h-20 w-20 items-center justify-center rounded-full border transition-all duration-500 ${
          unlocking
            ? 'border-gold-warm/60 bg-gold-warm/20 shadow-[0_0_60px_rgba(246,201,122,0.55)] text-[#ffd98e]'
            : 'border-rose-soft/35 bg-rose-glow/15 shadow-[0_0_48px_rgba(232,76,124,0.34)] text-[#ff9eb8]'
        }`}
      >
        {unlocking ? (
          <Unlock className="h-8 w-8" aria-hidden="true" />
        ) : (
          <Lock className="h-8 w-8" aria-hidden="true" />
        )}
      </div>

      <p className="text-xs sm:text-sm tracking-[0.2em] text-rose-soft/85">
        Private Surprise · For {config.recipientName}
      </p>

      <h1 className="mt-4 max-w-xl font-serif text-[clamp(2.3rem,5.5vw,4rem)] font-medium leading-[1.08] text-white">
        Enter the secret code to unlock
      </h1>

      <p className="mt-4 max-w-sm text-sm sm:text-base text-white/65 leading-relaxed">
        Only someone who knows our special date can step inside.
      </p>

      <form
        key={shakeKey}
        onSubmit={handleSubmit}
        className={`mt-8 w-full max-w-xs space-y-4 ${error ? 'animate-shake' : ''}`}
      >
        <div>
          <label htmlFor="secret-code-input" className="sr-only">
            Secret code
          </label>
          <input
            id="secret-code-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder="Secret code"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError('');
            }}
            className="w-full min-h-[52px] rounded-full border border-white/20 bg-white/10 px-6 text-center text-lg tracking-[0.3em] text-white placeholder:tracking-normal placeholder:text-sm placeholder:text-white/40 backdrop-blur-md focus:border-[#ff9eb8] focus:outline-none focus:ring-2 focus:ring-rose-soft/35 tabular-nums"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-[#ff9eb8]">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full min-h-[52px] rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          Unlock Surprise
        </button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-4 text-xs text-white/55">
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="min-h-[36px] underline decoration-white/25 underline-offset-4 hover:text-white cursor-pointer"
        >
          {showHint ? 'Hide hint' : 'Need a hint?'}
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => {
            setValue(config.passcode);
            setError('');
          }}
          className="min-h-[36px] underline decoration-white/25 underline-offset-4 hover:text-white cursor-pointer"
        >
          Fill demo code
        </button>
      </div>

      {showHint && (
        <p className="animate-stage-in mt-3 rounded-2xl border border-white/15 bg-white/8 px-5 py-3 text-xs text-white/80 backdrop-blur-md">
          Hint: {config.passcodeHint || 'Our special date'}
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span className="font-medium text-[#ffd98e] tabular-nums">({config.passcode})</span>
        </p>
      )}
    </div>
  );
}
