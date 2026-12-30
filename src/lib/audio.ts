// Lightweight synthesized Web Audio API soundtracks & tactile SFX (no external audio URLs).
// Birthday: classic F-major music box tune.
// Proposal: romantic twilight felt-piano arpeggio with warm ambient pad & harp glissando in D major.

export type MusicMode = 'birthday' | 'proposal';

let audioCtx: AudioContext | null = null;
let melodyTimer: number | null = null;
let noteTimers: number[] = [];
let isPlayingState = false;
let stepIndex = 0;
let currentMode: MusicMode = 'proposal';

function clearScheduledAudio(): void {
  if (melodyTimer !== null) {
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
  }
  noteTimers.forEach((id) => window.clearTimeout(id));
  noteTimers = [];
}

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

// ---------- BIRTHDAY TRACK: Classic F-major Music Box ----------
const BIRTHDAY_MELODY: Array<{ freq: number; dur: number; bass?: number }> = [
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

// ---------- PROPOSAL TRACK: Romantic Felt-Piano & Warm String Pad (D major) ----------
interface ProposalBar {
  pad: number[]; // Sustained warm chord notes
  notes: Array<{ freq: number; ms: number; dur: number; gain?: number }>;
  lengthMs: number;
}

const PROPOSAL_BARS: ProposalBar[] = [
  // Dmaj7 — gentle dawn longing
  {
    pad: [146.83, 220.0, 277.18], // D3 A3 C#4
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.8, gain: 0.048 }, // D4
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 }, // F#4
      { freq: 440.0, ms: 840, dur: 1.9, gain: 0.05 }, // A4
      { freq: 554.37, ms: 1260, dur: 2.2, gain: 0.056 }, // C#5
      { freq: 440.0, ms: 1850, dur: 1.6, gain: 0.042 }, // A4
      { freq: 587.33, ms: 2350, dur: 2.1, gain: 0.052 }, // D5
    ],
  },
  // A/C# — soft yearning resolution
  {
    pad: [138.59, 220.0, 277.18], // C#3 A3 C#4
    lengthMs: 3200,
    notes: [
      { freq: 554.37, ms: 0, dur: 2.0, gain: 0.054 }, // C#5
      { freq: 440.0, ms: 460, dur: 1.5, gain: 0.042 }, // A4
      { freq: 329.63, ms: 900, dur: 1.6, gain: 0.042 }, // E4
      { freq: 493.88, ms: 1380, dur: 1.8, gain: 0.048 }, // B4
      { freq: 440.0, ms: 2050, dur: 2.1, gain: 0.05 }, // A4
      { freq: 369.99, ms: 2620, dur: 1.6, gain: 0.04 }, // F#4
    ],
  },
  // Bm7 — tender emotional heart
  {
    pad: [123.47, 185.0, 293.66], // B2 F#3 D4
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.7, gain: 0.046 }, // D4
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 }, // F#4
      { freq: 493.88, ms: 860, dur: 1.9, gain: 0.052 }, // B4
      { freq: 587.33, ms: 1360, dur: 2.3, gain: 0.056 }, // D5
      { freq: 659.25, ms: 1980, dur: 1.9, gain: 0.054 }, // E5
      { freq: 554.37, ms: 2560, dur: 1.8, gain: 0.048 }, // C#5
    ],
  },
  // Gmaj7 — luminous hope under lanterns
  {
    pad: [196.0, 246.94, 369.99], // G3 B3 F#4
    lengthMs: 3200,
    notes: [
      { freq: 493.88, ms: 0, dur: 2.0, gain: 0.052 }, // B4
      { freq: 392.0, ms: 460, dur: 1.6, gain: 0.042 }, // G4
      { freq: 587.33, ms: 920, dur: 2.1, gain: 0.054 }, // D5
      { freq: 739.99, ms: 1460, dur: 2.5, gain: 0.052 }, // F#5
      { freq: 659.25, ms: 2150, dur: 1.9, gain: 0.046 }, // E5
      { freq: 587.33, ms: 2680, dur: 1.7, gain: 0.042 }, // D5
    ],
  },
  // Em7 — quiet breath
  {
    pad: [164.81, 246.94, 293.66], // E3 B3 D4
    lengthMs: 3000,
    notes: [
      { freq: 329.63, ms: 0, dur: 1.8, gain: 0.046 }, // E4
      { freq: 392.0, ms: 440, dur: 1.6, gain: 0.044 }, // G4
      { freq: 493.88, ms: 880, dur: 1.8, gain: 0.05 }, // B4
      { freq: 587.33, ms: 1400, dur: 2.0, gain: 0.05 }, // D5
      { freq: 493.88, ms: 2150, dur: 1.9, gain: 0.044 }, // B4
    ],
  },
  // A7sus4 -> A7 — warm golden resolve back into D
  {
    pad: [110.0, 220.0, 329.63], // A2 A3 E4
    lengthMs: 3400,
    notes: [
      { freq: 392.0, ms: 0, dur: 1.7, gain: 0.046 }, // G4
      { freq: 440.0, ms: 440, dur: 1.6, gain: 0.046 }, // A4
      { freq: 587.33, ms: 900, dur: 1.9, gain: 0.052 }, // D5
      { freq: 554.37, ms: 1750, dur: 2.4, gain: 0.054 }, // C#5
      { freq: 440.0, ms: 2480, dur: 2.2, gain: 0.042 }, // A4
    ],
  },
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

