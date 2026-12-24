/**
 * Classic Christmas Carol Web Audio synthesizer (Jingle Bells & We Wish You a Merry Christmas)
 * with warm winter chords, music-box celesta lead, and sparkling holiday bell chimes.
 * Driven dynamically by page scrolling when enabled.
 */

export interface NoteEvent {
  midi: number;
  durationBeats: number;
  velocity: number;
}

export interface CarolBar {
  beats: number;
  chordMidi: number[];
  notes: NoteEvent[];
}

export const TEMPO_BPM = 114;
export const SECONDS_PER_BEAT = 60 / TEMPO_BPM;
export const SCROLL_STOP_DELAY_MS = 260;
export const SCROLL_CHIME_DISTANCE_PX = 150;
export const SCROLL_CHIME_MIN_INTERVAL_MS = 180;

// C-major / F-major / G7 / D7 / Am / E7 warm winter pad voicings
const CHORD_C = [48, 55, 60, 64];   // C3, G3, C4, E4
const CHORD_F = [53, 57, 60, 65];   // F3, A3, C4, F4
const CHORD_G7 = [55, 59, 62, 65];  // G3, B3, D4, F4
const CHORD_D7 = [50, 57, 60, 66];  // D3, A3, C4, F#4
const CHORD_DM7 = [50, 53, 57, 60]; // D3, F3, A3, C4
const CHORD_E7 = [52, 56, 59, 62];  // E3, G#3, B3, D4
const CHORD_AM = [57, 60, 64, 67];  // A3, C4, E4, G4

/**
 * Unmistakable classic Christmas Carol medley:
 * 1. "Jingle Bells" chorus (16 bars in 4/4)
 * 2. "We Wish You a Merry Christmas" (pickup + 8 bars in 3/4)
 */
