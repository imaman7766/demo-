import { CSSProperties, useMemo } from 'react';

interface RomanticBackdropProps {
  lightsOn: boolean;
}

export function RomanticBackdrop({ lightsOn }: RomanticBackdropProps) {
  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${((i * 37) % 97) + 1.5}%`,
        top: `${((i * 53) % 89) + 3}%`,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
        dur: `${2.8 + (i % 6) * 0.7}s`,
        delay: `${(i % 8) * 0.45}s`,
      })),
    []
  );

  const hearts = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${((i * 17 + 4) % 92) + 3}%`,
        size: 12 + (i % 4) * 5,
        dur: `${11 + (i % 5) * 2.6}s`,
        delay: `${-(i * 1.65)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`,
        rot: `${(i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 8)}deg`,
        opacity: lightsOn ? 0.34 + (i % 3) * 0.08 : 0.16 + (i % 3) * 0.05,
        color:
          i % 3 === 0
            ? '#ff7aa2'
            : i % 3 === 1
            ? '#f5b3c7'
            : '#f6c97a',
      })),
    [lightsOn]
  );

  const bulbs = useMemo(
    () => [
      { left: '4%', top: 18, color: '#ffd98e' },
      { left: '12%', top: 38, color: '#ff9eb8' },
      { left: '21%', top: 48, color: '#ffe6ad' },
      { left: '31%', top: 44, color: '#ff8fb1' },
      { left: '41%', top: 30, color: '#ffd98e' },
      { left: '50%', top: 24, color: '#ffb5ca' },
      { left: '59%', top: 30, color: '#ffd98e' },
      { left: '69%', top: 44, color: '#ff8fb1' },
      { left: '79%', top: 48, color: '#ffe6ad' },
      { left: '88%', top: 38, color: '#ff9eb8' },
      { left: '96%', top: 18, color: '#ffd98e' },
    ],
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Base midnight velvet gradient shifting smoothly into warm rose-twilight when lights turn on */}
      <div
        className="absolute inset-0 transition-all duration-1000 ease-out"
        style={{
          background: lightsOn
            ? 'radial-gradient(circle at 50% 18%, rgba(232,76,124,0.28) 0%, rgba(112,26,64,0.35) 34%, rgba(28,12,34,0.98) 76%, #140818 100%)'
            : 'radial-gradient(circle at 50% 35%, #1c1022 0%, #120916 58%, #0a050d 100%)',
        }}
      />

      {/* Ambient warm floor glow once lights turn on */}
      <div
        className={`absolute inset-x-0 bottom-0 h-[42vh] transition-opacity duration-1000 ${
          lightsOn ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(246,160,122,0.2) 0%, rgba(232,76,124,0.12) 40%, transparent 72%)',
        }}
      />

      {/* Twinkling starfield */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="animate-twinkle absolute rounded-full bg-white"
          style={
            {
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--tw-dur': s.dur,
              '--tw-delay': s.delay,
              boxShadow: lightsOn
                ? '0 0 8px rgba(255,220,232,0.75)'
                : '0 0 5px rgba(255,255,255,0.45)',
            } as CSSProperties
          }
        />
      ))}

      {/* Curved Fairy Light Garland along top edge */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-16 w-full opacity-60"
      >
        <path
          d="M0 10 Q 300 74, 600 22 T 1200 10"
          fill="none"
          stroke={lightsOn ? 'rgba(255,216,178,0.45)' : 'rgba(255,255,255,0.14)'}
          strokeWidth="1.4"
        />
      </svg>

      {bulbs.map((bulb, i) => (
        <span
          key={i}
          className={`absolute -translate-x-1/2 rounded-full transition-all duration-700 ${
            lightsOn ? 'animate-bulb' : ''
          }`}
          style={
            {
              left: bulb.left,
              top: `${bulb.top}px`,
              width: lightsOn ? '12px' : '9px',
              height: lightsOn ? '12px' : '9px',
              backgroundColor: lightsOn ? bulb.color : '#3a2d3d',
              boxShadow: lightsOn
                ? `0 0 18px 6px ${bulb.color}99, 0 0 42px 14px ${bulb.color}44`
                : 'none',
              transitionDelay: `${i * 70}ms`,
              '--b-dur': `${2.4 + (i % 4) * 0.45}s`,
              '--b-delay': `${i * 0.18}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Floating translucent hearts drifting upward */}
      {hearts.map((h) => (
        <svg
          key={h.id}
          viewBox="0 0 24 24"
          fill={h.color}
          className="animate-float-heart absolute will-change-transform"
          style={
            {
              left: h.left,
              width: `${h.size}px`,
              height: `${h.size}px`,
              '--h-dur': h.dur,
              '--h-delay': h.delay,
              '--h-drift': h.drift,
              '--h-rot': h.rot,
              '--h-opacity': h.opacity,
            } as CSSProperties
          }
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}
    </div>
  );
}
