/**
 * Pure TypeScript FIPS 180-4 SHA-256 with full 64-round compression state tracing.
 * Demonstrates cryptographic Confusion & Diffusion (Shannon, 1949) and the Strict
 * Avalanche Criterion as engineered discrete chaos.
 * Zero DOM or WebCrypto dependencies — synchronous, deterministic, and unit-testable.
 */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const H0 = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);

const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));

export interface Sha256Trace {
  /** 65 snapshots of 8×32-bit state words: index 0 = initial IV, 1..64 = rounds, finalDigest = digest */
  readonly rounds: readonly Uint32Array[];
  readonly digestWords: Uint32Array;
  readonly hex: string;
}

export interface AvalancheComparison {
  readonly roundHamming: readonly number[];
  readonly finalHamming: number;
  readonly avalancheRatio: number;
}

function toUtf8Bytes(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

/** Runs real SHA-256 and records the 256-bit state at every compression round of the final block. */
export function sha256Trace(message: string): Sha256Trace {
  const bytes = toUtf8Bytes(message);
  const bitLen = bytes.length * 8;

  // Pad to multiple of 64 bytes: 0x80, zeros, 64-bit big-endian length
  const totalLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array(H0);
  const W = new Uint32Array(64);
  let lastBlockRounds: Uint32Array[] = [];

  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const w15 = W[i - 15] ?? 0;
      const w2 = W[i - 2] ?? 0;
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      W[i] = ((W[i - 16] ?? 0) + s0 + (W[i - 7] ?? 0) + s1) >>> 0;
    }

    let a = H[0] ?? 0;
    let b = H[1] ?? 0;
    let c = H[2] ?? 0;
    let d = H[3] ?? 0;
    let e = H[4] ?? 0;
    let f = H[5] ?? 0;
    let g = H[6] ?? 0;
    let h = H[7] ?? 0;

    const rounds: Uint32Array[] = [new Uint32Array([a, b, c, d, e, f, g, h])];

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + (K[i] ?? 0) + (W[i] ?? 0)) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;

      rounds.push(new Uint32Array([a, b, c, d, e, f, g, h]));
    }

    H[0] = ((H[0] ?? 0) + a) >>> 0;
    H[1] = ((H[1] ?? 0) + b) >>> 0;
    H[2] = ((H[2] ?? 0) + c) >>> 0;
    H[3] = ((H[3] ?? 0) + d) >>> 0;
    H[4] = ((H[4] ?? 0) + e) >>> 0;
    H[5] = ((H[5] ?? 0) + f) >>> 0;
    H[6] = ((H[6] ?? 0) + g) >>> 0;
    H[7] = ((H[7] ?? 0) + h) >>> 0;

    lastBlockRounds = rounds;
  }

  const hex = Array.from(H)
    .map((w) => w.toString(16).padStart(8, "0"))
    .join("");

  return {
    rounds: lastBlockRounds,
    digestWords: H,
    hex,
  };
}

/** Extracts 256 bits (0 or 1) from an 8-word state snapshot. */
export function wordsToBits(words: Uint32Array): Uint8Array {
  const bits = new Uint8Array(256);
  for (let w = 0; w < 8; w++) {
    const val = words[w] ?? 0;
    for (let b = 0; b < 32; b++) {
      bits[w * 32 + b] = (val >>> (31 - b)) & 1;
    }
  }
  return bits;
}

/** Counts differing bits (Hamming distance) between two 8-word 256-bit states. */
export function hammingDistanceWords(a: Uint32Array, b: Uint32Array): number {
  let diff = 0;
  for (let i = 0; i < 8; i++) {
    let x = ((a[i] ?? 0) ^ (b[i] ?? 0)) >>> 0;
    while (x !== 0) {
      x &= x - 1;
      diff += 1;
    }
  }
  return diff;
}

/** Produces a twin string differing by exactly 1 bit in its last UTF-16 code unit. */
export function flipOneBitInText(text: string): string {
  if (text.length === 0) return "\u0001";
  const lastCode = text.charCodeAt(text.length - 1);
  return text.slice(0, -1) + String.fromCharCode(lastCode ^ 1);
}

/** Compares two SHA-256 traces round-by-round to quantify the avalanche effect. */
export function compareAvalanche(a: Sha256Trace, b: Sha256Trace): AvalancheComparison {
  const len = Math.min(a.rounds.length, b.rounds.length);
  const roundHamming: number[] = [];
  for (let i = 0; i < len; i++) {
    const wa = a.rounds[i];
    const wb = b.rounds[i];
    roundHamming.push(wa && wb ? hammingDistanceWords(wa, wb) : 0);
  }
  const finalHamming = hammingDistanceWords(a.digestWords, b.digestWords);
  return {
    roundHamming,
    finalHamming,
    avalancheRatio: finalHamming / 256,
  };
}
