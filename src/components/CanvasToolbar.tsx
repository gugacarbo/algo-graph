import { IconFrame, IconLink, IconPlus, IconWand } from "./icons";

interface CanvasToolbarProps {
  locked: boolean;
  connectActive: boolean;
  onAddNode: () => void;
  onToggleConnect: () => void;
  onAutoLayout: () => void;
  onFit: () => void;
}

export function CanvasToolbar(p: CanvasToolbarProps) {
  return (
    <div
      className="absolute right-3 top-3 z-10 flex flex-col gap-1.5"
      style={{
        background: "var(--overlay-bg)",
        borderRadius: 8,
        border: "1px solid var(--line)",
        padding: 4,
        boxShadow: "0 6px 24px rgba(0,0,0,0.4)",
      }}
    >
      <button
        type="button"
        className="btn icon-btn"
        onClick={p.onAddNode}
        disabled={p.locked}
        title="Add node (or double-click empty space)"
        aria-label="Add node"
      >
        <IconPlus />
      </button>
      <button
        type="button"
        className={`btn icon-btn ${p.connectActive ? "btn-on" : ""}`}
        onClick={p.onToggleConnect}
        disabled={p.locked}
        title="Connect two nodes: click source, then target"
        aria-label="Connect nodes"
      >
        <IconLink />
      </button>
      <button
        type="button"
        className="btn icon-btn"
        onClick={p.onAutoLayout}
        disabled={p.locked}
        title="Re-arrange node positions only — weights and connections are untouched"
        aria-label="Auto layout"
      >
        <IconWand />
      </button>
      <button
        type="button"
        className="btn icon-btn"
        onClick={p.onFit}
        title="Frame graph"
        aria-label="Frame graph"
      >
        <IconFrame />
      </button>
    </div>
  );
}
