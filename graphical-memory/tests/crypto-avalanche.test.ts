import { describe, expect, test } from "bun:test";
import {
  compareAvalanche,
  flipOneBitInText,
  sha256Trace,
  wordsToBits,
} from "../src/mathematics/crypto-avalanche";

describe("SHA-256 cryptographic avalanche mathematics", () => {
  test("matches official NIST FIPS 180-4 SHA-256 test vectors", () => {
    expect(sha256Trace("").hex).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Trace("abc").hex).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  test("records all 65 round snapshots (initial IV + 64 compression rounds)", () => {
    const trace = sha256Trace("Chronos Lab");
    expect(trace.rounds.length).toBe(65);
    expect(wordsToBits(trace.digestWords).length).toBe(256);
  });

  test("1-bit flip produces strong avalanche (~35% to 65% of 256 bits flipped)", () => {
    const msg = "Peace and Love, World.";
    const twin = flipOneBitInText(msg);
    expect(twin).not.toBe(msg);

    const diff = compareAvalanche(sha256Trace(msg), sha256Trace(twin));
    expect(diff.finalHamming).toBeGreaterThan(90);
    expect(diff.finalHamming).toBeLessThan(166);
    expect(diff.avalancheRatio).toBeGreaterThan(0.35);
    expect(diff.avalancheRatio).toBeLessThan(0.65);
  });
});
