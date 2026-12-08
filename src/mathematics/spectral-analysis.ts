// Discrete Fourier analysis of real signals (radix-2 FFT when the length allows, DFT otherwise).
export interface Complex {
  readonly re: number;
  readonly im: number;
}

const isPowerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0;

function fft(input: readonly Complex[]): Complex[] {
  const n = input.length;
  if (n === 1) return [input[0]];
  const even = fft(input.filter((_, i) => i % 2 === 0));
  const odd = fft(input.filter((_, i) => i % 2 === 1));
  const out: Complex[] = new Array(n);
  for (let k = 0; k < n / 2; k++) {
    const angle = (-2 * Math.PI * k) / n;
    const t = { re: Math.cos(angle) * odd[k].re - Math.sin(angle) * odd[k].im, im: Math.cos(angle) * odd[k].im + Math.sin(angle) * odd[k].re };
    out[k] = { re: even[k].re + t.re, im: even[k].im + t.im };
    out[k + n / 2] = { re: even[k].re - t.re, im: even[k].im - t.im };
  }
  return out;
}

export function dft(signal: readonly number[]): Complex[] {
  const n = signal.length;
  if (isPowerOfTwo(n)) return fft(signal.map((re) => ({ re, im: 0 })));
  return Array.from({ length: n }, (_, k) => {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      const angle = (-2 * Math.PI * k * t) / n;
      re += signal[t] * Math.cos(angle);
      im += signal[t] * Math.sin(angle);
    }
    return { re, im };
  });
}

export const powerSpectrum = (spectrum: readonly Complex[]): number[] => spectrum.map(({ re, im }) => re * re + im * im);

/** Frequency (Hz) of the strongest non-DC bin up to Nyquist. */
export function dominantFrequency(signal: readonly number[], sampleRate: number): number {
  const power = powerSpectrum(dft(signal));
  let best = 1;
  for (let k = 2; k <= signal.length / 2; k++) if (power[k] > power[best]) best = k;
  return (best * sampleRate) / signal.length;
}
