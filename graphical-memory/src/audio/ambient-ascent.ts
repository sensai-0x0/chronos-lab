/**
 * Continuous 2-minute (120s) ambient pad synthesizer inspired by Brian Eno's
 * "An Ending (Ascent)" (slow-blooming Db-major / Ab / Fm harmonic swells).
 * Automatically uses `/audio/an-ending-ascent.mp3` (looped at 120s) if present,
 * falling back seamlessly to Web Audio synthesis.
 */

const SAMPLE_DURATION_SEC = 120;

// Warm Db major / F minor / Gb / Ab ambient chord progression (Hz)
const CHORD_VOICINGS: readonly (readonly number[])[] = [
  [138.59, 207.65, 277.18, 349.23, 415.3], // DbMaj7 (Db3, Ab3, Db4, F4, Ab4)
  [116.54, 174.61, 277.18, 349.23, 415.3], // Bbm7 / F (Bb2, F3, Db4, F4, Ab4)
  [123.47, 185.0, 277.18, 311.13, 415.3],  // GbMaj9 (Gb2, Db3, Db4, Eb4, Ab4)
  [103.83, 207.65, 261.63, 311.13, 415.3], // Ab6 (Ab2, Ab3, C4, Eb4, Ab4)
];

export class AmbientAscentPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscs: OscillatorNode[] = [];
  private chordTimer: number | null = null;
  private loopTimer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private active = false;
  private chordIndex = 0;

  start(): void {
    if (this.active || typeof window === "undefined") return;
    this.active = true;

    // Try optional local 2-minute sample first; fall back to Web Audio ambient synthesis
    const audio = new Audio("/audio/an-ending-ascent.mp3");
    audio.loop = true;
    audio.volume = 0.35;
    this.audioEl = audio;

    audio
      .play()
      .then(() => {
        if (!this.active) {
          audio.pause();
          return;
        }
        // Keep sample continuous in 2-minute cycles
        this.loopTimer = window.setInterval(() => {
          if (audio.currentTime >= SAMPLE_DURATION_SEC) {
            audio.currentTime = 0;
          }
        }, 1000);
      })
      .catch(() => {
        this.audioEl = null;
        if (this.active) this.startSynth();
      });
  }

  private startSynth(): void {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;
    if (ctx.state === "suspended") void ctx.resume();

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(680, ctx.currentTime);
    filter.Q.setValueAtTime(0.7, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 2.8);

    filter.connect(master);
    master.connect(ctx.destination);

    this.filter = filter;
    this.masterGain = master;

    const initial = CHORD_VOICINGS[0]!;
    this.oscs = initial.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 2) * 3.5, ctx.currentTime);
      osc.connect(filter);
      osc.start();
      return osc;
    });

    // Slowly morph chords every 15s (8 steps = 120s continuous 2-minute ascent cycle)
    this.chordTimer = window.setInterval(() => {
      if (!this.active || !this.ctx || !this.filter) return;
      this.chordIndex = (this.chordIndex + 1) % CHORD_VOICINGS.length;
      const nextChord = CHORD_VOICINGS[this.chordIndex]!;
      const now = this.ctx.currentTime;
      this.oscs.forEach((osc, i) => {
        const targetFreq = nextChord[i] ?? nextChord[0]!;
        osc.frequency.setTargetAtTime(targetFreq, now, 3.2);
      });
      this.filter.frequency.setTargetAtTime(560 + (this.chordIndex % 2) * 220, now, 4.0);
    }, 15000);
  }

  stop(): void {
    this.active = false;
    if (this.chordTimer) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.loopTimer) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      const oldOscs = this.oscs;
      this.oscs = [];
      window.setTimeout(() => {
        for (const osc of oldOscs) {
          try {
            osc.stop();
          } catch {
            // already stopped
          }
        }
      }, 450);
    }
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