export const CAROL_BARS: readonly CarolBar[] = [
  // --- Jingle Bells ---
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 }, // E5
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 2, velocity: 0.84 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 2, velocity: 0.84 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },   // E5
      { midi: 79, durationBeats: 1, velocity: 0.86 },  // G5
      { midi: 72, durationBeats: 1.5, velocity: 0.82 },// C5
      { midi: 74, durationBeats: 0.5, velocity: 0.74 },// D5
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [{ midi: 76, durationBeats: 4, velocity: 0.88 }], // E5
  },
  {
    beats: 4,
    chordMidi: CHORD_F,
    notes: [
      { midi: 77, durationBeats: 1, velocity: 0.82 },  // F5
      { midi: 77, durationBeats: 1, velocity: 0.8 },
      { midi: 77, durationBeats: 1.5, velocity: 0.84 },
      { midi: 77, durationBeats: 0.5, velocity: 0.76 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 77, durationBeats: 1, velocity: 0.82 },  // F5
      { midi: 76, durationBeats: 1, velocity: 0.8 },   // E5
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 0.5, velocity: 0.74 },
      { midi: 76, durationBeats: 0.5, velocity: 0.74 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_D7,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },  // E5
      { midi: 74, durationBeats: 1, velocity: 0.78 }, // D5
      { midi: 74, durationBeats: 1, velocity: 0.78 }, // D5
      { midi: 76, durationBeats: 1, velocity: 0.82 }, // E5
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_G7,
    notes: [
      { midi: 74, durationBeats: 2, velocity: 0.82 }, // D5
      { midi: 79, durationBeats: 2, velocity: 0.86 }, // G5
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 2, velocity: 0.84 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 2, velocity: 0.84 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.8 },
      { midi: 79, durationBeats: 1, velocity: 0.86 },
      { midi: 72, durationBeats: 1.5, velocity: 0.82 },
      { midi: 74, durationBeats: 0.5, velocity: 0.74 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [{ midi: 76, durationBeats: 4, velocity: 0.88 }],
  },
  {
    beats: 4,
    chordMidi: CHORD_F,
    notes: [
      { midi: 77, durationBeats: 1, velocity: 0.82 },
      { midi: 77, durationBeats: 1, velocity: 0.8 },
      { midi: 77, durationBeats: 1.5, velocity: 0.84 },
      { midi: 77, durationBeats: 0.5, velocity: 0.76 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [
      { midi: 77, durationBeats: 1, velocity: 0.82 },
      { midi: 76, durationBeats: 1, velocity: 0.8 },
      { midi: 76, durationBeats: 1, velocity: 0.78 },
      { midi: 76, durationBeats: 0.5, velocity: 0.74 },
      { midi: 76, durationBeats: 0.5, velocity: 0.74 },
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_G7,
    notes: [
      { midi: 79, durationBeats: 1, velocity: 0.84 }, // G5
      { midi: 79, durationBeats: 1, velocity: 0.82 },
      { midi: 77, durationBeats: 1, velocity: 0.8 },  // F5
      { midi: 74, durationBeats: 1, velocity: 0.78 }, // D5
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [{ midi: 72, durationBeats: 3.5, velocity: 0.86 }], // C5
  },

  // --- We Wish You a Merry Christmas ---
  {
    beats: 1,
    chordMidi: CHORD_C,
    notes: [{ midi: 67, durationBeats: 1, velocity: 0.74 }], // G4 pickup
  },
  {
    beats: 3,
    chordMidi: CHORD_C,
    notes: [
      { midi: 72, durationBeats: 1, velocity: 0.82 },   // C5
      { midi: 72, durationBeats: 0.5, velocity: 0.76 },
      { midi: 74, durationBeats: 0.5, velocity: 0.78 }, // D5
      { midi: 72, durationBeats: 0.5, velocity: 0.76 }, // C5
      { midi: 71, durationBeats: 0.5, velocity: 0.74 }, // B4
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_F,
    notes: [
      { midi: 69, durationBeats: 1, velocity: 0.8 }, // A4
      { midi: 69, durationBeats: 1, velocity: 0.78 },
      { midi: 69, durationBeats: 1, velocity: 0.78 },
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_DM7,
    notes: [
      { midi: 74, durationBeats: 1, velocity: 0.82 },   // D5
      { midi: 74, durationBeats: 0.5, velocity: 0.78 },
      { midi: 76, durationBeats: 0.5, velocity: 0.8 },  // E5
      { midi: 74, durationBeats: 0.5, velocity: 0.78 }, // D5
      { midi: 72, durationBeats: 0.5, velocity: 0.76 }, // C5
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_G7,
    notes: [
      { midi: 71, durationBeats: 1, velocity: 0.8 }, // B4
      { midi: 67, durationBeats: 1, velocity: 0.76 },// G4
      { midi: 67, durationBeats: 1, velocity: 0.76 },
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_E7,
    notes: [
      { midi: 76, durationBeats: 1, velocity: 0.84 },   // E5
      { midi: 76, durationBeats: 0.5, velocity: 0.8 },
      { midi: 77, durationBeats: 0.5, velocity: 0.82 }, // F5
      { midi: 76, durationBeats: 0.5, velocity: 0.8 },  // E5
      { midi: 74, durationBeats: 0.5, velocity: 0.78 }, // D5
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_AM,
    notes: [
      { midi: 72, durationBeats: 1, velocity: 0.82 },   // C5
      { midi: 69, durationBeats: 1, velocity: 0.78 },   // A4
      { midi: 67, durationBeats: 0.5, velocity: 0.74 }, // G4
      { midi: 67, durationBeats: 0.5, velocity: 0.74 },
    ],
  },
  {
    beats: 3,
    chordMidi: CHORD_G7,
    notes: [
      { midi: 69, durationBeats: 1, velocity: 0.8 }, // A4
      { midi: 74, durationBeats: 1, velocity: 0.82 },// D5
      { midi: 71, durationBeats: 1, velocity: 0.8 }, // B4
    ],
  },
  {
    beats: 4,
    chordMidi: CHORD_C,
    notes: [{ midi: 72, durationBeats: 3.5, velocity: 0.86 }], // C5
  },
];

/** Sparkling high C-major Christmas chime notes (C6, D6, E6, G6, A6, C7) */
export const CHIME_SCALE_MIDI: readonly number[] = [84, 86, 88, 91, 93, 96, 91, 88];

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getCarolBarForIndex(index: number): CarolBar {
  const normalized = ((index % CAROL_BARS.length) + CAROL_BARS.length) % CAROL_BARS.length;
  return CAROL_BARS[normalized];
}

export function getNextChimeMidi(stepIndex: number): number {
  const normalized =
    ((stepIndex % CHIME_SCALE_MIDI.length) + CHIME_SCALE_MIDI.length) % CHIME_SCALE_MIDI.length;
  return CHIME_SCALE_MIDI[normalized];
}

export function shouldTriggerScrollChime(
  accumulatedDistancePx: number,
  elapsedSinceLastMs: number
): boolean {
  return (
    accumulatedDistancePx >= SCROLL_CHIME_DISTANCE_PX &&
    elapsedSinceLastMs >= SCROLL_CHIME_MIN_INTERVAL_MS
  );
}

export interface AmbientToggleCopy {
  desktopTitle: string;
  mobileTitle: string;
  desktopStatus: string;
  mobileStatus: string;
  ariaLabel: string;
}

export function getAmbientToggleCopy(
  isEnabled: boolean,
  isScrolling: boolean,
  isSupported: boolean
): AmbientToggleCopy {
  if (!isSupported) {
    return {
      desktopTitle: 'Christmas Carol',
      mobileTitle: 'Carol',
      desktopStatus: 'Unavailable',
      mobileStatus: 'Off',
      ariaLabel: 'Christmas Carol audio is unavailable in this browser',
    };
  }

  if (!isEnabled) {
    return {
      desktopTitle: 'Christmas Carol',
      mobileTitle: 'Carol',
      desktopStatus: 'Off',
      mobileStatus: 'Off',
      ariaLabel: 'Enable Christmas Carol song on scroll',
    };
  }

  if (isScrolling) {
    return {
      desktopTitle: 'Christmas Carol',
      mobileTitle: 'Carol',
      desktopStatus: 'Playing',
      mobileStatus: 'Playing',
      ariaLabel: 'Playing Christmas Carol on scroll — click to turn off',
    };
  }

  return {
    desktopTitle: 'Christmas Carol',
    mobileTitle: 'Carol',
    desktopStatus: 'Scroll to Play',
    mobileStatus: 'Scroll',
    ariaLabel: 'Christmas Carol enabled — scroll to play, click to turn off',
  };
}

function createWarmHallImpulse(ctx: AudioContext, durationSeconds = 2.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSeconds);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const decay = Math.pow(1 - progress, 2.8);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * decay * 0.45;
    }
  }

  return impulse;
}

export class ChristmasAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private schedulerId: number | null = null;
  private suspendTimerId: number | null = null;
  private isEnabled = false;
  private isScrollingActive = false;

  private nextBarTime = 0;
  private barIndex = 0;
  private chimeIndex = 0;

  static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    );
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (!ChristmasAmbientEngine.isSupported()) return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    const ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.78, ctx.currentTime);

    const wetBus = ctx.createGain();
    wetBus.gain.setValueAtTime(0.34, ctx.currentTime);

    const convolver = ctx.createConvolver();
    convolver.buffer = createWarmHallImpulse(ctx);

    dryBus.connect(compressor);
    wetBus.connect(convolver);
    convolver.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryBus = dryBus;
    this.wetBus = wetBus;
    return ctx;
  }

  async enableScrollMode(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (this.suspendTimerId !== null) {
      window.clearTimeout(this.suspendTimerId);
      this.suspendTimerId = null;
    }

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.isEnabled = true;
    this.isScrollingActive = false;
    this.barIndex = 0;

    // Gentle 2-note carol confirmation bell on enable, then quiet until scroll starts
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.45, now + 0.04);
    this.scheduleChimeNote(now + 0.01, 88, 0.055);
    this.scheduleChimeNote(now + 0.16, 91, 0.05);
    this.masterGain.gain.setValueAtTime(0.45, now + 0.35);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    return true;
  }

  disableScrollMode(): void {
    this.isEnabled = false;
    this.pauseForScrollIdle(true);
  }

  resumeForScroll(): void {
    if (!this.isEnabled || !this.ctx || !this.masterGain) return;

    if (this.suspendTimerId !== null) {
      window.clearTimeout(this.suspendTimerId);
      this.suspendTimerId = null;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.62, now + 0.12);

    if (!this.isScrollingActive) {
      this.isScrollingActive = true;
      this.nextBarTime = Math.max(this.nextBarTime, now + 0.02);

      if (this.schedulerId === null) {
        this.schedulerId = window.setInterval(() => this.scheduleAhead(), 90);
      }
      this.scheduleAhead();
    }
  }

  triggerScrollSparkleChime(): void {
    if (!this.isEnabled || !this.isScrollingActive || !this.ctx) return;
    const midi = getNextChimeMidi(this.chimeIndex);
    this.chimeIndex += 1;
    this.scheduleChimeNote(this.ctx.currentTime + 0.01, midi, 0.045);
  }

  pauseForScrollIdle(suspendImmediately = false): void {
    this.isScrollingActive = false;

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.22);

      if (suspendImmediately) {
        const ctxRef = this.ctx;
        this.suspendTimerId = window.setTimeout(() => {
          if (!this.isScrollingActive && ctxRef.state === 'running') {
            void ctxRef.suspend().catch(() => {});
          }
        }, 260);
      }
    }
  }

  dispose(): void {
    this.isEnabled = false;
    this.isScrollingActive = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.suspendTimerId !== null) {
      window.clearTimeout(this.suspendTimerId);
      this.suspendTimerId = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.dryBus = null;
    this.wetBus = null;
  }

  private scheduleAhead(): void {
    if (!this.isEnabled || !this.isScrollingActive || !this.ctx) return;

    const lookaheadEnd = this.ctx.currentTime + 0.36;

    while (this.nextBarTime < lookaheadEnd) {
      const bar = getCarolBarForIndex(this.barIndex);
      const barDurationSec = bar.beats * SECONDS_PER_BEAT;

      // Accompaniment chord synced directly to this carol measure
      this.scheduleWarmPadChord(this.nextBarTime, bar.chordMidi, barDurationSec + 0.15);

      // Subtle festive bell chime accent on measure downbeats
      if (this.barIndex % 2 === 0) {
        const topBellMidi = bar.chordMidi[bar.chordMidi.length - 1] + 24;
        this.scheduleChimeNote(this.nextBarTime, topBellMidi, 0.032);
      }

      // Schedule every melody note in this measure at exact beat offset
      let beatOffset = 0;
      for (const note of bar.notes) {
        const noteStart = this.nextBarTime + beatOffset * SECONDS_PER_BEAT;
        const noteDurSec = note.durationBeats * SECONDS_PER_BEAT;
        this.scheduleCelestaNote(noteStart, note.midi, noteDurSec, note.velocity);
        beatOffset += note.durationBeats;
      }

      this.nextBarTime += barDurationSec;
      this.barIndex = (this.barIndex + 1) % CAROL_BARS.length;
    }
  }

  private scheduleWarmPadChord(startTime: number, notesMidi: number[], duration: number): void {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, startTime);
    filter.Q.setValueAtTime(0.6, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.055, startTime + 0.18);
    env.gain.setValueAtTime(0.055, startTime + Math.max(0.22, duration - 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.12);

    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.wetBus);

    for (const midi of notesMidi) {
      const freq = midiToFreq(midi);
      const oscA = ctx.createOscillator();
      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, startTime);
      oscA.detune.setValueAtTime(-3, startTime);

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(freq, startTime);
      oscB.detune.setValueAtTime(3, startTime);

      oscA.connect(filter);
      oscB.connect(filter);

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.18);
      oscB.stop(startTime + duration + 0.18);
    }
  }

  private scheduleCelestaNote(
    startTime: number,
    midi: number,
    durationSec: number,
    velocity: number
  ): void {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);
    const tail = Math.max(0.65, durationSec * 1.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, startTime);

    const fundGain = ctx.createGain();
    const peak = 0.16 * velocity;
    fundGain.gain.setValueAtTime(0.0001, startTime);
    fundGain.gain.linearRampToValueAtTime(peak, startTime + 0.01);
    fundGain.gain.exponentialRampToValueAtTime(0.0001, startTime + tail);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.linearRampToValueAtTime(peak * 0.28, startTime + 0.006);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.34);

    const fundOsc = ctx.createOscillator();
    fundOsc.type = 'sine';
    fundOsc.frequency.setValueAtTime(freq, startTime);

    const overOsc = ctx.createOscillator();
    overOsc.type = 'sine';
    overOsc.frequency.setValueAtTime(freq * 2, startTime);

    fundOsc.connect(fundGain);
    overOsc.connect(overtoneGain);
    fundGain.connect(filter);
    overtoneGain.connect(filter);

    filter.connect(this.dryBus);
    filter.connect(this.wetBus);

    fundOsc.start(startTime);
    overOsc.start(startTime);
    fundOsc.stop(startTime + tail + 0.05);
    overOsc.stop(startTime + 0.4);
  }

  private scheduleChimeNote(startTime: number, midi: number, level: number): void {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);
    const decay = 1.6;

    const partials: Array<[number, number, number]> = [
      [1, level, decay],
      [2.756, level * 0.25, 0.55],
    ];

    for (const [ratio, peak, partialDecay] of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + partialDecay);

      osc.connect(gain);
      gain.connect(this.dryBus);
      gain.connect(this.wetBus);

      osc.start(startTime);
      osc.stop(startTime + partialDecay + 0.05);
    }
  }
}
