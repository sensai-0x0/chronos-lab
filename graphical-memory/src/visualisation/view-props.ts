import type { VisualParameters } from "../mathematics/derive";
import type { MemoryGraph } from "../memory/types";
import type { PositionBridge } from "./position-bridge";

/** Props shared by the 3D view and the 2D plane map. */
export interface MemoryViewProps {
  readonly graph: MemoryGraph;
  readonly visuals: VisualParameters;
  readonly width: number;
  readonly height: number;
  readonly highlighted: ReadonlySet<string>;
  readonly selectedId: string | null;
  readonly motion: boolean;
  readonly bridge: PositionBridge;
  readonly onHover: (id: string | null) => void;
  readonly onSelect: (id: string | null) => void;
}
