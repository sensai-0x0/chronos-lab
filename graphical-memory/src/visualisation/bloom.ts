import { Vector2 } from "three";
import type { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import type { VisualParameters } from "../mathematics/derive";

type BloomSettings = Pick<VisualParameters, "bloomStrength" | "bloomRadius" | "bloomThreshold">;

/** Adds a bloom pass to the 3D composer and returns a function that removes and disposes it. */
export function attachBloom(composer: EffectComposer, settings: BloomSettings, size: Vector2): {
  readonly pass: UnrealBloomPass;
  readonly detach: () => void;
} {
  const pass = new UnrealBloomPass(size, settings.bloomStrength, settings.bloomRadius, settings.bloomThreshold);
  composer.addPass(pass);
  return {
    pass,
    detach: () => {
      composer.removePass(pass);
      pass.dispose();
    },
  };
}

/** Three.js passes are configured by assignment; this is the one place that does it. */
export function applyBloom(pass: UnrealBloomPass, settings: BloomSettings): void {
  pass.strength = settings.bloomStrength;
  pass.radius = settings.bloomRadius;
  pass.threshold = settings.bloomThreshold;
  pass.enabled = settings.bloomStrength > 0;
}
