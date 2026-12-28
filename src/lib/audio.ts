// Lightweight synthesized Web Audio API music box & tactile SFX (no external audio URLs).

let audioCtx: AudioContext | null = null;
let melodyTimer: number | null = null;
let isPlayingState = false;
let stepIndex = 0;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

// Gentle music box interpretation of the classic birthday tune in soft F major
const MELODY: Array<{ freq: number; dur: number; bass?: number }> = [
  { freq: 261.63, dur: 0.42, bass: 174.61 }, // C4
  { freq: 261.63, dur: 0.28 },
  { freq: 293.66, dur: 0.72 }, // D4
  { freq: 261.63, dur: 0.72 }, // C4
  { freq: 349.23, dur: 0.72, bass: 174.61 }, // F4
  { freq: 329.63, dur: 1.25, bass: 130.81 }, // E4

  { freq: 261.63, dur: 0.42, bass: 130.81 }, // C4
  { freq: 261.63, dur: 0.28 },
  { freq: 293.66, dur: 0.72 }, // D4
  { freq: 261.63, dur: 0.72 }, // C4
  { freq: 392.0, dur: 0.72, bass: 196.0 }, // G4
  { freq: 349.23, dur: 1.25, bass: 174.61 }, // F4

  { freq: 261.63, dur: 0.42, bass: 174.61 }, // C4
  { freq: 261.63, dur: 0.28 },
  { freq: 523.25, dur: 0.72, bass: 174.61 }, // C5
  { freq: 440.0, dur: 0.72 }, // A4
  { freq: 349.23, dur: 0.72, bass: 233.08 }, // F4
  { freq: 329.63, dur: 0.72 }, // E4
  { freq: 293.66, dur: 1.05, bass: 233.08 }, // D4

  { freq: 466.16, dur: 0.42, bass: 233.08 }, // Bb4
  { freq: 466.16, dur: 0.28 },
  { freq: 440.0, dur: 0.72, bass: 174.61 }, // A4
  { freq: 349.23, dur: 0.72 }, // F4
  { freq: 392.0, dur: 0.72, bass: 196.0 }, // G4
  { freq: 349.23, dur: 1.5, bass: 174.61 }, // F4
];

function playMusicBoxTone(freq: number, duration: number, gainLevel = 0.065) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(duration * 1.4, 0.55));

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration * 1.5 + 0.1);
  overtone.stop(now + duration * 1.5 + 0.1);
}

function scheduleNextNote() {
  if (!isPlayingState) return;
  const note = MELODY[stepIndex % MELODY.length];
  playMusicBoxTone(note.freq, note.dur, 0.055);
  if (note.bass) {
    playMusicBoxTone(note.bass, note.dur * 1.7, 0.022);
  }
  stepIndex += 1;
  melodyTimer = window.setTimeout(scheduleNextNote, note.dur * 860);
}

export function startMusic(): void {
  if (isPlayingState) return;
  ensureContext();
  isPlayingState = true;
  scheduleNextNote();
}

export function stopMusic(): void {
  isPlayingState = false;
  if (melodyTimer !== null) {
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
  }
}

export function isMusicPlaying(): boolean {
  return isPlayingState;
}

export function playBalloonPop(): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(90, now + 0.09);

  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);

  // Quick soft air puff
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.12, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
}

export function playCandleBlow(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.28);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, now);
  filter.frequency.exponentialRampToValueAtTime(280, now + 0.28);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.13, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
}

export function playChime(): void {
  playMusicBoxTone(523.25, 0.5, 0.045);
  window.setTimeout(() => playMusicBoxTone(659.25, 0.65, 0.04), 90);
  window.setTimeout(() => playMusicBoxTone(783.99, 0.9, 0.035), 180);
}
