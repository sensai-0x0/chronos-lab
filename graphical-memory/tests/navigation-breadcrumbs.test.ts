import { describe, expect, test } from "bun:test";
import { buildBreadcrumbTrail, routeRootForLocation } from "../src/context/NavigationContext";

describe("navigation breadcrumb depth trail", () => {
  test("root location produces depth 0 only when no sub-nodes exist", () => {
    const trail = buildBreadcrumbTrail("/", [], () => {}, () => {});
    expect(trail).toHaveLength(1);
    expect(trail[0]?.depth).toBe(0);
    expect(trail[0]?.label).toBe("Chronos Lab");
  });

  test("nested route and sub-nodes increment depth sequentially and navigate up the tree", () => {
    const navigated: string[] = [];
    let cleared = false;
    const trail = buildBreadcrumbTrail(
      "/lab",
      [
        { id: "kind-episodic", label: "Episodic" },
        { id: "node-1", label: "First Melody" },
      ],
      (href) => navigated.push(href),
      () => {
        cleared = true;
      },
    );

    expect(trail.map((t) => `${t.depth}:${t.label}`)).toEqual([
      "0:Chronos Lab",
      "1:Memory Lab",
      "2:Episodic",
      "3:First Melody",
    ]);

    trail[1]?.onActivate?.();
    expect(cleared).toBe(true);
    expect(navigated).toEqual(["/lab"]);
  });

  test("resolves /philosophy route root label", () => {
    expect(routeRootForLocation("/philosophy")).toEqual({ href: "/philosophy", label: "Philosophy" });
  });
});