// Warm felt-piano tone with subtle low-pass warmth & shimmer echo
function playFeltPianoTone(freq: number, duration: number, gainLevel = 0.05) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const oscMain = ctx.createOscillator();
  const oscSoft = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscMain.type = 'triangle';
  oscMain.frequency.setValueAtTime(freq, now);

  // Subtle warm chorus detune
  oscSoft.type = 'sine';
  oscSoft.frequency.setValueAtTime(freq * 1.0022, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 4.2, 2400), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.6, 520), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.045);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscMain.connect(filter);
  oscSoft.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  oscMain.start(now);
  oscSoft.start(now);
  oscMain.stop(now + duration + 0.12);
  oscSoft.stop(now + duration + 0.12);
}

// Lush warm ambient pad chord drifting beneath the piano
function playWarmPad(freqs: number[], durationSec: number) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(640, now);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.028, now + 0.9);
  master.gain.setValueAtTime(0.024, now + durationSec * 0.65);
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.6);

  filter.connect(master);
  master.connect(ctx.destination);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * (idx === 1 ? 0.9985 : 1.0012), now);
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + durationSec + 0.7);
  });
}

function scheduleNextStep() {
  if (!isPlayingState) return;

  if (currentMode === 'birthday') {
    const note = BIRTHDAY_MELODY[stepIndex % BIRTHDAY_MELODY.length];
    playMusicBoxTone(note.freq, note.dur, 0.055);
    if (note.bass) {
      playMusicBoxTone(note.bass, note.dur * 1.7, 0.022);
    }
    stepIndex += 1;
    melodyTimer = window.setTimeout(scheduleNextStep, note.dur * 860);
    return;
  }

  // Proposal romantic twilight piano & string pad
  const bar = PROPOSAL_BARS[stepIndex % PROPOSAL_BARS.length];
  playWarmPad(bar.pad, bar.lengthMs / 1000);
  noteTimers = bar.notes.map((n) =>
    window.setTimeout(() => {
      if (isPlayingState && currentMode === 'proposal') {
        playFeltPianoTone(n.freq, n.dur, n.gain ?? 0.048);
      }
    }, n.ms)
  );

  stepIndex += 1;
  melodyTimer = window.setTimeout(scheduleNextStep, bar.lengthMs);
}

export function setMusicMode(mode: MusicMode): void {
  if (currentMode === mode) return;
  currentMode = mode;
  stepIndex = 0;

  if (isPlayingState) {
    clearScheduledAudio();
    scheduleNextStep();
  }
}

export function startMusic(mode?: MusicMode): void {
  if (mode) {
    currentMode = mode;
  }
  if (isPlayingState) return;
  ensureContext();
  isPlayingState = true;
  stepIndex = 0;
  scheduleNextStep();
}

export function stopMusic(): void {
  isPlayingState = false;
  clearScheduledAudio();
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
  if (currentMode === 'proposal') {
    // Shimmering dreamy harp glissando in Dmaj9
    const harp = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];
    harp.forEach((freq, idx) => {
      window.setTimeout(() => {
        playFeltPianoTone(freq, 1.35, 0.036 - idx * 0.002);
      }, idx * 72);
    });
    return;
  }

  playMusicBoxTone(523.25, 0.5, 0.045);
  window.setTimeout(() => playMusicBoxTone(659.25, 0.65, 0.04), 90);
  window.setTimeout(() => playMusicBoxTone(783.99, 0.9, 0.035), 180);
}
