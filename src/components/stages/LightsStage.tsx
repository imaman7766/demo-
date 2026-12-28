import { ArrowRight, Lightbulb } from 'lucide-react';
import { SurpriseConfig } from '../../types/surprise';

interface LightsStageProps {
  config: SurpriseConfig;
  lightsOn: boolean;
  onTurnOnLights: () => void;
  onNext: () => void;
}

export function LightsStage({
  config,
  lightsOn,
  onTurnOnLights,
  onNext,
}: LightsStageProps) {
  return (
    <div className="animate-stage-in flex h-full w-full flex-col items-center justify-center px-6 text-center">
      <div
        className={`mb-8 flex h-24 w-24 items-center justify-center rounded-full border transition-all duration-700 ${
          lightsOn
            ? 'border-gold-warm/60 bg-gold-warm/20 shadow-[0_0_80px_rgba(246,201,122,0.55)]'
            : 'border-white/15 bg-white/5 shadow-none'
        }`}
      >
        <Lightbulb
          className={`h-10 w-10 transition-colors duration-700 ${
            lightsOn ? 'text-[#ffd98e] fill-[#ffd98e]/40' : 'text-white/45'
          }`}
          aria-hidden="true"
        />
      </div>

      {!lightsOn ? (
        <>
          <h2 className="max-w-xl font-serif text-[clamp(2.3rem,5.2vw,4rem)] font-medium leading-[1.1] text-white">
            Wait… it&apos;s a little dark in here
          </h2>
          <p className="mt-4 max-w-md text-sm sm:text-base text-white/65 leading-relaxed">
            Let&apos;s light up the room for your birthday, {config.recipientName}.
          </p>

          <button
            type="button"
            onClick={onTurnOnLights}
            className="mt-10 inline-flex min-h-[54px] items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-8 py-3.5 text-sm sm:text-base font-medium text-white backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:bg-[#ffd98e] hover:text-[#2a1419] hover:border-[#ffd98e] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-warm whitespace-nowrap cursor-pointer"
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <span>Turn On Lights</span>
          </button>
        </>
      ) : (
        <>
          <p className="text-xs sm:text-sm tracking-[0.18em] text-[#ffd98e]">
            Happy Birthday, {config.recipientName}
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-[clamp(2.4rem,5.4vw,4.3rem)] font-medium leading-[1.08] text-white">
            There we go — much warmer now
          </h2>
          <p className="mt-4 max-w-md text-sm sm:text-base text-white/75 leading-relaxed">
            I hung up a few fairy lights and hid a few little words inside balloons just for you.
          </p>

          <button
            type="button"
            onClick={onNext}
            className="mt-10 inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#e84c7c] to-[#c93464] px-8 py-3.5 text-sm sm:text-base font-medium text-white shadow-[0_14px_40px_rgba(232,76,124,0.45)] transition-all duration-200 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-soft whitespace-nowrap cursor-pointer"
          >
            <span>Pop the Balloons</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
