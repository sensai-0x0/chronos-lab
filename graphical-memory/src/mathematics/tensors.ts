// Dense, immutable, row-major tensors. Every operation returns a new tensor.
export interface Tensor {
  readonly shape: readonly number[];
  readonly data: Float64Array;
}

const size = (shape: readonly number[]) => shape.reduce((n, d) => n * d, 1);

export function tensor(shape: readonly number[], values: ArrayLike<number>): Tensor {
  if (shape.some((d) => !Number.isInteger(d) || d < 0)) throw new RangeError(`Invalid shape [${shape}]`);
  if (values.length !== size(shape)) {
    throw new RangeError(`Shape [${shape}] needs ${size(shape)} values, got ${values.length}`);
  }
  return { shape: [...shape], data: Float64Array.from(values) };
}

export const zeros = (shape: readonly number[]): Tensor => tensor(shape, new Float64Array(size(shape)));

function assertSameShape(a: Tensor, b: Tensor): void {
  if (a.shape.length !== b.shape.length || a.shape.some((d, i) => d !== b.shape[i])) {
    throw new RangeError(`Shape mismatch [${a.shape}] vs [${b.shape}]`);
  }
}

export const map = (a: Tensor, f: (value: number, index: number) => number): Tensor => tensor(a.shape, a.data.map(f));

export function add(a: Tensor, b: Tensor): Tensor {
  assertSameShape(a, b);
  return map(a, (v, i) => v + (b.data[i] ?? 0));
}

export const scale = (a: Tensor, k: number): Tensor => map(a, (v) => v * k);

export function dot(a: Tensor, b: Tensor): number {
  assertSameShape(a, b);
  return a.data.reduce((sum, v, i) => sum + v * (b.data[i] ?? 0), 0);
}

export const norm = (a: Tensor): number => Math.sqrt(dot(a, a));

export function matmul(a: Tensor, b: Tensor): Tensor {
  const m = a.shape[0] ?? 0;
  const k = a.shape[1] ?? 0;
  const k2 = b.shape[0] ?? 0;
  const n = b.shape[1] ?? 0;
  if (a.shape.length !== 2 || b.shape.length !== 2 || k !== k2) {
    throw new RangeError(`Cannot multiply [${a.shape}] by [${b.shape}]`);
  }
  const out = new Float64Array(m * n);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let p = 0; p < k; p++) sum += (a.data[i * k + p] ?? 0) * (b.data[p * n + j] ?? 0);
      out[i * n + j] = sum;
    }
  }
  return tensor([m, n], out);
}

export function transpose(a: Tensor): Tensor {
  if (a.shape.length !== 2) throw new RangeError("transpose needs a matrix");
  const m = a.shape[0] ?? 0;
  const n = a.shape[1] ?? 0;
  const out = new Float64Array(m * n);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      out[j * m + i] = a.data[i * n + j] ?? 0;
    }
  }
  return tensor([n, m], out);
}
