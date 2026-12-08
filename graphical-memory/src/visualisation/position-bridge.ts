/**
 * Shares the 3D layout with the 2D plane map. The 3D view publishes positions as it settles;
 * the 2D view reads them, so both show one spatial arrangement instead of two layouts.
 * Each publish replaces the snapshot; published snapshots are never modified.
 */
export interface Point3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

interface PositionedNode {
  readonly id: string;
  readonly x?: number;
  readonly y?: number;
  readonly z?: number;
}

export interface PositionBridge {
  publish(nodes: readonly PositionedNode[]): void;
  position(id: string): Point3 | undefined;
  size(): number;
  /** z normalised to [0, 1] over the current layout; 0.5 when unknown or flat. */
  depthUnit(id: string): number;
  /** Largest distance from the origin in the x–y plane. */
  extent(): number;
  setCameraReader(reader: (() => Point3) | null): void;
  camera(): Point3 | null;
  settle(): void;
  onSettle(listener: () => void): () => void;
}

const NEUTRAL_DEPTH = 0.5;

interface Snapshot {
  readonly positions: ReadonlyMap<string, Point3>;
  readonly zMin: number;
  readonly zMax: number;
  readonly extent: number;
}

const EMPTY: Snapshot = { positions: new Map(), zMin: 0, zMax: 0, extent: 0 };

function snapshotOf(nodes: readonly PositionedNode[]): Snapshot {
  const positions = new Map<string, Point3>();
  let zMin = Number.POSITIVE_INFINITY;
  let zMax = Number.NEGATIVE_INFINITY;
  let extent = 0;
  for (const { id, x, y, z } of nodes) {
    if (x === undefined || y === undefined) continue;
    const point = { x, y, z: z ?? 0 };
    positions.set(id, point);
    zMin = Math.min(zMin, point.z);
    zMax = Math.max(zMax, point.z);
    extent = Math.max(extent, Math.hypot(x, y));
  }
  return positions.size === 0 ? EMPTY : { positions, zMin, zMax, extent };
}

export function createPositionBridge(): PositionBridge {
  let snapshot = EMPTY;
  let cameraReader: (() => Point3) | null = null;
  let listeners: ReadonlyArray<() => void> = [];

  return {
    publish: (nodes) => {
      snapshot = snapshotOf(nodes);
    },
    position: (id) => snapshot.positions.get(id),
    size: () => snapshot.positions.size,
    depthUnit: (id) => {
      const point = snapshot.positions.get(id);
      const range = snapshot.zMax - snapshot.zMin;
      if (!point || range <= Number.EPSILON) return NEUTRAL_DEPTH;
      return (point.z - snapshot.zMin) / range;
    },
    extent: () => snapshot.extent,
    setCameraReader: (reader) => {
      cameraReader = reader;
    },
    camera: () => (cameraReader ? cameraReader() : null),
    settle: () => {
      for (const listener of listeners) listener();
    },
    onSettle: (listener) => {
      listeners = [...listeners, listener];
      return () => {
        listeners = listeners.filter((entry) => entry !== listener);
      };
    },
  };
}
