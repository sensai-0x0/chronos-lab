import { describe, expect, mock, test } from "bun:test";
import { createPositionBridge } from "../src/visualisation/position-bridge";
import { endpointId, isFocusLink, nodeRadius2D } from "../src/visualisation/geometry";

describe("position bridge", () => {
  test("publishes a snapshot that later changes to the source do not affect", () => {
    const bridge = createPositionBridge();
    const nodes = [{ id: "a", x: 1, y: 2, z: 3 }];
    bridge.publish(nodes);
    (nodes[0] as { x: number }).x = 99;
    expect(bridge.position("a")).toEqual({ x: 1, y: 2, z: 3 });
  });

  test("skips nodes the layout has not positioned yet", () => {
    const bridge = createPositionBridge();
    bridge.publish([{ id: "a" }, { id: "b", x: 0, y: 0, z: 0 }]);
    expect(bridge.position("a")).toBeUndefined();
    expect(bridge.size()).toBe(1);
  });

  test("normalises depth and extent over the published layout", () => {
    const bridge = createPositionBridge();
    bridge.publish([
      { id: "low", x: 3, y: -4, z: -10 },
      { id: "high", x: 0, y: 1, z: 30 },
    ]);
    expect(bridge.depthUnit("low")).toBe(0);
    expect(bridge.depthUnit("high")).toBe(1);
    expect(bridge.depthUnit("missing")).toBe(0.5);
    expect(bridge.extent()).toBe(5);
  });

  test("flat layouts report a neutral depth", () => {
    const bridge = createPositionBridge();
    bridge.publish([{ id: "a", x: 1, y: 1, z: 0 }, { id: "b", x: 2, y: 2, z: 0 }]);
    expect(bridge.depthUnit("a")).toBe(0.5);
  });

  test("reads the camera through the registered reader", () => {
    const bridge = createPositionBridge();
    expect(bridge.camera()).toBeNull();
    bridge.setCameraReader(() => ({ x: 1, y: 2, z: 3 }));
    expect(bridge.camera()).toEqual({ x: 1, y: 2, z: 3 });
    bridge.setCameraReader(null);
    expect(bridge.camera()).toBeNull();
  });

  test("notifies settle listeners until they unsubscribe", () => {
    const bridge = createPositionBridge();
    const listener = mock(() => {});
    const unsubscribe = bridge.onSettle(listener);
    bridge.settle();
    unsubscribe();
    bridge.settle();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("geometry helpers", () => {
  test("endpointId reads ids from strings or resolved node objects", () => {
    expect(endpointId("a")).toBe("a");
    expect(endpointId({ id: "b" })).toBe("b");
    expect(endpointId(undefined)).toBe("");
  });

  test("a focus link has both endpoints in the highlighted set", () => {
    const set = new Set(["a", "b"]);
    expect(isFocusLink({ source: "a", target: { id: "b" } }, set)).toBe(true);
    expect(isFocusLink({ source: "a", target: "c" }, set)).toBe(false);
    expect(isFocusLink({ source: "a", target: "b" }, new Set())).toBe(false);
  });

  test("2D radius grows with importance and with nearness in depth", () => {
    expect(nodeRadius2D(1, 0.5)).toBeGreaterThan(nodeRadius2D(0, 0.5));
    expect(nodeRadius2D(0.5, 1)).toBeGreaterThan(nodeRadius2D(0.5, 0));
    expect(nodeRadius2D(0, 0)).toBeGreaterThan(0);
  });
});
