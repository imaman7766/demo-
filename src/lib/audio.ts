// Lightweight synthesized Web Audio API soundtracks & tactile SFX (no external audio URLs).
// Birthday: classic F-major music box tune.
// Proposal: romantic twilight felt-piano arpeggio with warm ambient pad & harp glissando in D major.
// New Year: festive midnight gala celebration (bright Auld Lang Syne piano/bell anthem, warm pad,
// bass pulse, champagne fizz shimmer, rising countdown ticks, crystal toast clink & realistic fireworks).

export type MusicMode = 'birthday' | 'proposal' | 'newyear';

let audioCtx: AudioContext | null = null;
let melodyTimer: number | null = null;
let noteTimers: number[] = [];
let isPlayingState = false;
let stepIndex = 0;
let currentMode: MusicMode = 'newyear';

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
  { freq: 261.63, dur: 0.42, bass: 174.61 },
  { freq: 261.63, dur: 0.28 },
  { freq: 293.66, dur: 0.72 },
  { freq: 261.63, dur: 0.72 },
  { freq: 349.23, dur: 0.72, bass: 174.61 },
  { freq: 329.63, dur: 1.25, bass: 130.81 },
  { freq: 261.63, dur: 0.42, bass: 130.81 },
  { freq: 261.63, dur: 0.28 },
  { freq: 293.66, dur: 0.72 },
  { freq: 261.63, dur: 0.72 },
  { freq: 392.0, dur: 0.72, bass: 196.0 },
  { freq: 349.23, dur: 1.25, bass: 174.61 },
  { freq: 261.63, dur: 0.42, bass: 174.61 },
  { freq: 261.63, dur: 0.28 },
  { freq: 523.25, dur: 0.72, bass: 174.61 },
  { freq: 440.0, dur: 0.72 },
  { freq: 349.23, dur: 0.72, bass: 233.08 },
  { freq: 329.63, dur: 0.72 },
  { freq: 293.66, dur: 1.05, bass: 233.08 },
  { freq: 466.16, dur: 0.42, bass: 233.08 },
  { freq: 466.16, dur: 0.28 },
  { freq: 440.0, dur: 0.72, bass: 174.61 },
  { freq: 349.23, dur: 0.72 },
  { freq: 392.0, dur: 0.72, bass: 196.0 },
  { freq: 349.23, dur: 1.5, bass: 174.61 },
];

// ---------- PROPOSAL TRACK: Romantic Felt-Piano & Warm String Pad (D major) ----------
interface ProposalBar {
  pad: number[];
  notes: Array<{ freq: number; ms: number; dur: number; gain?: number }>;
  lengthMs: number;
}

