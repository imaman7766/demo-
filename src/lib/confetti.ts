export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  alpha: number;
  decay: number;
  shape: 'rect' | 'circle' | 'heart';
}

const PALETTES = {
  birthday: ['#ff7aa2', '#e84c7c', '#ffd98e', '#fff0f5', '#f6c97a', '#ff9eb8'],
  proposal: ['#ffd98e', '#f5b853', '#ff9e5e', '#fff6e0', '#b8d4ff', '#e8a84b'],
  newyear: ['#f9db8e', '#e5a948', '#ffffff', '#ffad85', '#d4d8e2', '#fcebb8'],
} as const;

export type ConfettiTheme = keyof typeof PALETTES;

let particles: ConfettiParticle[] = [];
let frameId: number | null = null;
let activeCanvas: HTMLCanvasElement | null = null;

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s, -s * 0.25, -s * 1.15, -s * 1.05, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 1.15, -s * 1.05, s, -s * 0.25, 0, s * 0.45);
  ctx.fill();
}

function step() {
  if (!activeCanvas) {
    frameId = null;
    return;
  }

  const ctx = activeCanvas.getContext('2d');
  if (!ctx) {
    frameId = null;
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const next: ConfettiParticle[] = [];
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14;
    p.vx *= 0.986;
    p.rotation += p.rotationSpeed;
    p.alpha -= p.decay;

    if (p.alpha <= 0) continue;
    next.push(p);

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    if (p.shape === 'heart') {
      drawHeart(ctx, p.size * 1.1);
    } else if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.5);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  particles = next;
  if (particles.length > 0) {
    frameId = window.requestAnimationFrame(step);
  } else {
    ctx.clearRect(0, 0, width, height);
    frameId = null;
  }
}

export function fireConfetti(
  canvas: HTMLCanvasElement | null,
  originXRatio = 0.5,
  originYRatio = 0.45,
  count = 64,
  theme: ConfettiTheme = 'birthday'
): void {
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  activeCanvas = canvas;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const ox = width * originXRatio;
  const oy = height * originYRatio;

  const palette = PALETTES[theme];

  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3.2 + Math.random() * 8.6;
    const roll = Math.random();
    particles.push({
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.4,
      size: 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.22,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: 0.008 + Math.random() * 0.008,
      shape: roll > 0.62 ? 'heart' : roll > 0.28 ? 'rect' : 'circle',
    });
  }

  if (frameId === null) {
    frameId = window.requestAnimationFrame(step);
  }
}
