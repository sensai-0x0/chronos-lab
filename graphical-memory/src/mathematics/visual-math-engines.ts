/**
 * Pure, renderer-free mathematical engines powering the six interactive Visual Math canvases:
 * Weave (Kuramoto), Orbit (harmonic cadence), Manifold (torus projection),
 * Flow (vector field), Attractor (RK4 Lorenz), and Topology (proximity complex β₀ / χ).
 */

export type VisualMathKey = "weave" | "orbit" | "manifold" | "flow" | "attractor" | "topology";

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

/** 1. Weave — Kuramoto coupled phase oscillators */
export function stepKuramoto(
  phases: readonly number[],
  naturalFreqs: readonly number[],
  coupling: number,
  dt: number,
): number[] {
  const n = phases.length;
  if (n === 0) return [];
  let sumCos = 0;
  let sumSin = 0;
  for (const theta of phases) {
    sumCos += Math.cos(theta);
    sumSin += Math.sin(theta);
  }
  const r = Math.hypot(sumCos, sumSin) / n;
  const psi = Math.atan2(sumSin, sumCos);

  return phases.map((theta, i) => {
    const omega = naturalFreqs[i] ?? 1;
    return theta + dt * (omega + coupling * r * Math.sin(psi - theta));
  });
}

export function kuramotoCoherence(phases: readonly number[]): number {
  if (phases.length === 0) return 0;
  let re = 0;
  let im = 0;
  for (const theta of phases) {
    re += Math.cos(theta);
    im += Math.sin(theta);
  }
  return Math.hypot(re, im) / phases.length;
}

/** 2. Orbit — coupled harmonic epicycle/Lissajous cadence */
export function sampleOrbitCurve(timeSec: number, ratio = 1.5, points = 180): readonly Point2D[] {
  const out: Point2D[] = [];
  for (let i = 0; i < points; i++) {
    const t = (i / (points - 1)) * Math.PI * 2;
    const x = Math.sin(2 * t + timeSec * 0.7) * 0.72 + Math.cos(3 * t - timeSec * 0.4) * 0.22;
    const y = Math.sin(2 * ratio * t + timeSec * 0.5) * 0.78;
    out.push({ x, y });
  }
  return out;
}

/** 3. Manifold — parametric torus embedded in R³ and projected to 2D */
export interface ProjectedVertex {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export function sampleTorusManifold(
  uSteps: number,
  vSteps: number,
  timeSec: number,
  major = 0.62,
  minor = 0.26,
): readonly ProjectedVertex[] {
  const out: ProjectedVertex[] = [];
  const rotY = timeSec * 0.45;
  const rotX = 0.65 + Math.sin(timeSec * 0.3) * 0.22;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  for (let i = 0; i < uSteps; i++) {
    const u = (i / uSteps) * Math.PI * 2;
    for (let j = 0; j < vSteps; j++) {
      const v = (j / vSteps) * Math.PI * 2;
      const wave = 1 + 0.08 * Math.sin(3 * u + timeSec * 1.6);
      const x0 = (major + minor * wave * Math.cos(v)) * Math.cos(u);
      const y0 = minor * wave * Math.sin(v);
      const z0 = (major + minor * wave * Math.cos(v)) * Math.sin(u);

      const x1 = x0 * cosY - z0 * sinY;
      const z1 = x0 * sinY + z0 * cosY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = y0 * sinX + z1 * cosX;

      out.push({ x: x1, y: y2, z: z2 });
    }
  }
  return out;
}

/** 4. Flow — smooth divergence-free curl-like vector field */
export function flowVelocity(x: number, y: number, timeSec: number): Point2D {
  const vx = Math.sin(y * 2.8 + timeSec * 0.6) - 0.35 * y;
  const vy = Math.cos(x * 2.8 - timeSec * 0.5) + 0.35 * x;
  return { x: vx, y: vy };
}

/** 5. Attractor — classical RK4 Lorenz system */
export type Vec3 = readonly [number, number, number];

function lorenzDeriv([x, y, z]: Vec3, sigma = 10, rho = 28, beta = 8 / 3): Vec3 {
  return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z];
}

export function stepLorenzRK4(state: Vec3, dt = 0.008): Vec3 {
  const k1 = lorenzDeriv(state);
  const s2: Vec3 = [state[0] + 0.5 * dt * k1[0], state[1] + 0.5 * dt * k1[1], state[2] + 0.5 * dt * k1[2]];
  const k2 = lorenzDeriv(s2);
  const s3: Vec3 = [state[0] + 0.5 * dt * k2[0], state[1] + 0.5 * dt * k2[1], state[2] + 0.5 * dt * k2[2]];
  const k3 = lorenzDeriv(s3);
  const s4: Vec3 = [state[0] + dt * k3[0], state[1] + dt * k3[1], state[2] + dt * k3[2]];
  const k4 = lorenzDeriv(s4);

  return [
    state[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    state[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    state[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}

/** 6. Topology — proximity graph connected components (β₀) and Euler characteristic (χ = V - E) */
export interface TopologySummary {
  readonly edges: readonly (readonly [number, number])[];
  readonly betti0: number;
  readonly euler: number;
}

export function computeProximityTopology(points: readonly Point2D[], radius: number): TopologySummary {
  const n = points.length;
  const edges: [number, number][] = [];
  const parent = Array.from({ length: n }, (_, i) => i);

  const find = (x: number): number => {
    let root = x;
    while (parent[root] !== undefined && parent[root] !== root) root = parent[root]!;
    return root;
  };

  let components = n;
  const r2 = radius * radius;

  for (let i = 0; i < n; i++) {
    const a = points[i];
    if (!a) continue;
    for (let j = i + 1; j < n; j++) {
      const b = points[j];
      if (!b) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      if (dx * dx + dy * dy <= r2) {
        edges.push([i, j]);
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) {
          parent[ra] = rb;
          components -= 1;
        }
      }
    }
  }

  return {
    edges,
    betti0: components,
    euler: n - edges.length,
  };
}
