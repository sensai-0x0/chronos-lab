import { useElementSize } from "../hooks/use-element-size";
import { MemoryGraph3D } from "./MemoryGraph3D";
import { MemoryMap2D } from "./MemoryMap2D";
import type { MemoryViewProps } from "./view-props";

const MAP_SIZE = { width: 320, height: 240 } as const;

type BlendedViewProps = Omit<MemoryViewProps, "width" | "height"> & { readonly depth: number };

/** The 3D space fills the stage; the plane map floats above it, showing the same layout from above. */
export function BlendedView(props: BlendedViewProps) {
  const [stageRef, size] = useElementSize<HTMLDivElement>();
  const { depth, ...shared } = props;

  return (
    <div ref={stageRef} className="stage">
      {size.width > 0 && size.height > 0 && (
        <MemoryGraph3D {...shared} depth={depth} width={size.width} height={size.height} />
      )}
      <figure className="plane-map" aria-label="Plane map: the 3D memory layout seen from above">
        <MemoryMap2D {...shared} width={MAP_SIZE.width} height={MAP_SIZE.height} />
        <figcaption>Plane map · size shows depth · dashed line points to your viewpoint</figcaption>
      </figure>
    </div>
  );
}
