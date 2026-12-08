import { describe, expect, test } from "bun:test";
import { communityColour, dimColour, escapeHtml, withAlpha } from "../src/visualisation/palette";

describe("palette", () => {
  test("community colours are stable hex values and cycle", () => {
    expect(communityColour(0)).toMatch(/^#[0-9a-f]{6}$/);
    expect(communityColour(3)).toBe(communityColour(3));
    expect(communityColour(-1)).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("dimColour moves a colour towards the background", () => {
    expect(dimColour("#ffffff", 1, "#000000")).toBe("#000000");
    expect(dimColour("#ffffff", 0, "#000000")).toBe("#ffffff");
    expect(dimColour("#ff0000", 0.5, "#000000")).toBe("#800000");
  });

  test("withAlpha produces an rgba string", () => {
    expect(withAlpha("#ff8000", 0.5)).toBe("rgba(255, 128, 0, 0.5)");
  });

  test("escapeHtml neutralises markup in labels", () => {
    expect(escapeHtml(`<img src=x onerror="a()">&'`)).toBe(
      "&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;",
    );
  });
});
