import { useElementSize } from "../hooks/use-element-size";
import { MemoryGraph3D, type CameraCommand } from "./MemoryGraph3D";
import { MemoryMap2D } from "./MemoryMap2D";
import type { MemoryViewProps } from "./view-props";

const MAP_SIZE = { width: 220, height: 155 } as const;

type BlendedViewProps = Omit<MemoryViewProps, "width" | "height"> & {
  readonly depth: number;
  readonly cameraCommand?: CameraCommand | null;
};

/** The 3D space fills the stage; the plane map floats above it, showing the same layout from above. */
export function BlendedView(props: BlendedViewProps) {
  const [stageRef, size] = useElementSize<HTMLDivElement>();
  const { depth, cameraCommand, ...shared } = props;

  return (
    <div ref={stageRef} className="stage">
      {size.width > 0 && size.height > 0 && (
        <MemoryGraph3D {...shared} depth={depth} cameraCommand={cameraCommand} width={size.width} height={size.height} />
      )}
      <figure className="plane-map" aria-label="Plane map: the 3D memory layout seen from above">
        <MemoryMap2D {...shared} width={MAP_SIZE.width} height={MAP_SIZE.height} />
        <figcaption>Plane map · depth & viewpoint</figcaption>
      </figure>
    </div>
  );
}
