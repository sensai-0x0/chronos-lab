/**
 * Pure 3D camera vector math for the Memory Lab zoom & position control bank.
 * Zero Three.js or DOM dependencies — deterministic and unit-testable.
 */

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraPose {
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

export const DEFAULT_LAB_CAMERA: CameraPose = {
  position: { x: 0, y: 32, z: 275 },
  lookAt: { x: 0, y: 0, z: 0 },
};

export const TOP_DOWN_CAMERA: CameraPose = {
  position: { x: 0, y: 250, z: 12 },
  lookAt: { x: 0, y: 0, z: 0 },
};

const MIN_DISTANCE = 65;
const MAX_DISTANCE = 1100;

/** Scales the camera distance from its lookAt target by `factor` (< 1 zooms in, > 1 zooms out). */
export function zoomCamera(pose: CameraPose, factor: number): CameraPose {
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;
  const dx = pose.position.x - pose.lookAt.x;
  const dy = pose.position.y - pose.lookAt.y;
  const dz = pose.position.z - pose.lookAt.z;
  const currentDist = Math.hypot(dx, dy, dz) || 1;
  const nextDist = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, currentDist * safeFactor));
  const scale = nextDist / currentDist;

  return {
    position: {
      x: pose.lookAt.x + dx * scale,
      y: pose.lookAt.y + dy * scale,
      z: pose.lookAt.z + dz * scale,
    },
    lookAt: { ...pose.lookAt },
  };
}

/** Translates both camera position and lookAt target in screen-aligned X/Y space. */
export function panCamera(pose: CameraPose, deltaX: number, deltaY: number): CameraPose {
  const dx = Number.isFinite(deltaX) ? deltaX : 0;
  const dy = Number.isFinite(deltaY) ? deltaY : 0;
  return {
    position: { x: pose.position.x + dx, y: pose.position.y + dy, z: pose.position.z },
    lookAt: { x: pose.lookAt.x + dx, y: pose.lookAt.y + dy, z: pose.lookAt.z },
  };
}
