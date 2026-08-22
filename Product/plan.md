# CanvasAI Implementation Plan

## Context

AirSketch is an AI-native infinite whiteboard for software architecture diagramming. This plan implements **Epic 1 - Canvas Engine** from the PRD.

**Tech Stack:**
- Frontend: Vite + React 19 + TypeScript
- Canvas: Konva + react-konva + rough.js
- State: Zustand
- Layout: dagre + elkjs (to install)
- AI: API calling → Qwen 3 8B with LoRA (future)

**Current State:**
- Working canvas MVP with rectangle shapes
- Basic connectors (straight lines)
- Node selection, dragging, resizing
- Command pattern for undo/redo
- Toolbar, theme toggle, dustbin

---

## Phase 1: Core Canvas Foundation (Weeks 1-2)

**Goal:** Complete fundamental canvas features

### 1.1 Pan & Zoom (Infinite Canvas)
- Files: `CanvasStage.tsx`, `canvasStore.ts`
- Infinite panning (pan tool)
- Zoom 5%-800% centered on cursor
- Mouse wheel zoom, Space+drag pan
- Reset viewport

### 1.2 Circle Tool
- Files: `CircleRenderer.tsx`, `rough/RoughCircle.tsx`
- Drag-to-draw creation
- Rough + clean styles
- Resizable with aspect lock

### 1.3 Grid System
- Files: `GridLayer.tsx`, `uiStore.ts`
- Dot/line/no grid options
- Snap to grid
- Adjustable spacing

---

## Phase 2: Enhanced Shapes & Selection (Weeks 3-4)

**Goal:** Expand shapes and improve selection

### 2.1 Extended Shape Library
New renderers for: Ellipse, Diamond, Triangle, Hexagon, Parallelogram, Sticky Note, Text
- Each: clean + rough renderer, resizable, rotatable

### 2.2 Multi-Selection
- Files: `CanvasStage.tsx`, `canvasStore.ts`
- Marquee selection (drag rectangle)
- Ctrl+click add/remove
- Shift+click range
- Group operations

### 2.3 Clipboard
- Files: `clipboard.ts`, `canvasStore.ts`
- Ctrl+C/V/X, Duplicate (Ctrl+D)
- Paste in place (Ctrl+Shift+V)

---

## Phase 3: Advanced Connectors (Weeks 5-6)

**Goal:** Intelligent connector system

### 3.1 Connector Types
- Files: `EdgeRenderer.tsx`
- Straight, Orthogonal, Curved, Bezier, Smart Routing

### 3.2 Smart Routing
- Files: `routing.ts`, install elkjs, dagre
- Auto-layout with dagre/ELK
- Orthogonal routing, minimal bends
- Avoid obstacles

### 3.3 Arrow Styles
- Files: `arrows.ts`
- Arrow types, bidirectional, custom sizes

---

## Phase 4: Organization & Structure (Weeks 7-8)

**Goal:** Tools for organizing diagrams

### 4.1 Layers
- Files: `layersStore.ts`, `LayersPanel.tsx`
- Bring/Send forward/back, to Front/Back
- Lock, hide, rename layers

### 4.2 Grouping
- Files: `groups.ts`
- Group (Ctrl+G), Ungroup (Ctrl+Shift+G)
- Nested groups, collapse/expand, lock

### 4.3 Frames
- Files: `FrameRenderer.tsx`
- Frame creation, titles, resize, collapse

---

## Phase 5: Styling & Polish (Weeks 9-10)

**Goal:** Complete styling system

### 5.1 Comprehensive Styling
- Files: `styleStore.ts`, `StylePanel.tsx`
- Fill, stroke, opacity, border, shadow
- Fonts, sizes, line width, arrows, roughness

### 5.2 Alignment Tools
- Files: `alignment.ts`
- Align Left/Right/Top/Bottom
- Center H/V, Distribute H/V

### 5.3 Keyboard Shortcuts
- Files: `shortcuts.ts`
- All Ctrl+ keys, tool shortcuts, Escape

---

## Phase 6: Navigation & Search (Weeks 11-12)

**Goal:** Navigate large canvases

### 6.1 Minimap
- Files: `Minimap.tsx`
- Full canvas overview, viewport indicator

### 6.2 Search
- Files: `searchStore.ts`, `SearchPanel.tsx`
- Search nodes, text, frames
- Navigate to results

---

## Phase 7: History & Persistence (Weeks 13-14)

**Goal:** Complete undo/redo and persistence

### 7.1 Enhanced History
- Files: `historyStore.ts`, `commands.ts`
- Unlimited history, batching, persistence

### 7.2 Save/Load
- Files: `storage.ts`
- JSON save/load, auto-save, export PNG/SVG

---

## Phase 8: AI Integration (Weeks 15-16)

**Goal:** AI-powered diagram generation

### 8.1 API Integration
- Files: `ai/api.ts`, `aiStore.ts`
- AI input panel, API calls, parse response to diagram

### 8.2 Qwen 3 8B (Future)
- Fine-tuned model with LoRA
- Local inference

---

## Dependencies

```bash
npm install dagre elkjs
```

---

## Testing

Per phase: manual testing, verify existing features, 60 FPS with 1000+ objects
