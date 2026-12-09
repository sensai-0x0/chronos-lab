import { describe, expect, test } from "bun:test";
import { DEFAULT_LAB_CAMERA, panCamera, zoomCamera } from "../src/mathematics/camera-control";

describe("camera control mathematics", () => {
  test("zooms in and out smoothly within bounds", () => {
    const zoomedIn = zoomCamera(DEFAULT_LAB_CAMERA, 0.5);
    const zoomedOut = zoomCamera(DEFAULT_LAB_CAMERA, 2.0);
    const d0 = Math.hypot(DEFAULT_LAB_CAMERA.position.x, DEFAULT_LAB_CAMERA.position.y, DEFAULT_LAB_CAMERA.position.z);
    const dIn = Math.hypot(zoomedIn.position.x, zoomedIn.position.y, zoomedIn.position.z);
    const dOut = Math.hypot(zoomedOut.position.x, zoomedOut.position.y, zoomedOut.position.z);
    expect(dIn).toBeLessThan(d0);
    expect(dOut).toBeGreaterThan(d0);
  });

  test("pans both position and lookAt together", () => {
    const panned = panCamera(DEFAULT_LAB_CAMERA, 40, -25);
    expect(panned.position.x).toBe(DEFAULT_LAB_CAMERA.position.x + 40);
    expect(panned.lookAt.x).toBe(DEFAULT_LAB_CAMERA.lookAt.x + 40);
    expect(panned.position.y).toBe(DEFAULT_LAB_CAMERA.position.y - 25);
    expect(panned.lookAt.y).toBe(DEFAULT_LAB_CAMERA.lookAt.y - 25);
  });
});
