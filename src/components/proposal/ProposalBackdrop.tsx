import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';

interface ProposalBackdropProps {
  boosted?: boolean;
}

interface SparkleDot {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

export function ProposalBackdrop({ boosted = false }: ProposalBackdropProps) {
  const [sparkles, setSparkles] = useState<SparkleDot[]>([]);
  const lastSparkRef = useRef(0);
  const sparkIdRef = useRef(0);

  // Interactive stardust trail when touching or moving pointer across the night sky
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const spawn = (x: number, y: number, force = false) => {
      const now = performance.now();
      if (!force && now - lastSparkRef.current < 85) return;
      lastSparkRef.current = now;

      const count = force ? 3 : 1;
      const created: SparkleDot[] = [];
      for (let i = 0; i < count; i += 1) {
        sparkIdRef.current += 1;
        created.push({
          id: sparkIdRef.current,
          x: x + (Math.random() - 0.5) * (force ? 28 : 10),
          y: y + (Math.random() - 0.5) * (force ? 20 : 10),
          dx: (Math.random() - 0.5) * 30,
          dy: -18 - Math.random() * 24,
          size: force ? 5 + Math.random() * 4 : 3 + Math.random() * 3,
        });
      }

      setSparkles((prev) => [...prev.slice(-18), ...created]);
      window.setTimeout(() => {
        const ids = new Set(created.map((c) => c.id));
        setSparkles((prev) => prev.filter((item) => !ids.has(item.id)));
      }, 900);
    };

    const handleMove = (e: PointerEvent) => spawn(e.clientX, e.clientY, false);
    const handleDown = (e: PointerEvent) => spawn(e.clientX, e.clientY, true);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
    };
  }, []);

  // Multi-depth glowing paper sky lanterns (kept light & airy so falling rose petals shine)
  const lanterns = useMemo(() => {
    const count = boosted ? 12 : 7;
    return Array.from({ length: count }, (_, i) => {
      const depth = i % 3; // 0 = far bokeh, 1 = mid, 2 = near hero
      const size = depth === 0 ? 15 : depth === 1 ? 24 : 34;
      return {
        id: i,
        left: `${((i * 21 + 4) % 93) + 1.5}%`,
        width: size,
        height: Math.round(size * 1.28),
        dur: `${depth === 0 ? 30 : depth === 1 ? 22 : 17 + (i % 4) * 1.8}s`,
        delay: `${-(i * 1.75)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`,
        rot: `${(i % 2 === 0 ? -1 : 1) * (2 + (i % 3) * 1.6)}deg`,
        opacity: depth === 0 ? 0.38 : depth === 1 ? 0.72 : 0.94,
        blur: depth === 0 ? 'blur-[1px]' : '',
        flickerDur: `${2.5 + (i % 5) * 0.45}s`,
        scale: depth === 0 ? 0.85 : depth === 1 ? 1 : 1.08,
      };
    });
  }, [boosted]);

  // Background starfield
  const stars = useMemo(
    () =>
      Array.from({ length: 58 }, (_, i) => ({
        id: i,
        left: `${((i * 37 + 5) % 96) + 2}%`,
        top: `${((i * 29 + 3) % 72) + 2}%`,
        size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1.3,
        dur: `${2.8 + (i % 6) * 0.65}s`,
        delay: `${(i % 8) * 0.45}s`,
      })),
    []
  );

  // Shimmering lake water reflections near bottom
  const ripples = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${((i * 13 + 8) % 82) + 9}%`,
        top: `${82 + (i % 5) * 3.4}%`,
        width: `${34 + (i % 4) * 28}px`,
        height: i % 2 === 0 ? 2 : 3,
        dur: `${2.8 + (i % 5) * 0.55}s`,
        delay: `${(i % 6) * 0.4}s`,
        color:
          i % 3 === 0
            ? 'rgba(255,220,140,0.58)'
            : i % 3 === 1
            ? 'rgba(255,176,84,0.4)'
            : 'rgba(194,218,255,0.28)',
      })),
    []
  );

  // Soft glowing bokeh embers rising above the water
  const fireflies = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${((i * 31 + 7) % 94) + 3}%`,
        top: `${((i * 43 + 8) % 78) + 4}%`,
        size: i % 4 === 0 ? 4 : 2.2,
        dur: `${3.2 + (i % 5) * 0.85}s`,
        delay: `${(i % 7) * 0.5}s`,
        dx: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5)}px`,
        dy: `${-(12 + (i % 4) * 7)}px`,
      })),
    []
  );

  // Velvety falling rose petals (ruby crimson, deep rose, soft blush)
  const rosePetals = useMemo(() => {
    const count = boosted ? 34 : 26;
    const tones = [
      ['#e02d53', '#8c0f2e'],
      ['#f25c7c', '#b31b42'],
      ['#c91c43', '#690920'],
      ['#ff8ea6', '#cc2f55'],
      ['#b51738', '#520618'],
    ] as const;

    return Array.from({ length: count }, (_, i) => {
      const depth = i % 3; // 0 far/soft, 1 mid, 2 foreground crisp
      const size = depth === 0 ? 14 : depth === 1 ? 22 : 30;
      const [light, dark] = tones[i % tones.length];
      return {
        id: i,
        left: `${((i * 17 + 3) % 95) + 1}%`,
        size,
        dur: `${depth === 0 ? 18 : depth === 1 ? 13 : 10 + (i % 4) * 1.4}s`,
        delay: `${-(i * 1.35)}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (42 + (i % 4) * 18)}px`,
        rot: `${(i * 41) % 360}deg`,
        opacity: depth === 0 ? 0.48 : depth === 1 ? 0.78 : 0.94,
        blur: depth === 0 ? 'blur-[1.2px]' : '',
        light,
        dark,
        variant: i % 2,
      };
    });
  }, [boosted]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Rich twilight sapphire sky transitioning into warm horizon mist */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: boosted
            ? 'linear-gradient(180deg, #040917 0%, #0d1d42 38%, #28243d 64%, #52301d 78%, #10172b 82%, #050a18 100%)'
            : 'linear-gradient(180deg, #030714 0%, #091532 42%, #18274d 68%, #2c2a3f 79%, #0a142b 82%, #040814 100%)',
        }}
      />

      {/* Soft celestial aurora ribbon across upper sky */}
      <div
        className="animate-aurora absolute -left-[10%] top-[6%] h-[36vh] w-[120%] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 35% 50%, rgba(102,158,255,0.2) 0%, rgba(154,116,255,0.12) 38%, rgba(255,198,108,0.12) 68%, transparent 88%)',
        }}
      />

      {/* Twinkling starfield */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="animate-twinkle absolute rounded-full bg-[#fff8e6]"
          style={
            {
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--tw-dur': s.dur,
              '--tw-delay': s.delay,
              boxShadow: '0 0 6px rgba(255,244,210,0.65)',
            } as CSSProperties
          }
        />
      ))}

      {/* Occasional diagonal shooting stars */}
      <span
        className="animate-shooting-star absolute left-[10%] top-[12%] h-[2px] w-36 rounded-full bg-gradient-to-r from-transparent via-[#ffe9b3] to-white shadow-[0_0_12px_rgba(255,226,158,0.9)]"
        style={{ '--ss-dur': '8.5s', '--ss-delay': '1.2s' } as CSSProperties}
      />
      <span
        className="animate-shooting-star absolute left-[48%] top-[8%] h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-[#ffd98e] to-white shadow-[0_0_10px_rgba(255,217,142,0.85)]"
        style={{ '--ss-dur': '11s', '--ss-delay': '5.4s' } as CSSProperties}
      />

      {/* Luminous crescent moon halo */}
      <div className="absolute right-[7%] top-[9%] sm:right-[10%] sm:top-[10%]">
        <div
          className="animate-halo-pulse h-32 w-32 sm:h-44 sm:w-44 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255,236,186,0.34) 0%, rgba(120,168,255,0.16) 46%, transparent 74%)',
          }}
        />
        <svg
          viewBox="0 0 64 64"
          className="absolute left-1/2 top-1/2 h-12 w-12 sm:h-16 sm:w-16 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_26px_rgba(255,228,170,0.75)]"
        >
          <path
            d="M42 12a21 21 0 1 0 12 37.8A20 20 0 0 1 36.2 14a19.8 19.8 0 0 1 5.8-2z"
            fill="#fff3d4"
          />
        </svg>
      </div>

      {/* Warm rising glow haze right above the lake horizon */}
      <div
        className="absolute inset-x-0 bottom-[18%] h-[28vh]"
        style={{
          background: boosted
            ? 'radial-gradient(ellipse at 50% 100%, rgba(255,180,82,0.46) 0%, rgba(204,108,42,0.18) 44%, transparent 74%)'
            : 'radial-gradient(ellipse at 50% 100%, rgba(245,184,83,0.24) 0%, rgba(92,118,178,0.14) 48%, transparent 76%)',
        }}
      />

      {/* Distant mountain ridge & castle-like romantic horizon silhouette */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-[18%] h-20 sm:h-28 w-full opacity-95"
      >
        <path
          d="M0 160 L0 108 Q120 72 240 100 T480 96 Q600 66 720 104 T980 86 Q1130 58 1270 96 L1440 78 L1440 160 Z"
          fill="#070e22"
        />
        <path
          d="M0 160 L0 128 Q180 98 360 124 T740 122 Q940 96 1160 126 L1440 112 L1440 160 Z"
          fill="#040814"
        />
      </svg>

      {/* Shimmering night lake reflection (bottom 18% of screen) */}
      <div
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={{
          background: boosted
            ? 'linear-gradient(180deg, rgba(64,38,24,0.72) 0%, rgba(12,18,38,0.96) 55%, #040814 100%)'
            : 'linear-gradient(180deg, rgba(24,38,72,0.78) 0%, rgba(8,14,32,0.96) 58%, #030712 100%)',
        }}
      />

      {/* Golden reflected lantern light glow pool on water */}
      <div
        className="animate-halo-pulse absolute bottom-[2%] left-1/2 h-[15%] w-[64%] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background: boosted
            ? 'radial-gradient(ellipse, rgba(255,190,94,0.42) 0%, rgba(255,134,54,0.14) 52%, transparent 78%)'
            : 'radial-gradient(ellipse, rgba(245,184,83,0.22) 0%, rgba(120,160,240,0.08) 54%, transparent 78%)',
        }}
      />

      {/* Crisp water ripple shimmer lines */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="animate-water-ripple absolute rounded-full"
          style={
            {
              left: r.left,
              top: r.top,
              width: r.width,
              height: `${r.height}px`,
              background: `linear-gradient(90deg, transparent, ${r.color}, transparent)`,
              '--wr-dur': r.dur,
              '--wr-delay': r.delay,
            } as CSSProperties
          }
        />
      ))}

      {/* Golden firefly dust motes */}
      {fireflies.map((f) => (
        <span
          key={f.id}
          className="animate-firefly absolute rounded-full bg-[#ffe6a8]"
          style={
            {
              left: f.left,
              top: f.top,
              width: `${f.size}px`,
              height: `${f.size}px`,
              boxShadow: '0 0 10px 2px rgba(255,214,120,0.8)',
              '--f-dur': f.dur,
              '--f-delay': f.delay,
              '--f-dx': f.dx,
              '--f-dy': f.dy,
            } as CSSProperties
          }
        />
      ))}

      {/* Multi-depth glowing floating sky lanterns */}
      {lanterns.map((l) => (
        <div
          key={l.id}
          className={`animate-lantern-float absolute top-0 will-change-transform ${l.blur}`}
          style={
            {
              left: l.left,
              width: `${l.width}px`,
              height: `${l.height}px`,
              '--l-dur': l.dur,
              '--l-delay': l.delay,
              '--l-drift': l.drift,
              '--l-rot': l.rot,
              '--l-opacity': l.opacity,
              '--l-scale': l.scale,
            } as CSSProperties
          }
        >
          <div
            className="animate-lantern-flicker absolute -inset-4 rounded-full blur-xl"
            style={
              {
                '--f-dur': l.flickerDur,
                background:
                  'radial-gradient(circle, rgba(255,196,94,0.46) 0%, rgba(255,134,54,0.14) 54%, transparent 76%)',
              } as CSSProperties
            }
          />
          <svg
            viewBox="0 0 40 52"
            className="relative h-full w-full drop-shadow-[0_0_12px_rgba(255,180,76,0.72)]"
          >
            <defs>
              <linearGradient id={`lg-${l.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d96b27" stopOpacity="0.92" />
                <stop offset="48%" stopColor="#ffaf47" stopOpacity="0.96" />
                <stop offset="86%" stopColor="#ffe79e" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff9e2" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M9 5C14 2.5 26 2.5 31 5L35 28C35 37 29 44 26 47H14C11 44 5 37 5 28L9 5Z"
              fill={`url(#lg-${l.id})`}
            />
            <ellipse cx="20" cy="46.5" rx="6.2" ry="1.8" fill="#5c280b" opacity="0.55" />
            <ellipse cx="20" cy="44" rx="4.5" ry="3.2" fill="#fffdf2" opacity="0.92" />
            <path
              d="M20 3.5V46M13.5 4C11.5 20 12 34 16 46M26.5 4C28.5 20 28 34 24 46"
              stroke="rgba(130,48,14,0.22)"
              strokeWidth="0.9"
              fill="none"
            />
          </svg>
        </div>
      ))}

      {/* Velvety falling rose petals drifting through lantern light */}
      {rosePetals.map((rp) => (
        <svg
          key={rp.id}
          viewBox="0 0 36 42"
          className={`animate-rose-petal absolute top-0 will-change-transform ${rp.blur}`}
          style={
            {
              left: rp.left,
              width: `${rp.size}px`,
              height: `${Math.round(rp.size * 1.16)}px`,
              '--rp-dur': rp.dur,
              '--rp-delay': rp.delay,
              '--rp-drift': rp.drift,
              '--rp-rot': rp.rot,
              '--rp-opacity': rp.opacity,
              filter:
                rp.size >= 22
                  ? 'drop-shadow(0 0 10px rgba(232,58,98,0.42))'
                  : undefined,
            } as CSSProperties
          }
        >
          <defs>
            <linearGradient id={`rp-${rp.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={rp.light} />
              <stop offset="100%" stopColor={rp.dark} />
            </linearGradient>
          </defs>
          {rp.variant === 0 ? (
            <path
              d="M18 3C9 8 2 18 4 29C5.8 38.2 14.5 40.5 18.8 39C27.5 36 33.5 26 31.8 15.5C30.4 7.5 24 4.2 18 3Z"
              fill={`url(#rp-${rp.id})`}
            />
          ) : (
            <path
              d="M17.5 2C26 5.5 33.5 14.5 31.5 26C29.6 36.8 19 41.2 11 37.5C3.5 34 1.8 22.8 5.2 13.5C7.6 6.8 12.6 3.5 17.5 2Z"
              fill={`url(#rp-${rp.id})`}
            />
          )}
          <path
            d="M17 6C14 14 14.5 24 18 36"
            stroke="rgba(255,215,225,0.22)"
            strokeWidth="0.9"
            fill="none"
          />
        </svg>
      ))}

      {/* Subtle soft center scrim for effortless text legibility over the rich sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(4,9,24,0.28) 0%, transparent 56%)',
        }}
      />

      {/* Interactive pointer/tap stardust sparkles */}
      {sparkles.map((sp) => (
        <span
          key={sp.id}
          className="animate-touch-sparkle absolute rounded-full bg-[#ffeab8]"
          style={
            {
              left: `${sp.x}px`,
              top: `${sp.y}px`,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              boxShadow: '0 0 10px 3px rgba(255,217,142,0.85)',
              '--sp-dx': `${sp.dx}px`,
              '--sp-dy': `${sp.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
