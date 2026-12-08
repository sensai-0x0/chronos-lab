import { describe, expect, test } from 'bun:test';
import { add, dot, matmul, norm, scale, tensor, transpose } from '../src/mathematics/tensors';
import { sampleManifold, sphere, torus } from '../src/mathematics/manifold';
import { bettiZero, eulerCharacteristic, gridComplex } from '../src/mathematics/topology';
import { kuramotoStep, orderParameter } from '../src/mathematics/synchronisation';
import { integrate, lorenz, rk4Step } from '../src/mathematics/attractors';
import { dominantFrequency, dft, powerSpectrum } from '../src/mathematics/spectral-analysis';

describe('tensors', () => {
  test('creates, adds and scales without mutating inputs', () => {
    const a = tensor([2], [1, 2]);
    const b = tensor([2], [3, 4]);
    expect(Array.from(add(a, b).data)).toEqual([4, 6]);
    expect(Array.from(scale(a, 3).data)).toEqual([3, 6]);
    expect(Array.from(a.data)).toEqual([1, 2]);
  });
  test('rejects data that does not fill the shape and mismatched shapes', () => {
    expect(() => tensor([2, 2], [1, 2, 3])).toThrow();
    expect(() => add(tensor([2], [1, 2]), tensor([3], [1, 2, 3]))).toThrow();
  });
  test('dot, norm, matmul and transpose', () => {
    expect(dot(tensor([3], [1, 2, 3]), tensor([3], [4, 5, 6]))).toBe(32);
    expect(norm(tensor([2], [3, 4]))).toBe(5);
    const m = tensor([2, 2], [1, 2, 3, 4]);
    expect(Array.from(matmul(m, tensor([2, 2], [1, 0, 0, 1])).data)).toEqual([1, 2, 3, 4]);
    const t = transpose(tensor([2, 3], [1, 2, 3, 4, 5, 6]));
    expect(t.shape).toEqual([3, 2]);
    expect(Array.from(t.data)).toEqual([1, 4, 2, 5, 3, 6]);
  });
});

describe('manifold', () => {
  test('sphere points lie on the sphere', () => {
    const { positions } = sampleManifold(sphere(2), 8, 8);
    for (let i = 0; i < positions.length; i += 3) {
      expect(Math.hypot(positions[i], positions[i + 1], positions[i + 2])).toBeCloseTo(2, 5); // Float32 vertex buffer
    }
  });
  test('grid sampling yields (u+1)(v+1) vertices and 2uv triangles', () => {
    const mesh = sampleManifold(torus(2, 0.5), 4, 3);
    expect(mesh.positions.length).toBe(5 * 4 * 3);
    expect(mesh.indices.length).toBe(2 * 4 * 3 * 3);
  });
});

describe('topology', () => {
  test('Euler characteristic of a closed torus grid is 0', () => {
    const { vertices, edges, faces } = gridComplex(6, 5, { wrapU: true, wrapV: true });
    expect(eulerCharacteristic(vertices, edges.length, faces)).toBe(0);
  });
  test('Euler characteristic of a planar grid (disc) is 1', () => {
    const { vertices, edges, faces } = gridComplex(4, 4, { wrapU: false, wrapV: false });
    expect(eulerCharacteristic(vertices, edges.length, faces)).toBe(1);
  });
  test('Betti-0 counts connected components', () => {
    expect(bettiZero(5, [[0, 1], [1, 2], [3, 4]])).toBe(2);
    expect(bettiZero(3, [])).toBe(3);
  });
});

describe('synchronisation', () => {
  test('order parameter is 1 for aligned phases and ~0 for uniform spread', () => {
    expect(orderParameter([0.3, 0.3, 0.3]).r).toBeCloseTo(1, 12);
    expect(orderParameter([0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]).r).toBeCloseTo(0, 12);
  });
  test('strong coupling drives identical oscillators to synchrony', () => {
    let phases = [0, 1, 2, 3, 4, 5];
    const omegas = phases.map(() => 1);
    for (let i = 0; i < 2000; i++) phases = kuramotoStep(phases, omegas, 2, 0.01);
    expect(orderParameter(phases).r).toBeGreaterThan(0.99);
  });
});

describe('attractors', () => {
  test('rk4 integrates dx/dt = x to e', () => {
    let state = [1];
    for (let i = 0; i < 100; i++) state = rk4Step((s) => [s[0]], state, 0.01);
    expect(state[0]).toBeCloseTo(Math.E, 8);
  });
  test('the Lorenz trajectory stays bounded on the attractor', () => {
    const path = integrate(lorenz(), [1, 1, 1], 0.01, 5000);
    expect(path).toHaveLength(5001);
    for (const [x, y, z] of path) expect(Math.hypot(x, y, z)).toBeLessThan(100);
  });
});

describe('spectral analysis', () => {
  test('finds the frequency of a pure sine', () => {
    const rate = 64;
    const signal = Array.from({ length: 64 }, (_, n) => Math.sin((2 * Math.PI * 5 * n) / rate));
    expect(dominantFrequency(signal, rate)).toBe(5);
  });
  test('DFT of a constant puts all energy at DC', () => {
    const power = powerSpectrum(dft([1, 1, 1, 1]));
    expect(power[0]).toBeCloseTo(16, 12);
    expect(power.slice(1).every((p) => Math.abs(p) < 1e-12)).toBe(true);
  });
});
