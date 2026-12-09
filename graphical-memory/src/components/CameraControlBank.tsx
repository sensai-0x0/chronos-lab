import { Tooltip } from "./Tooltip";

interface CameraControlBankProps {
  readonly onZoomIn: () => void;
  readonly onZoomOut: () => void;
  readonly onPan: (dx: number, dy: number) => void;
  readonly onTopDown: () => void;
  readonly onReset: () => void;
  readonly onFitScreen?: () => void;
}

const BTN =
  "flex h-7 w-7 items-center justify-center rounded-lg border border-hairline bg-void/80 font-mono text-xs text-starlight transition-colors hover:border-neural hover:text-neural focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neural";

export function CameraControlBank({
  onZoomIn,
  onZoomOut,
  onPan,
  onTopDown,
  onReset,
  onFitScreen,
}: CameraControlBankProps) {
  return (
    <div
      aria-label="Camera zoom and position controls"
      className="flex items-center gap-2 rounded-xl border border-hairline bg-elevated/90 px-2.5 py-2 backdrop-blur-md"
    >
      {/* Zoom controls */}
      <div className="flex flex-col gap-1">
        <Tooltip content="Zoom in">
          <button type="button" onClick={onZoomIn} className={BTN} aria-label="Zoom in">
            +
          </button>
        </Tooltip>
        <Tooltip content="Zoom out">
          <button type="button" onClick={onZoomOut} className={BTN} aria-label="Zoom out">
            −
          </button>
        </Tooltip>
      </div>

      {/* Directional pan pad */}
      <div className="grid grid-cols-3 gap-1">
        <span />
        <Tooltip content="Pan up">
          <button type="button" onClick={() => onPan(0, 45)} className={BTN} aria-label="Pan up">
            ↑
          </button>
        </Tooltip>
        <span />
        <Tooltip content="Pan left">
          <button type="button" onClick={() => onPan(-45, 0)} className={BTN} aria-label="Pan left">
            ←
          </button>
        </Tooltip>
        <Tooltip content="Center & reset camera">
          <button
            type="button"
            onClick={onReset}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-resonance/60 bg-resonance/15 font-mono text-[10px] text-resonance transition-colors hover:bg-resonance hover:text-void focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neural"
            aria-label="Reset camera"
          >
            ◎
          </button>
        </Tooltip>
        <Tooltip content="Pan right">
          <button type="button" onClick={() => onPan(45, 0)} className={BTN} aria-label="Pan right">
            →
          </button>
        </Tooltip>
        <span />
        <Tooltip content="Pan down">
          <button type="button" onClick={() => onPan(0, -45)} className={BTN} aria-label="Pan down">
            ↓
          </button>
        </Tooltip>
        <span />
      </div>

      {/* Overhead & Fit view presets */}
      <div className="flex flex-col gap-1 border-l border-hairline pl-2">
        <Tooltip content="Overhead plane perspective">
          <button
            type="button"
            onClick={onTopDown}
            className="rounded-lg border border-hairline bg-void/80 px-2 py-1 font-mono text-[10px] text-muted transition-colors hover:border-neural hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neural"
          >
            Top
          </button>
        </Tooltip>
        {onFitScreen && (
          <Tooltip content="Zoom out to fit entire graph on screen">
            <button
              type="button"
              onClick={onFitScreen}
              className="rounded-lg border border-neural/50 bg-neural/10 px-2 py-1 font-mono text-[10px] text-neural transition-colors hover:border-neural hover:bg-neural/20 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neural"
            >
              Fit
            </button>
          </Tooltip>
        )}
        <Tooltip content="Restore default perspective">
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-hairline bg-void/80 px-2 py-1 font-mono text-[10px] text-muted transition-colors hover:border-resonance hover:text-resonance focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neural"
          >
            Reset
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