const PROPOSAL_BARS: ProposalBar[] = [
  {
    pad: [146.83, 220.0, 277.18],
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.8, gain: 0.048 },
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 },
      { freq: 440.0, ms: 840, dur: 1.9, gain: 0.05 },
      { freq: 554.37, ms: 1260, dur: 2.2, gain: 0.056 },
      { freq: 440.0, ms: 1850, dur: 1.6, gain: 0.042 },
      { freq: 587.33, ms: 2350, dur: 2.1, gain: 0.052 },
    ],
  },
  {
    pad: [138.59, 220.0, 277.18],
    lengthMs: 3200,
    notes: [
      { freq: 554.37, ms: 0, dur: 2.0, gain: 0.054 },
      { freq: 440.0, ms: 460, dur: 1.5, gain: 0.042 },
      { freq: 329.63, ms: 900, dur: 1.6, gain: 0.042 },
      { freq: 493.88, ms: 1380, dur: 1.8, gain: 0.048 },
      { freq: 440.0, ms: 2050, dur: 2.1, gain: 0.05 },
      { freq: 369.99, ms: 2620, dur: 1.6, gain: 0.04 },
    ],
  },
  {
    pad: [123.47, 185.0, 293.66],
    lengthMs: 3200,
    notes: [
      { freq: 293.66, ms: 0, dur: 1.7, gain: 0.046 },
      { freq: 369.99, ms: 420, dur: 1.6, gain: 0.044 },
      { freq: 493.88, ms: 860, dur: 1.9, gain: 0.052 },
      { freq: 587.33, ms: 1360, dur: 2.3, gain: 0.056 },
      { freq: 659.25, ms: 1980, dur: 1.9, gain: 0.054 },
      { freq: 554.37, ms: 2560, dur: 1.8, gain: 0.048 },
    ],
  },
  {
    pad: [196.0, 246.94, 369.99],
    lengthMs: 3200,
    notes: [
      { freq: 493.88, ms: 0, dur: 2.0, gain: 0.052 },
      { freq: 392.0, ms: 460, dur: 1.6, gain: 0.042 },
      { freq: 587.33, ms: 920, dur: 2.1, gain: 0.054 },
      { freq: 739.99, ms: 1460, dur: 2.5, gain: 0.052 },
      { freq: 659.25, ms: 2150, dur: 1.9, gain: 0.046 },
      { freq: 587.33, ms: 2680, dur: 1.7, gain: 0.042 },
    ],
  },
  {
    pad: [164.81, 246.94, 293.66],
    lengthMs: 3000,
    notes: [
      { freq: 329.63, ms: 0, dur: 1.8, gain: 0.046 },
      { freq: 392.0, ms: 440, dur: 1.6, gain: 0.044 },
      { freq: 493.88, ms: 880, dur: 1.8, gain: 0.05 },
      { freq: 587.33, ms: 1400, dur: 2.0, gain: 0.05 },
      { freq: 493.88, ms: 2150, dur: 1.9, gain: 0.044 },
    ],
  },
  {
    pad: [110.0, 220.0, 329.63],
    lengthMs: 3400,
    notes: [
      { freq: 392.0, ms: 0, dur: 1.7, gain: 0.046 },
      { freq: 440.0, ms: 440, dur: 1.6, gain: 0.046 },
      { freq: 587.33, ms: 900, dur: 1.9, gain: 0.052 },
      { freq: 554.37, ms: 1750, dur: 2.4, gain: 0.054 },
      { freq: 440.0, ms: 2480, dur: 2.2, gain: 0.042 },
    ],
  },
];

// ---------- NEW YEAR TRACK: Festive Midnight Gala (G major Auld Lang Syne) ----------
interface NewYearBar {
  pad: number[];
  bass: Array<{ freq: number; ms: number; dur: number }>;
  melody: Array<{ freq: number; ms: number; dur: number; gain?: number }>;
  arp: number[];
  lengthMs: number;
  shimmer?: boolean;
}

const NY_BEAT = 510; // ~118 BPM joyful gala tempo
const NY_BAR = NY_BEAT * 4;

