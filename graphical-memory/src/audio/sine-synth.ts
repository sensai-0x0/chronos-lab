/**
 * Click-free Web Audio API sine-wave synthesizer.
 * Separated cleanly from pure pitch math in `src/mathematics/acoustics.ts`.
 */
export class SineSynth {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private active = false;

  start(freqHz: number, amplitude = 0.82): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (!this.osc || !this.gain) {
      this.osc = this.ctx.createOscillator();
      this.gain = this.ctx.createGain();
      this.osc.type = "sine";
      this.osc.frequency.setValueAtTime(freqHz, this.ctx.currentTime);
      this.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.osc.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      this.osc.start();
    }
    this.active = true;
    const now = this.ctx.currentTime;
    this.osc.frequency.setTargetAtTime(freqHz, now, 0.02);
    this.gain.gain.setTargetAtTime(Math.max(0.02, amplitude * 0.18), now, 0.035);
  }

  setFrequency(freqHz: number): void {
    if (!this.ctx || !this.osc || !this.active) return;
    this.osc.frequency.setTargetAtTime(freqHz, this.ctx.currentTime, 0.018);
  }

  setAmplitude(amplitude: number): void {
    if (!this.ctx || !this.gain || !this.active) return;
    this.gain.gain.setTargetAtTime(Math.max(0.02, amplitude * 0.18), this.ctx.currentTime, 0.03);
  }

  stop(): void {
    if (!this.ctx || !this.gain) return;
    this.active = false;
    this.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.035);
  }

  dispose(): void {
    try {
      this.osc?.stop();
      this.osc?.disconnect();
      this.gain?.disconnect();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors on already-closed contexts
    }
    this.osc = null;
    this.gain = null;
    this.ctx = null;
    this.active = false;
  }
}
