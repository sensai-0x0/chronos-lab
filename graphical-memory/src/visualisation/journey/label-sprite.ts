import { CanvasTexture, LinearFilter, SRGBColorSpace, Sprite, SpriteMaterial } from "three";

/**
 * Text labels drawn into canvas textures. Sprites are cached by text, colour and size, and
 * everything they allocate is released through `dispose()`.
 */
const FONT_PX = 44;
const PAD_PX = 14;

export interface LabelCache {
  get(text: string, colour: string, worldHeight: number): Sprite;
  dispose(): void;
}

export function createLabelCache(): LabelCache {
  const cache = new Map<string, Sprite>();
  return {
    get(text, colour, worldHeight) {
      const key = `${colour}|${worldHeight}|${text}`;
      const existing = cache.get(key);
      if (existing) return existing;

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const font = `500 ${FONT_PX}px "Space Grotesk", Inter, system-ui, sans-serif`;
      if (ctx) ctx.font = font;
      const width = Math.ceil((ctx?.measureText(text).width ?? text.length * FONT_PX * 0.55) + PAD_PX * 2);
      canvas.width = width;
      canvas.height = FONT_PX + PAD_PX * 2;
      if (ctx) {
        ctx.font = font;
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
        ctx.shadowBlur = 8;
        ctx.fillStyle = colour;
        ctx.fillText(text, PAD_PX, canvas.height / 2);
      }
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      const material = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
      const sprite = new Sprite(material);
      sprite.scale.set((worldHeight * canvas.width) / canvas.height, worldHeight, 1);
      sprite.center.set(0, 0.5);
      sprite.renderOrder = 10;
      cache.set(key, sprite);
      return sprite;
    },
    dispose() {
      for (const sprite of cache.values()) {
        sprite.material.map?.dispose();
        sprite.material.dispose();
      }
      cache.clear();
    },
  };
}
