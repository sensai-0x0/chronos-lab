/**
 * Gentle Web Audio harmonic drone tuned to the active attractor's base pitch, timeScale, and coupling.
 */
export class HarmonicDrone {
  private ctx: AudioContext | null = null;
  private oscRoot: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private active = false;

  start(baseHz: number, timeScale: number, coupling: number): void {
    if (this.active || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;
    if (ctx.state === 'suspended') void ctx.resume();

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.6);
    gain.connect(ctx.destination);

    const oscRoot = ctx.createOscillator();
    oscRoot.type = 'sine';
    const oscFifth = ctx.createOscillator();
    oscFifth.type = 'triangle';

    oscRoot.connect(gain);
    oscFifth.connect(gain);
    oscRoot.start();
    oscFifth.start();

    this.gain = gain;
    this.oscRoot = oscRoot;
    this.oscFifth = oscFifth;
    this.active = true;
    this.update(baseHz, timeScale, coupling);
  }

  update(baseHz: number, timeScale: number, coupling: number): void {
    if (!this.active || !this.ctx || !this.oscRoot || !this.oscFifth) return;
    const now = this.ctx.currentTime;
    const rootHz = Math.max(80, Math.min(880, baseHz * (0.82 + timeScale * 0.14)));
    // Coupling steers the harmonic interval smoothly from a fifth (1.5) toward unison/octave resonance
    const ratio = 1.5 - Math.min(0.5, coupling * 0.04);
    this.oscRoot.frequency.setTargetAtTime(rootHz, now, 0.12);
    this.oscFifth.frequency.setTargetAtTime(rootHz * ratio, now, 0.12);
  }

  stop(): void {
    if (!this.active || !this.ctx || !this.gain) return;
    const now = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(0.0001, now, 0.08);
    const r = this.oscRoot;
    const f = this.oscFifth;
    window.setTimeout(() => {
      try {
        r?.stop();
        f?.stop();
      } catch {
        // already stopped
      }
    }, 180);
    this.oscRoot = null;
    this.oscFifth = null;
    this.active = false;
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
