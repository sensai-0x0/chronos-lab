import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { SineSynth } from "../audio/sine-synth";
import { useReducedMotion } from "../hooks/use-reduced-motion";
import {
  DEFAULT_FREQ_HZ,
  MAX_FREQ_HZ,
  MIN_FREQ_HZ,
  clamp,
  frequencyToNote,
  frequencyToSlider,
  sampleSineWave,
  sliderToFrequency,
} from "../mathematics/acoustics";

export function Oscilloscope() {
  const [freqHz, setFreqHz] = useState(DEFAULT_FREQ_HZ);
  const [amplitude, setAmplitude] = useState(0.78);
  const [soundOn, setSoundOn] = useState(false);
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const synthRef = useRef<SineSynth | null>(null);
  const reducedMotion = useReducedMotion();

  const note = useMemo(() => frequencyToNote(freqHz), [freqHz]);
  const sliderVal = frequencyToSlider(freqHz);

  // Manage Web Audio synth lifecycle cleanly
  useEffect(() => {
    const synth = new SineSynth();
    synthRef.current = synth;
    return () => {
      synth.dispose();
      synthRef.current = null;
    };
  }, []);

  useEffect(() => {
    const synth = synthRef.current;
    if (!synth) return;
    if (soundOn) {
      synth.start(freqHz, amplitude);
    } else {
      synth.stop();
    }
  }, [soundOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    synthRef.current?.setFrequency(freqHz);
  }, [freqHz]);

  useEffect(() => {
    synthRef.current?.setAmplitude(amplitude);
  }, [amplitude]);

  // Luminous phosphor oscilloscope rendering loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(10, Math.floor(rect.width));
      const h = Math.max(10, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#05060A";
      ctx.fillRect(0, 0, w, h);

      // Graticule hairlines
      ctx.strokeStyle = "#1E2433";
      ctx.lineWidth = 1;
      for (let gx = 1; gx < 8; gx++) {
        const x = (w / 8) * gx;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let gy = 1; gy < 4; gy++) {
        const y = (h / 4) * gy;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Centre equilibrium axis
      ctx.strokeStyle = "rgba(230, 168, 76, 0.22)";
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const samples = sampleSineWave(freqHz, phase, Math.min(480, Math.max(160, w)), 0.012, amplitude);
      const midY = h / 2;
      const maxAmpPx = h * 0.41;

      // Warm golden resonance halo
      ctx.save();
      ctx.strokeStyle = soundOn ? "rgba(230, 168, 76, 0.5)" : "rgba(230, 168, 76, 0.24)";
      ctx.lineWidth = soundOn ? 7 : 5;
      ctx.filter = "blur(5px)";
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = (i / (samples.length - 1)) * w;
        const y = midY - (samples[i] ?? 0) * maxAmpPx;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Primary crisp neural cyan phosphor trace
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = (i / (samples.length - 1)) * w;
        const y = midY - (samples[i] ?? 0) * maxAmpPx;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Bright starlight inner filament
      ctx.strokeStyle = "rgba(243, 244, 248, 0.72)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      if (!reducedMotion) {
        phase += 0.055 + (freqHz / MAX_FREQ_HZ) * 0.14;
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => window.cancelAnimationFrame(rafId);
  }, [freqHz, amplitude, soundOn, reducedMotion]);

  const updateFromPointer = (clientX: number, clientY: number, el: HTMLCanvasElement) => {
    const rect = el.getBoundingClientRect();
    const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp(1 - (clientY - rect.top) / rect.height, 0.18, 0.95);
    setFreqHz(sliderToFrequency(nx));
    setAmplitude(ny);
  };

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-elevated p-5 sm:p-6">
      {/* Dual Digital Reader + Sound On/Off Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-hairline bg-void px-4 py-2.5">
            <span className="block font-mono text-[11px] text-muted">Frequency</span>
            <span className="mt-0.5 block font-mono text-xl font-medium tabular-nums text-neural sm:text-2xl">
              {freqHz.toFixed(1)} <span className="text-xs text-muted">Hz</span>
            </span>
          </div>
          <div className="rounded-xl border border-hairline bg-void px-4 py-2.5">
            <span className="block font-mono text-[11px] text-muted">Nearest note</span>
            <span className="mt-0.5 block font-mono text-xl font-medium tabular-nums text-resonance sm:text-2xl">
              {note.label}{" "}
              <span className="text-xs text-muted">
                {note.cents === 0 ? "±0¢" : `${note.cents > 0 ? "+" : ""}${note.cents}¢`}
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={() => setSoundOn((v) => !v)}
          className={`relative inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural ${
            soundOn
              ? "border-resonance bg-resonance text-void"
              : "border-hairline bg-void text-starlight hover:border-neural"
          }`}
        >
          <motion.span
            animate={soundOn ? { scale: [1, 1.35, 1] } : { scale: 1 }}
            transition={{ duration: 1.2, repeat: soundOn ? Infinity : 0 }}
            className={`h-2 w-2 rounded-full ${soundOn ? "bg-void" : "bg-muted"}`}
            aria-hidden="true"
          />
          <span>{soundOn ? "Sound on" : "Sound off"}</span>
        </button>
      </div>

      {/* Draggable Oscilloscope Canvas */}
      <div className="relative overflow-hidden rounded-xl border border-hairline bg-void">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromPointer(e.clientX, e.clientY, e.currentTarget);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateFromPointer(e.clientX, e.clientY, e.currentTarget);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="block h-56 w-full cursor-ew-resize touch-none sm:h-68"
          aria-label="Interactive sine-wave oscilloscope; drag horizontally to change pitch and vertically to change amplitude"
        />
        <span className="pointer-events-none absolute right-3 bottom-2.5 rounded-full border border-hairline bg-elevated/85 px-3 py-1 font-mono text-[11px] text-muted backdrop-blur-md">
          Drag waveform directly · horizontal = pitch · vertical = amplitude
        </span>
      </div>

      {/* Pitch Slider below Oscilloscope */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between font-mono text-xs text-muted">
          <label htmlFor="osc-pitch-slider">Pitch sweep (A2 → A6)</label>
          <span>
            {MIN_FREQ_HZ} Hz — {MAX_FREQ_HZ} Hz
          </span>
        </div>
        <input
          id="osc-pitch-slider"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={sliderVal}
          onChange={(e) => setFreqHz(sliderToFrequency(e.currentTarget.valueAsNumber))}
          className="w-full accent-resonance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neural"
        />
        <div className="flex justify-between font-mono text-[11px] text-muted">
          <span>A2 (110 Hz)</span>
          <span>A3 (220 Hz)</span>
          <span className="text-resonance">A4 (440 Hz)</span>
          <span>A5 (880 Hz)</span>
          <span>A6 (1760 Hz)</span>
        </div>
      </div>
    </div>
  );
}
