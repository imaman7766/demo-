import { useEffect, useRef } from 'react';
import { isMusicPlaying, playFireworkPop } from '../../lib/audio';

interface NewYearBackdropProps {
  finale?: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

interface GoldDust {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
}

const FIREWORK_COLORS = ['#fce7b2', '#f2b855', '#ffffff', '#ffad82', '#e5c17d'];

export function NewYearBackdrop({ finale = false }: NewYearBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finaleRef = useRef(finale);
  finaleRef.current = finale;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const dust: GoldDust[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.25 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.25,
      size: 1.2 + Math.random() * 2,
      alpha: 0.18 + Math.random() * 0.42,
    }));

    const burstAt = (
      x: number,
      y: number,
      color?: string,
      soundVolume = 0
    ) => {
      const chosen =
        color || FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = finaleRef.current ? 56 : 38;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.4 + Math.random() * 4.2;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.4 + Math.random() * 2.2,
          color: Math.random() > 0.28 ? chosen : '#ffffff',
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
        });
      }
      if (soundVolume > 0) {
        playFireworkPop(soundVolume);
      }
    };

    const launchRocket = (x?: number, targetY?: number) => {
      rockets.push({
        x: x ?? width * (0.14 + Math.random() * 0.72),
        y: height + 10,
        vy: -(7.8 + Math.random() * 3.2),
        targetY: targetY ?? height * (0.14 + Math.random() * 0.36),
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
    };

    let wasFinale = finaleRef.current;

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, input, textarea, a, nav')) return;
      burstAt(e.clientX, e.clientY, undefined, 1);
    };
    window.addEventListener('pointerdown', handlePointerDown);

    let frameId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      // Rich trailing dark obsidian veil so fireworks leave luminous gold streaks
      ctx.fillStyle = 'rgba(7, 5, 6, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Gentle falling champagne shimmer dust
      for (const d of dust) {
        d.y += d.vy;
        d.x += d.vx;
        if (d.y > height + 8) {
          d.y = -6;
          d.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(250, 224, 156, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced && finaleRef.current) {
        if (!wasFinale) {
          wasFinale = true;
          burstAt(width * 0.5, height * 0.26, '#fce7b2', 0);
          burstAt(width * 0.24, height * 0.3, '#ffad82', isMusicPlaying() ? 0.36 : 0);
          burstAt(width * 0.76, height * 0.24, '#f2b855', 0);
          launchRocket(width * 0.36, height * 0.22);
          launchRocket(width * 0.64, height * 0.26);
        }
        const launchRate = 34;
        if (tick % launchRate === 0) {
          launchRocket();
        }
      } else if (!finaleRef.current) {
        wasFinale = false;
      }

      // Rockets rising
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.y += r.vy;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          const ambientVol =
            finaleRef.current && isMusicPlaying()
              ? 0.3 + Math.random() * 0.18
              : 0;
          burstAt(r.x, r.y, r.color, ambientVol);
          rockets.splice(i, 1);
        }
      }

      // Exploding sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.042;
        s.vx *= 0.985;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      frameId = window.requestAnimationFrame(render);
    };

    if (!prefersReduced) {
      frameId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Warm obsidian-bronze rooftop gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 88%, rgba(229,169,72,0.22) 0%, rgba(44,28,16,0.65) 36%, #070506 82%)',
        }}
      />

      {/* Live interactive champagne-gold fireworks canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle golden horizon bokeh shimmer */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(229,169,72,0.1) 100%)',
        }}
      />
    </div>
  );
}
