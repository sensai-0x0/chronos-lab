import { describe, expect, test } from "bun:test";
import {
  MAX_FREQ_HZ,
  MIN_FREQ_HZ,
  frequencyToNote,
  frequencyToSlider,
  sampleSineWave,
  sliderToFrequency,
} from "../src/mathematics/acoustics";

describe("acoustics mathematics", () => {
  test("maps slider endpoints and midpoint logarithmically", () => {
    expect(sliderToFrequency(0)).toBeCloseTo(MIN_FREQ_HZ, 5);
    expect(sliderToFrequency(1)).toBeCloseTo(MAX_FREQ_HZ, 5);
    expect(sliderToFrequency(0.5)).toBeCloseTo(440, 5);
  });

  test("round-trips frequencyToSlider and sliderToFrequency", () => {
    for (const hz of [110, 220, 261.63, 440, 880, 1760]) {
      expect(sliderToFrequency(frequencyToSlider(hz))).toBeCloseTo(hz, 3);
    }
  });

  test("maps concert pitches to exact 12-TET notes", () => {
    expect(frequencyToNote(440).label).toBe("A4");
    expect(frequencyToNote(440).cents).toBe(0);
    expect(frequencyToNote(110).label).toBe("A2");
    expect(frequencyToNote(261.63).label).toBe("C4");
    expect(frequencyToNote(1760).label).toBe("A6");
  });

  test("samples bounded sine waveform", () => {
    const wave = sampleSineWave(440, 0, 128, 0.01, 0.8);
    expect(wave.length).toBe(128);
    for (const sample of wave) {
      expect(Math.abs(sample)).toBeLessThanOrEqual(0.8001);
    }
  });
});
