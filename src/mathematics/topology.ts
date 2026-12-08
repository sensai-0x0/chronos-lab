// Combinatorial topology: Euler characteristic, connected components, grid cell complexes.
export type Edge = readonly [number, number];

export const eulerCharacteristic = (vertices: number, edges: number, faces: number): number => vertices - edges + faces;

/** Number of connected components (β₀) via union-find. */
export function bettiZero(vertexCount: number, edges: readonly Edge[]): number {
  const parent = Array.from({ length: vertexCount }, (_, i) => i);
  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    while (parent[x] !== root) [x, parent[x]] = [parent[x], root];
    return root;
  };
  let components = vertexCount;
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      components--;
    }
  }
  return components;
}

export interface GridOptions {
  readonly wrapU: boolean;
  readonly wrapV: boolean;
}

/** Square-cell complex on a u×v grid; wrapping both directions gives a torus. */
export function gridComplex(u: number, v: number, { wrapU, wrapV }: GridOptions) {
  const cols = wrapU ? u : u + 1;
  const rows = wrapV ? v : v + 1;
  const id = (i: number, j: number) => (i % cols) * rows + (j % rows);
  const edges: Edge[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (wrapU || i < u) edges.push([id(i, j), id(i + 1, j)]);
      if (wrapV || j < v) edges.push([id(i, j), id(i, j + 1)]);
    }
  }
  return { vertices: cols * rows, edges, faces: u * v };
}
