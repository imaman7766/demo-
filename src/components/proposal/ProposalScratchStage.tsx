import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { playChime } from '../../lib/audio';

interface ProposalScratchStageProps {
  recipientName: string;
  onCelebrate: (ox?: number, oy?: number, count?: number) => void;
  onNext: () => void;
}

export function ProposalScratchStage({
  recipientName,
  onCelebrate,
  onNext,
}: ProposalScratchStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const checkCounterRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 420;
    const height = 220;
    canvas.width = width;
    canvas.height = height;

    // Metallic champagne-gold foil layer
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#c8923a');
    grad.addColorStop(0.28, '#ffe29c');
    grad.addColorStop(0.54, '#d99e3e');
    grad.addColorStop(0.8, '#ffebb6');
    grad.addColorStop(1, '#b57b24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle shimmer grain speckles
    for (let i = 0; i < 900; i += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const alpha = Math.random() * 0.16;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(80,46,8,${alpha})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Subtle etched border frame
    ctx.strokeStyle = 'rgba(72,40,8,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, width - 28, height - 28);

    // Etched gold prompt label
    ctx.fillStyle = 'rgba(58,32,6,0.72)';
    ctx.font = 'italic 500 22px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch here with your finger', width / 2, height / 2 - 4);
    ctx.font = '500 12px "DM Sans", sans-serif';
    ctx.fillStyle = 'rgba(58,32,6,0.52)';
    ctx.fillText('A secret note is hidden underneath', width / 2, height / 2 + 22);
  }, []);

  const revealAll = () => {
    if (revealed) return;
    setRevealed(true);
    setProgress(100);
    playChime();
    onCelebrate(0.5, 0.45, 72);
  };

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const scratchAt = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    } else {
      ctx.moveTo(x - 0.5, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPointRef.current = { x, y };
    checkCounterRef.current += 1;

    if (checkCounterRef.current % 6 === 0) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const sampleStride = 16;
      let total = 0;
      for (let i = 3; i < pixels.length; i += 4 * sampleStride) {
        total += 1;
        if (pixels[i] < 128) cleared += 1;
      }
      const pct = Math.min(100, Math.round((cleared / Math.max(1, total)) * 100));
      setProgress(pct);
      if (pct >= 46) {
        revealAll();
      }
    }
  };

  return (
    <div className="animate-stage-in soft-scroll-gold flex h-full w-full flex-col items-center overflow-y-auto px-5 sm:px-8 pt-20 pb-24 text-center">
      <div className="my-auto flex w-full max-w-lg flex-col items-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#f5c56b]/45 bg-[#0b1633]/65 text-[#ffd98e] shadow-[0_0_40px_rgba(245,184,83,0.3)] backdrop-blur-md">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="text-xs tracking-[0.22em] text-[#ffd98e]/90">
          Secret Foil Card · For {recipientName}
        </p>

        <h2 className="font-editorial mt-2.5 text-[clamp(2rem,4.8vw,3.2rem)] font-medium leading-tight text-[#fffaf0]">
          Scratch to reveal <span className="italic text-[#ffd98e]">the truth</span>
        </h2>

        {/* Interactive Gold Foil Scratch Card */}
        <div className="relative mt-7 w-full max-w-[420px] aspect-[420/220] overflow-hidden rounded-3xl border border-[#f5c56b]/55 bg-gradient-to-br from-[#16274f] via-[#0e1938] to-[#080f24] shadow-[0_24px_64px_rgba(245,184,83,0.28)] select-none">
          {/* Hidden romantic confession underneath */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 py-5 text-center">
            <p className="text-xs tracking-[0.22em] text-[#ffd98e]/80">
              My honest confession
            </p>
            <p className="font-editorial mt-3 text-xl sm:text-2xl italic leading-snug text-[#fffaf0]">
              “In every crowd, in every quiet hour, my heart keeps choosing you.”
            </p>
          </div>

          {/* Scratchable metallic gold canvas overlay */}
          <canvas
            ref={canvasRef}
            aria-label="Gold scratch foil card"
            onPointerDown={(e) => {
              if (revealed) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drawingRef.current = true;
              const pt = getCanvasPoint(e.clientX, e.clientY);
              if (pt) scratchAt(pt.x, pt.y);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current || revealed) return;
              const pt = getCanvasPoint(e.clientX, e.clientY);
              if (pt) scratchAt(pt.x, pt.y);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
              lastPointRef.current = null;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
              lastPointRef.current = null;
            }}
            className={`absolute inset-0 h-full w-full touch-none cursor-crosshair transition-opacity duration-700 ${
              revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          />
        </div>

        {!revealed ? (
          <div className="mt-5 flex items-center gap-4 text-xs text-[#c9d4ee]/75">
            <span className="tabular-nums">{progress}% scratched</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={revealAll}
              className="underline decoration-[#f5c56b]/45 underline-offset-4 hover:text-[#ffd98e] cursor-pointer"
            >
              Reveal now
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="animate-stage-in mt-8 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#ffdf99] via-[#f0b44e] to-[#d98c2b] px-8 py-3 text-sm sm:text-base font-semibold text-[#16100a] shadow-[0_14px_42px_rgba(245,184,83,0.44)] transition-all hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            <span>Now, Release a Wish Lantern</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
