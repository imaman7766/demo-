import { FormEvent, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { playChime } from '../../lib/audio';
import { ProposalConfig } from '../../types/proposal';

interface ProposalLockStageProps {
  config: ProposalConfig;
  onUnlock: () => void;
}

export function ProposalLockStage({ config, onUnlock }: ProposalLockStageProps) {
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
      }, 460);
    } else {
      setError('Wrong secret code — try again or check the hint.');
      setShakeKey((k) => k + 1);
    }
  };

  return (
    <div
      className={`animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 pt-20 pb-16 text-center transition-opacity duration-500 ${
        unlocking ? 'opacity-0 scale-[0.97]' : 'opacity-100 scale-100'
      }`}
    >
      <div className="my-auto flex w-full max-w-md flex-col items-center">
        {/* Glowing celestial lantern medallion */}
        <div
          className={`mb-7 flex h-20 w-20 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-500 ${
            unlocking
              ? 'border-[#ffe5a3] bg-[#f5b853]/30 shadow-[0_0_64px_rgba(245,184,83,0.75)] text-[#fff6dc]'
              : 'border-[#f5c56b]/45 bg-[#0b1633]/65 shadow-[0_0_48px_rgba(245,184,83,0.34)] text-[#ffd98e]'
          }`}
        >
          {unlocking ? (
            <Unlock className="h-8 w-8" aria-hidden="true" />
          ) : (
            <Lock className="h-8 w-8" aria-hidden="true" />
          )}
        </div>

        <p className="text-xs tracking-[0.22em] text-[#ffd98e]/90">
          Under the Lanterns · For {config.recipientName}
        </p>

        <h1 className="font-editorial mt-3.5 text-[clamp(2.25rem,5.2vw,3.7rem)] font-medium leading-[1.08] text-[#fffaf0]">
          Unlock our secret{' '}
          <span className="italic text-[#ffd98e]">night</span>
        </h1>

        <p className="mt-4 max-w-sm text-sm sm:text-base leading-relaxed text-[#c9d4ee]/80">
          Enter our private code to step beneath the lanterns.
        </p>

        <form
          key={shakeKey}
          onSubmit={handleSubmit}
          className={`mt-8 w-full max-w-xs space-y-4 ${error ? 'animate-shake' : ''}`}
        >
          <div>
            <label htmlFor="proposal-code-input" className="sr-only">
              Private code
            </label>
            <input
              id="proposal-code-input"
              type="text"
              inputMode="text"
              autoComplete="off"
              placeholder="Secret code"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError('');
              }}
              className="w-full min-h-[52px] rounded-full border border-[#f5c56b]/35 bg-[#09132c]/65 px-6 text-center text-lg tracking-[0.32em] text-[#fffaf0] placeholder:tracking-normal placeholder:text-sm placeholder:text-[#98a8cc]/70 backdrop-blur-md focus:border-[#ffd98e] focus:outline-none focus:ring-2 focus:ring-[#f5c56b]/35 tabular-nums"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#ffd98e]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[52px] rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.42)] transition-all hover:scale-[1.02] hover:brightness-105 active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            Enter the Sky
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-[#b8c6e6]/75">
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="min-h-[36px] underline decoration-[#f5c56b]/40 underline-offset-4 hover:text-[#fffaf0] cursor-pointer"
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
            className="min-h-[36px] underline decoration-[#f5c56b]/40 underline-offset-4 hover:text-[#fffaf0] cursor-pointer"
          >
            Fill demo code
          </button>
        </div>

        {showHint && (
          <p className="animate-stage-in mt-3 rounded-2xl border border-[#f5c56b]/30 bg-[#0b1633]/75 px-5 py-3 text-xs text-[#e6ecf9] backdrop-blur-md">
            {config.passcodeHint || 'Our special date'}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-[#ffd98e] tabular-nums">
              {config.passcode}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
