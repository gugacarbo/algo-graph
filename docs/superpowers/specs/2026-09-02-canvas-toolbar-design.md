# Canvas Toolbar — Move editing buttons from TopBar to canvas overlay

## Problem

The TopBar is crowded with editing actions (Node, Connect, Auto Layout, Frame) mixed with utility controls (Import, Export, Theme, Settings). Moving the editing actions to a vertical icon toolbar on the canvas keeps the header cleaner and puts frequent actions closer to the work area.

## Goal

Move 4 editing buttons from the TopBar to a new `CanvasToolbar` component rendered as a vertical overlay on the top-right of the 3D viewport.

## Buttons to move

| Button | Icon | Action | Disabled when locked? |
|--------|------|--------|-----------------------|
| Node | `IconPlus` | Add a new node | Yes |
| Connect | `IconLink` | Toggle connect mode | Yes |
| Auto Layout | `IconWand` | Force-directed layout | Yes |
| Frame | `IconFrame` | Fit graph to viewport | No |

## Buttons staying in TopBar

- Brand (IconLogo + title)
- 2D/3D toggle
- Labels (IconTag + dropdown)
- Import (IconUpload)
- Export (IconDownload)
- Sample
- Theme toggle (IconSun/Moon)
- Settings (IconGear)

## Design

### New component: `src/components/CanvasToolbar.tsx`

- 4 icon-only buttons stacked vertically
- Positioned as `absolute right-3 top-3 z-10 flex flex-col gap-1.5` inside the viewport `<main>` overlay area
- Each button uses `className="btn icon-btn"` (existing class for icon-only buttons)
- Connect button gets `btn-on` class when `connectActive` is true
- Node/Connect/AutoLayout buttons are `disabled` when `locked` is true
- Each button retains its existing `title` attribute for accessibility

Layout:
```
┌──────────────────────────────────────────┐
│                              ┌─────┐     │
│                              │ ⊕   │     │  Node
│                              ├─────┤     │
│                              │ 🔗  │     │  Connect
│                              ├─────┤     │
│                              │ ✨  │     │  Auto Layout
│                              ├─────┤     │
│                              │ ⬒   │     │  Frame
│                              └─────┘     │
└──────────────────────────────────────────┘
```

### Props

```typescript
interface CanvasToolbarProps {
  locked: boolean;
  connectActive: boolean;
  onAddNode: () => void;
  onToggleConnect: () => void;
  onAutoLayout: () => void;
  onFit: () => void;
}
```

### Changes to existing files

1. **`src/components/TopBar.tsx`**
   - Remove buttons: Node (line 75-77), Connect (line 78-86), Auto Layout (line 87-89), Frame (line 90-92)
   - Remove imports: `IconPlus`, `IconLink`, `IconWand`, `IconFrame`
   - Remove from `TopBarProps`: `onAddNode`, `onToggleConnect`, `onAutoLayout`, `onFit`

2. **`src/App.tsx`**
   - Import `CanvasToolbar`
   - Render `<CanvasToolbar>` inside the viewport `<main>` overlay area (after Viewport, before state legend)
   - Pass props: `locked`, `connectActive`, `onAddNode`, `onToggleConnect`, `onAutoLayout`, `onFit`
   - Remove from `<TopBar>`: `onAddNode`, `onToggleConnect`, `onAutoLayout`, `onFit` props

### Positioning notes

- The viewport `<main>` already has `relative` positioning
- Existing overlays (lock badge, connect hint, toasts) use `absolute` positioning inside it
- CanvasToolbar sits at `right-3 top-3`, same corner as toasts (`right-3 top-3 z-20`)
- Toasts use `z-20`, CanvasToolbar uses `z-10` so toasts appear above the toolbar
- When toasts are visible they will overlap the toolbar briefly — this is acceptable since toasts auto-dismiss

## Verification

- All 4 buttons render vertically on the top-right of the canvas
- Node/Connect/AutoLayout are disabled when a search is running
- Connect button highlights when connect mode is active
- Frame button fits the graph to viewport
- TopBar no longer shows the 4 moved buttons
- All other TopBar buttons remain functional
- `bun run typecheck` passes
- `bun run lint` passes
- `bun run test` passes
