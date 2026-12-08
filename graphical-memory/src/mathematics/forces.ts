/**
 * Custom d3-force-3d forces. d3 forces work by adjusting node velocities in place; that
 * mutation is confined to the simulation's own node objects, which are built fresh from the
 * Graphology graph and never shared with it.
 */
export interface SimulationNode {
  x?: number;
  y?: number;
  z?: number;
  vx?: number;
  vy?: number;
  vz?: number;
}

export interface CustomForce {
  (alpha: number): void;
  initialize?: (nodes: SimulationNode[]) => void;
}

const FLATTEN_GAIN = 0.6;

/** Pulls nodes towards the z = 0 plane. Depth 1 is inert; depth 0 flattens completely. */
export function createFlattenForce(depth: number): CustomForce {
  let nodes: SimulationNode[] = [];
  const gain = (1 - depth) * FLATTEN_GAIN;
  const force: CustomForce = (alpha) => {
    if (gain === 0) return;
    const k = gain * alpha;
    for (const node of nodes) node.vz = (node.vz ?? 0) - (node.z ?? 0) * k;
  };
  force.initialize = (next) => {
    nodes = next;
  };
  return force;
}

/** Accelerates every node towards the origin with the given strength. */
export function createCentralPull(strength: number): CustomForce {
  let nodes: SimulationNode[] = [];
  const force: CustomForce = (alpha) => {
    if (strength === 0) return;
    const k = strength * alpha;
    for (const node of nodes) {
      node.vx = (node.vx ?? 0) - (node.x ?? 0) * k;
      node.vy = (node.vy ?? 0) - (node.y ?? 0) * k;
      node.vz = (node.vz ?? 0) - (node.z ?? 0) * k;
    }
  };
  force.initialize = (next) => {
    nodes = next;
  };
  return force;
}
