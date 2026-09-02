# Canvas Toolbar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move 4 editing buttons (Node, Connect, Auto Layout, Frame) from the TopBar to a new vertical icon-only CanvasToolbar overlay on the top-right of the 3D viewport.

**Architecture:** Create a new `CanvasToolbar` React component that renders 4 icon-only buttons vertically. Position it as an absolutely-positioned overlay inside the viewport's `<main>` element, alongside existing overlays (lock badge, connect hint, toasts). Remove the 4 buttons and their props from `TopBar`.

**Tech Stack:** React 19, Tailwind CSS 4, custom SVG icons from `src/components/icons.tsx`

---

## File Map

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `src/components/CanvasToolbar.tsx` | Vertical icon toolbar overlay for canvas |
| Modify | `src/components/TopBar.tsx` | Remove 4 editing buttons + related imports/props |
| Modify | `src/App.tsx` | Import + render CanvasToolbar, adjust TopBar props |

---

### Task 1: Create `CanvasToolbar` component

**Files:**
- Create: `src/components/CanvasToolbar.tsx`

- [ ] **Step 1: Create the component file**

```tsx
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
      >
        <IconPlus />
      </button>
      <button
        type="button"
        className={`btn icon-btn ${p.connectActive ? "btn-on" : ""}`}
        onClick={p.onToggleConnect}
        disabled={p.locked}
        title="Connect two nodes: click source, then target"
      >
        <IconLink />
      </button>
      <button
        type="button"
        className="btn icon-btn"
        onClick={p.onAutoLayout}
        disabled={p.locked}
        title="Re-arrange node positions only — weights and connections are untouched"
      >
        <IconWand />
      </button>
      <button
        type="button"
        className="btn icon-btn"
        onClick={p.onFit}
        title="Frame graph"
      >
        <IconFrame />
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `bun run typecheck`
Expected: PASS (exit 0)

- [ ] **Step 3: Commit**

```bash
git add src/components/CanvasToolbar.tsx
git commit -m "feat: add CanvasToolbar component"
```

---

### Task 2: Wire CanvasToolbar into App.tsx

**Files:**
- Modify: `src/App.tsx:3` (import)
- Modify: `src/App.tsx:375` (render inside viewport `<main>`)

- [ ] **Step 1: Add import**

At line 3 of `src/App.tsx`, add the CanvasToolbar import:

```tsx
import { CanvasToolbar } from "./components/CanvasToolbar";
```

- [ ] **Step 2: Render CanvasToolbar inside viewport overlay area**

In the `<main>` element (line 375), add the `<CanvasToolbar>` after the `<Viewport>` component and before the state legend. Insert at approximately line 395 (after the `onConnectPick` closing of `<Viewport>`):

```tsx
          <CanvasToolbar
            locked={locked || layingOut}
            connectActive={connect.active}
            onAddNode={() =>
              structuralGuard(() => {
                const id = editor.addNode();
                setSelection({ type: "node", id });
              })
            }
            onToggleConnect={handleToggleConnect}
            onAutoLayout={handleAutoLayout}
            onFit={() => sceneRef.current?.fitToView()}
          />
```

- [ ] **Step 3: Remove the 4 props from `<TopBar>`**

In the `<TopBar>` call (starting at line 351), remove these props:
- `onAddNode` (lines 357-361)
- `onToggleConnect` (line 363)
- `onAutoLayout` (line 364)
- `onFit` (line 365)

The `<TopBar>` call should no longer include these 4 props.

- [ ] **Step 4: Verify it compiles**

Run: `bun run typecheck`
Expected: PASS (exit 0)

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: render CanvasToolbar in viewport overlay"
```

---

### Task 3: Clean up TopBar

**Files:**
- Modify: `src/components/TopBar.tsx` (remove buttons, imports, props)

- [ ] **Step 1: Remove unused icon imports**

In `src/components/TopBar.tsx`, remove these imports from line 4-17:
- `IconFrame`
- `IconLink`
- `IconPlus`
- `IconWand`

Keep: `IconDownload`, `IconGear`, `IconLock`, `IconLogo`, `IconMoon`, `IconSun`, `IconTag`, `IconUpload`

- [ ] **Step 2: Remove props from `TopBarProps` interface**

Remove these from the interface (lines 19-34):
- `onAddNode: () => void;` (line 28)
- `onToggleConnect: () => void;` (line 29)
- `onAutoLayout: () => void;` (line 30)
- `onFit: () => void;` (line 31)

- [ ] **Step 3: Remove the 4 button elements**

Remove these button blocks from the JSX:
- Lines 75-77: `<button ... onClick={p.onAddNode} ...><IconPlus /> Node</button>`
- Lines 78-86: `<button ... onClick={p.onToggleConnect} ...><IconLink /> Connect</button>`
- Lines 87-89: `<button ... onClick={p.onAutoLayout} ...><IconWand /> Auto Layout</button>`
- Lines 90-92: `<button ... onClick={p.onFit} ...><IconFrame /></button>`

Also remove the divider line between brand and buttons (line 73):
```tsx
<div className="mx-1 h-6 w-px" style={{ background: "var(--line)" }} />
```

- [ ] **Step 4: Verify it compiles**

Run: `bun run typecheck`
Expected: PASS (exit 0)

- [ ] **Step 5: Run lint**

Run: `bun run lint`
Expected: PASS (no errors)

- [ ] **Step 6: Commit**

```bash
git add src/components/TopBar.tsx
git commit -m "refactor: remove editing buttons from TopBar"
```

---

### Task 4: Final verification

- [ ] **Step 1: Run full validation suite**

```bash
bun run typecheck
bun run lint
bun run test
```
Expected: All PASS

- [ ] **Step 2: Manual smoke test**

Run: `bun run dev`

Verify in browser:
- CanvasToolbar appears top-right of the 3D viewport with 4 icon buttons vertically stacked
- Node button adds a node when clicked
- Connect button toggles connect mode (highlight when active)
- Auto Layout button rearranges nodes
- Frame button fits graph to viewport
- Buttons are disabled when a search is running
- TopBar no longer shows Node, Connect, Auto Layout, or Frame buttons
- All remaining TopBar buttons (2D/3D, Labels, Import, Export, Sample, Theme, Settings) still work

- [ ] **Step 3: Final commit (if any fixups needed)**

```bash
git add -A
git commit -m "fix: address review feedback for canvas toolbar"
```