const NEWYEAR_BARS: NewYearBar[] = [
  // Verse 1: Should auld acquaintance be forgot
  {
    pad: [196.0, 246.94, 293.66, 392.0],
    bass: [
      { freq: 98.0, ms: 0, dur: 0.9 },
      { freq: 146.83, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [392.0, 493.88, 587.33, 783.99],
    melody: [
      { freq: 392.0, ms: 0, dur: 0.82, gain: 0.088 },
      { freq: 392.0, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.072 },
      { freq: 392.0, ms: NY_BEAT * 2, dur: 0.58, gain: 0.082 },
      { freq: 493.88, ms: NY_BEAT * 3, dur: 0.62, gain: 0.086 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [146.83, 220.0, 293.66, 369.99],
    bass: [
      { freq: 73.42, ms: 0, dur: 0.9 },
      { freq: 110.0, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [293.66, 369.99, 440.0, 587.33],
    melody: [
      { freq: 440.0, ms: 0, dur: 0.82, gain: 0.085 },
      { freq: 392.0, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.07 },
      { freq: 440.0, ms: NY_BEAT * 2, dur: 0.58, gain: 0.08 },
      { freq: 493.88, ms: NY_BEAT * 3, dur: 0.62, gain: 0.085 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [196.0, 246.94, 293.66, 493.88],
    bass: [
      { freq: 98.0, ms: 0, dur: 0.9 },
      { freq: 123.47, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [392.0, 493.88, 587.33, 783.99],
    melody: [
      { freq: 392.0, ms: 0, dur: 0.82, gain: 0.088 },
      { freq: 392.0, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.074 },
      { freq: 493.88, ms: NY_BEAT * 2, dur: 0.58, gain: 0.084 },
      { freq: 587.33, ms: NY_BEAT * 3, dur: 0.68, gain: 0.09 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [130.81, 196.0, 246.94, 329.63], // Sparkling Cmaj7 lift
    bass: [
      { freq: 130.81, ms: 0, dur: 1.05 },
      { freq: 98.0, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [523.25, 659.25, 783.99, 987.77],
    melody: [
      { freq: 659.25, ms: 0, dur: 1.35, gain: 0.094 },
      { freq: 659.25, ms: NY_BEAT * 3, dur: 0.58, gain: 0.085 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  // High joyous answer
  {
    pad: [196.0, 246.94, 293.66, 392.0],
    bass: [
      { freq: 98.0, ms: 0, dur: 0.9 },
      { freq: 146.83, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [392.0, 493.88, 587.33, 783.99],
    melody: [
      { freq: 587.33, ms: 0, dur: 0.82, gain: 0.092 },
      { freq: 493.88, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.075 },
      { freq: 493.88, ms: NY_BEAT * 2, dur: 0.58, gain: 0.084 },
      { freq: 392.0, ms: NY_BEAT * 3, dur: 0.62, gain: 0.082 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [146.83, 220.0, 293.66, 369.99],
    bass: [
      { freq: 73.42, ms: 0, dur: 0.9 },
      { freq: 110.0, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [293.66, 369.99, 440.0, 587.33],
    melody: [
      { freq: 440.0, ms: 0, dur: 0.82, gain: 0.088 },
      { freq: 392.0, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.072 },
      { freq: 440.0, ms: NY_BEAT * 2, dur: 0.58, gain: 0.082 },
      { freq: 493.88, ms: NY_BEAT * 3, dur: 0.62, gain: 0.088 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [164.81, 246.94, 329.63, 392.0], // Em -> C warmth
    bass: [
      { freq: 82.41, ms: 0, dur: 0.9 },
      { freq: 130.81, ms: NY_BEAT * 2, dur: 0.85 },
    ],
    arp: [329.63, 392.0, 493.88, 659.25],
    melody: [
      { freq: 392.0, ms: 0, dur: 0.82, gain: 0.086 },
      { freq: 329.63, ms: NY_BEAT * 1.5, dur: 0.34, gain: 0.072 },
      { freq: 329.63, ms: NY_BEAT * 2, dur: 0.58, gain: 0.078 },
      { freq: 293.66, ms: NY_BEAT * 3, dur: 0.62, gain: 0.082 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
  },
  {
    pad: [196.0, 246.94, 293.66, 440.0], // Bright Gadd9 turnaround
    bass: [
      { freq: 98.0, ms: 0, dur: 1.1 },
      { freq: 146.83, ms: NY_BEAT * 2, dur: 0.8 },
    ],
    arp: [392.0, 493.88, 587.33, 880.0],
    melody: [
      { freq: 392.0, ms: 0, dur: 1.15, gain: 0.095 },
      { freq: 783.99, ms: NY_BEAT * 2, dur: 0.72, gain: 0.056 },
      { freq: 293.66, ms: NY_BEAT * 3, dur: 0.52, gain: 0.078 },
    ],
    lengthMs: NY_BAR,
    shimmer: true,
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

// Bright festive celesta-bell & grand piano chime for New Year celebration
function playChampagneBell(freq: number, duration: number, gainLevel = 0.082) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const body = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const sparkle = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const harmGain = ctx.createGain();
  const sparkGain = ctx.createGain();

  body.type = 'triangle';
  body.frequency.setValueAtTime(freq, now);

  harmonic.type = 'sine';
  harmonic.frequency.setValueAtTime(freq * 2, now);
  harmGain.gain.setValueAtTime(0.32, now);
  harmGain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(duration * 0.9, 0.35));

  sparkle.type = 'sine';
  sparkle.frequency.setValueAtTime(freq * 3, now);
  sparkGain.gain.setValueAtTime(0.14, now);
  sparkGain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(duration * 0.45, 0.2));

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 7, 5600), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 950), now + Math.max(duration, 0.45));

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(duration * 1.45, 0.72));

  body.connect(filter);
  harmonic.connect(harmGain);
  harmGain.connect(filter);
  sparkle.connect(sparkGain);
  sparkGain.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  body.start(now);
  harmonic.start(now);
  sparkle.start(now);
  const stopAt = now + Math.max(duration * 1.55, 0.85);
  body.stop(stopAt);
  harmonic.stop(stopAt);
  sparkle.stop(stopAt);
}

// Warm celebratory bass octave pulse for gala energy
function playGalaBassPulse(freq: number, duration: number, gainLevel = 0.088) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 2, now);
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(360, now);
  filter.frequency.exponentialRampToValueAtTime(160, now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainLevel, now + 0.028);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  sub.start(now);
  osc.stop(now + duration + 0.08);
  sub.stop(now + duration + 0.08);
}

// Delicate champagne sparkle shaker on off-beats
function playChampagneShimmer(gainLevel = 0.018) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const bufferSize = Math.floor(ctx.sampleRate * 0.055);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.4);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(6200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainLevel, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

  src.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

function playWarmPad(
  freqs: number[],
  durationSec: number,
  gainLevel = 0.028,
  cutoffHz = 680
) {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoffHz, now);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(gainLevel, now + 0.45);
  master.gain.setValueAtTime(gainLevel * 0.88, now + durationSec * 0.65);
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.55);

  filter.connect(master);
  master.connect(ctx.destination);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f * (idx % 2 === 1 ? 0.9982 : 1.0018), now);
    osc.connect(filter);
    osc.start(now);
    osc.stop(now + durationSec + 0.65);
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

  if (currentMode === 'newyear') {
    const bar = NEWYEAR_BARS[stepIndex % NEWYEAR_BARS.length];
    // Full warm brassy gala pad swell
    playWarmPad(bar.pad, bar.lengthMs / 1000, 0.042, 1650);

    const timers: number[] = [];

    // Celebratory bass pulse on beats 1 & 3
    bar.bass.forEach((b) => {
      timers.push(
        window.setTimeout(() => {
          if (isPlayingState && currentMode === 'newyear') {
            playGalaBassPulse(b.freq, b.dur, 0.09);
          }
        }, b.ms)
      );
    });

    // Bright glittering arpeggio sparkles across the bar
    bar.arp.forEach((freq, idx) => {
      const ms = idx * (NY_BEAT * 0.5);
      timers.push(
        window.setTimeout(() => {
          if (isPlayingState && currentMode === 'newyear') {
            playChampagneBell(freq, 0.42, 0.024);
          }
        }, ms)
      );
      timers.push(
        window.setTimeout(() => {
          if (isPlayingState && currentMode === 'newyear') {
            playChampagneBell(freq * 2, 0.35, 0.013);
          }
        }, ms + NY_BEAT * 2)
      );
    });

    // Bold lead Auld Lang Syne gala melody
    bar.melody.forEach((n) => {
      timers.push(
        window.setTimeout(() => {
          if (isPlayingState && currentMode === 'newyear') {
            playChampagneBell(n.freq, n.dur, n.gain ?? 0.086);
          }
        }, n.ms)
      );
    });

    // Gentle champagne fizz shimmer on beats 2 & 4
    if (bar.shimmer) {
      [NY_BEAT, NY_BEAT * 3].forEach((ms) => {
        timers.push(
          window.setTimeout(() => {
            if (isPlayingState && currentMode === 'newyear') {
              playChampagneShimmer(0.018);
            }
          }, ms)
        );
      });
    }

    noteTimers = timers;
    stepIndex += 1;
    melodyTimer = window.setTimeout(scheduleNextStep, bar.lengthMs);
    return;
  }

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
  if (mode && mode !== currentMode) {
    setMusicMode(mode);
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

export function playFireworkPop(scale = 1): void {
  const ctx = scale < 1 ? audioCtx : ensureContext();
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const vol = Math.max(0.12, Math.min(1.2, scale));
  const pitchJitter = 0.86 + Math.random() * 0.28;

  // 1. Warm distant firework boom (sub thump)
  const boom = ctx.createOscillator();
  const boomGain = ctx.createGain();
  boom.type = 'sine';
  boom.frequency.setValueAtTime(140 * pitchJitter, now);
  boom.frequency.exponentialRampToValueAtTime(34 * pitchJitter, now + 0.34);
  boomGain.gain.setValueAtTime(0.18 * vol, now);
  boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  boom.connect(boomGain);
  boomGain.connect(ctx.destination);
  boom.start(now);
  boom.stop(now + 0.42);

  // 2. Crisp mid burst shell
  const bufferSize = Math.floor(ctx.sampleRate * 0.26);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1750 * pitchJitter, now);
  filter.frequency.exponentialRampToValueAtTime(260, now + 0.26);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.12 * vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);

  // 3. Golden crackle sparkles
  const crackleCount = scale < 1 ? 3 : 5;
  for (let s = 0; s < crackleCount; s += 1) {
    const delay = 0.08 + Math.random() * 0.32;
    const sparkSize = Math.floor(ctx.sampleRate * 0.035);
    const sparkBuf = ctx.createBuffer(1, sparkSize, ctx.sampleRate);
    const sData = sparkBuf.getChannelData(0);
    for (let i = 0; i < sparkSize; i += 1) {
      sData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sparkSize, 3);
    }
    const sparkSrc = ctx.createBufferSource();
    sparkSrc.buffer = sparkBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3600 + Math.random() * 2400, now + delay);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime((0.045 + Math.random() * 0.025) * vol, now + delay);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.035);
    sparkSrc.connect(hp);
    hp.connect(sGain);
    sGain.connect(ctx.destination);
    sparkSrc.start(now + delay);
  }
}

export function playCountdownTick(final = false, count?: number): void {
  const ctx = ensureContext();
  if (!ctx) return;
  if (final) {
    // Grand midnight clock chime + sparkling major-9th fanfare + warm swell
    playWarmPad([196.0, 246.94, 293.66, 392.0, 440.0], 2.4, 0.06, 2200);
    playGalaBassPulse(98.0, 1.1, 0.14);
    const chord = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      window.setTimeout(() => {
        playChampagneBell(freq, 1.7, 0.082 - idx * 0.005);
      }, idx * 72);
    });
    return;
  }

  // Rising tension clockwork tick + warm bass heartbeat
  const pitchByCount = count === 3 ? 392.0 : count === 2 ? 440.0 : count === 1 ? 493.88 : 392.0;
  playGalaBassPulse(98.0, 0.28, 0.11);
  playChampagneBell(pitchByCount, 0.48, 0.092);
  playChampagneShimmer(0.04);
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
    const harp = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];
    harp.forEach((freq, idx) => {
      window.setTimeout(() => {
        playFeltPianoTone(freq, 1.35, 0.036 - idx * 0.002);
      }, idx * 72);
    });
    return;
  }

  if (currentMode === 'newyear') {
    // Sparkling crystal toast clink + rising golden bell shimmer
    playChampagneShimmer(0.045);
    const chimes = [587.33, 783.99, 987.77, 1174.66];
    chimes.forEach((freq, idx) => {
      window.setTimeout(() => {
        playChampagneBell(freq, 1.15, 0.068 - idx * 0.008);
      }, idx * 58);
    });
    return;
  }

  playMusicBoxTone(523.25, 0.5, 0.045);
  window.setTimeout(() => playMusicBoxTone(659.25, 0.65, 0.04), 90);
  window.setTimeout(() => playMusicBoxTone(783.99, 0.9, 0.035), 180);
}
