# Plan: Text Tool for Airsketch Whiteboard

**Source PRD**: `Product\Task.md`
**Complexity**: Large

## Summary

Implement a full-featured Text tool that allows users to create, edit, and format text on the canvas. Text nodes behave like normal canvas nodes (selectable, movable, resizable, undoable) with inline WYSIWYG editing, rich formatting support, auto-sizing, and proper undo/redo semantics (one edit session = one history entry).

**Current State**: Basic `TextNode` type and `TextRenderer` component exist but are non-functional stubs — no inline editing, formatting, auto-sizing, or proper undo semantics.

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| Node types | `src/store/canvasStore.ts:3-16` | `NodeType` union — `"text"` already exists |
| Node data | `src/store/canvasStore.ts:18-29` | `DiagramNode` interface with `text?:string` field |
| Commands | `src/lib/commands.ts` + `src/store/historyStore.ts` | Command interface with `execute()`/`undo()`/`redo()` |
| Create/Delete | `src/lib/commands.ts:13-43` | `createCreateNodeCommand`, `createDeleteNodeCommand` |
| Transform | `src/lib/commands.ts:45-90` | `createMoveNodeCommand`, `createResizeNodeCommand` |
| Batch ops | `src/lib/commands.ts:133-154` | `createBatchMoveNodesCommand` — template for `CommitTextEditCommand` |
| Rendering | `src/renderers/NodeRenderer.tsx:75-79` | Switch on `renderingStyle` — use `TextRenderer` for clean, `RoughText` for rough |
| Drag | `src/lib/useNodeDrag.ts` | `useNodeDrag` hook handles drag with command batching |
| Tool state | `src/store/uiStore.ts` | `activeTool: Tool` includes `"text"` |
| Interaction | `src/components/canvas/CanvasStage.tsx:158-176` | Shape creation via `handleMouseDown` → `handleMouseUp` |

## Data Model Changes

```typescript
// Extend DiagramNode interface (src/store/canvasStore.ts)
interface DiagramNode {
  // ... existing fields ...
  // Text-specific fields:
  content?: TextRun[];           // Rich text runs (v1: single run with basic formatting)
  defaultStyle?: TextStyle;       // Default style for the node
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  sizingMode?: 'auto' | 'fixed-width' | 'fixed-both';
  boundTo?: string;               // Parent shape ID (for labels) — P1
}

interface TextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
}

interface TextStyle {
  fontSize: number;
  fontFamily: string;
  color: string;
  bold: boolean;
  italic: boolean;
}
```

## Files to Change

| File | Action | Why |
|---|---|---|
| `src/store/canvasStore.ts` | UPDATE | Extend `DiagramNode` with text-specific fields |
| `src/lib/commands.ts` | CREATE | Add `CommitTextEditCommand`, `UpdateTextStyleCommand` |
| `src/store/historyStore.ts` | UPDATE | Add new command types to union |
| `src/renderers/TextRenderer.tsx` | REWRITE | Implement inline editing, auto-sizing, rich rendering |
| `src/renderers/rough/RoughText.tsx` | REWRITE | Rough rendering variant for text nodes |
| `src/components/TextFormattingToolbar.tsx` | CREATE | Floating toolbar with formatting controls |
| `src/store/interactionStore.ts` | UPDATE | Add `isEditingText`, `editingTextNodeId` fields |
| `src/components/canvas/CanvasStage.tsx` | UPDATE | Handle text creation click vs drag, double-click to edit |
| `src/lib/text-measure.ts` | CREATE | Utility to measure text size for auto-sizing |
| `src/lib/clipboard.ts` | CREATE | Plain text paste handler |

## Tasks

### Task 1: Data Model & Commands

**Action**: Extend data model and create command types for text operations.

**Mirror**: Follow existing command pattern in `src/lib/commands.ts` — `CreateNodeCommand`, `MoveNodeCommand`, `BatchMoveNodesCommand`.

**Changes**:
- Extend `DiagramNode` in `canvasStore.ts` with `content?: TextRun[]`, `defaultStyle?: TextStyle`, `align`, `lineHeight`, `sizingMode`
- Add `CommitTextEditCommand` to commands.ts — snapshots `before/after` state on edit session start/commit
- Add `UpdateTextStyleCommand` for formatting changes (single undo per format action)
- Update `historyStore.ts` command union

**Validate**:
```bash
npm run typecheck  # No TypeScript errors
```

### Task 2: Text Measurement & Auto-Sizing

**Action**: Create utility to measure text dimensions for auto-sizing and wrapping.

**Mirror**: No existing pattern — standard DOM-based measurement using hidden element.

**Implementation** (`src/lib/text-measure.ts`):
- Create offscreen `div` with same font/style as canvas
- Measure `clientWidth`/`clientHeight` for auto-sizing
- Handle multi-line text with `\n` line breaks
- Cache measurements by font/style combination

**Validate**:
```bash
# Manual: create text, type, verify box grows
```

### Task 3: Basic Text Creation (P0)

**Action**: Enable text tool to create nodes via click (auto-width) and drag (fixed-width).

**Mirror**: Shape creation in `CanvasStage.tsx:273-310` — same flow, different default sizing.

**Changes**:
- In `CanvasStage.tsx` `handleMouseUp`, detect `activeTool === "text"`
- **Click creation** (width < 5): create auto-width text node with `width: 200` (max), `height: auto` based on default font
- **Drag creation** (width >= 5): create fixed-width node with dragged width
- Default: 16px, Inter/system font, left-aligned, theme ink color
- Auto-switch to Select tool after creation (existing pattern)
- Set initial `content: [{ text: "" }]`

**Validate**:
```bash
# Manual: Click with text tool → empty text node appears
# Manual: Drag with text tool → fixed-width text node appears
```

### Task 4: Inline Editing (P0)

**Action**: Implement double-click to edit, inline contenteditable, Escape to commit.

**Mirror**: No existing edit mode in canvas — standard contenteditable pattern.

**Changes** (`src/renderers/TextRenderer.tsx` rewrite):
- Render `contenteditable` div when `isEditingText && editingNodeId === node.id`
- On `dblclick`: set `isEditingText = true`, `editingTextNodeId = node.id`, focus content
- On `Escape` or click outside: commit edit, push `CommitTextEditCommand`, clear edit state
- On node creation: immediately enter edit mode
- Sync contenteditable text back to `node.content` on commit
- Hide resize handles while editing

**Validate**:
```bash
# Manual: Double-click text → can type, Escape commits, Ctrl+Z reverts entire edit
```

### Task 5: Auto-Sizing During Editing

**Action**: Update text node dimensions as user types (auto-width mode) or re-wrap (fixed-width).

**Mirror**: No existing pattern — new behavior specific to text.

**Changes**:
- On `input` event in contenteditable: measure text, update `width`/`height`
- For `sizingMode === 'auto'`: grow width up to `maxWidth`, then wrap to new lines
- For `sizingMode === 'fixed-width'`: width locked, only height grows
- Debounce measurements to avoid excessive re-renders

**Validate**:
```bash
# Manual: Type long text → box grows/wraps correctly
```

### Task 6: Basic Formatting Toolbar (P0)

**Action**: Create floating toolbar above selected text node with font size, bold, italic, color, align.

**Mirror**: No existing toolbar pattern — standard floating UI pattern.

**Implementation** (`src/components/TextFormattingToolbar.tsx`):
- Render above selected text node when `activeTool === 'select'` and single text node selected
- Controls: font size stepper (12-72px), bold toggle, italic toggle, color picker, align left/center/right
- Apply formatting to `node.defaultStyle` or selected run (v1: entire node)
- Each format change pushes `UpdateTextStyleCommand`

**Validate**:
```bash
# Manual: Select text, click bold → entire text becomes bold, Ctrl+Z reverts
```

### Task 7: Keyboard Shortcuts (P0)

**Action**: Implement Ctrl+B (bold), Ctrl+I (italic), Ctrl+Shift+., (increase/decrease size).

**Mirror**: Keyboard handling in `CanvasStage.tsx:45-125` — add to same `handleKeyDown`.

**Changes**:
- Add shortcuts to `CanvasStage.tsx` `handleKeyDown` when `isEditingText === true`
- `Ctrl+B`/`Cmd+B`: toggle bold
- `Ctrl+I`/`Cmd+I`: toggle italic
- `Ctrl+Shift+.`: increase font size
- `Ctrl+Shift+,`: decrease font size
- Shortcuts only active when text node selected or editing

**Validate**:
```bash
# Manual: Select text, press Ctrl+B → toggles bold
```

### Task 8: Paste as Plain Text (P0)

**Action**: Paste clipboard content as plain text when canvas focused.

**Mirror**: Copy/paste in `CanvasStage.tsx:86-108` — similar pattern for text paste.

**Changes**:
- In `CanvasStage.tsx` `handleKeyDown`, add `Ctrl+V`/`Cmd+V` handler
- When no node selected: create new text node with clipboard text
- When editing text node: insert clipboard text at caret position
- Strip rich formatting (HTML) — plain text only
- Preserve line breaks as `\n` within single node

**Validate**:
```bash
# Manual: Copy from Word, paste → creates plain text node
```

### Task 9: Empty Node Cleanup (P0)

**Action**: Auto-delete text nodes that remain empty after creation/edit.

**Mirror**: No existing pattern — edge case handling.

**Changes**:
- On edit commit: if `content.text.trim() === ''`, push delete command and remove node
- Prevents invisible empty nodes on canvas

**Validate**:
```bash
# Manual: Create text, type nothing, click away → node disappears
```

### Task 10: Rough Rendering Variant

**Action**: Implement `RoughText.tsx` for rough rendering style.

**Mirror**: `RoughRectangle.tsx`, `RoughCircle.tsx` — same pattern with rough borders.

**Implementation**:
- Use rough.js to draw text border/background with sketch style
- Render actual text via KonvaText inside for readability
- Fallback: render same as clean style but with rough border rect

**Validate**:
```bash
# Manual: Switch to rough style, create text → shows rough border
```

### Task 11: Undo/Redo Semantics (P0)

**Action**: Ensure single undo step per edit session, not per keystroke.

**Mirror**: `BatchMoveNodesCommand` — captures all moves in one batch.

**Changes**:
- `CommitTextEditCommand`: captures `before` snapshot on edit start, `after` on commit
- Only push command if content actually changed
- All format changes are separate commands (one per action)

**Validate**:
```bash
# Manual: Type "hello", Escape, Ctrl+Z → entire "hello" removed in one step
```

## Validation

```bash
# Type check
npm run typecheck  # or tsc --noEmit

# Lint
npm run lint      # or eslint src/

# Build
npm run build

# Manual test checklist
- [ ] Click text tool → creates node, enters edit mode
- [ ] Drag text tool → creates fixed-width node
- [ ] Double-click text → enters edit mode
- [ ] Type, Escape → commits, Ctrl+Z reverts
- [ ] Format toolbar appears, controls work
- [ ] Keyboard shortcuts work (Ctrl+B, Ctrl+I)
- [ ] Paste creates plain text node
- [ ] Empty nodes auto-delete
- [ ] Text renders crisp at all zoom levels
- [ ] Both rough/clean styles work
```

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| **contenteditable IME issues** | Medium | Test with Chinese/Japanese input; ensure composition events work |
| **Auto-sizing jank** | Medium | Debounce measurements, cache font metrics |
| **Undo/redo sync issues** | Low | Use existing command pattern, test edge cases (empty, rapid edits) |
| **Text measurement drift** | Low | Use actual DOM element with same font for measurement |
| **Floating toolbar positioning** | Low | Calculate based on node position + viewport transform |

## Acceptance

- [ ] All P0 tasks complete (Tasks 1-11)
- [ ] Manual validation passes for all P0 user stories in PRD
- [ ] Undo/redo works as specified (one edit session = one history entry)
- [ ] Type check passes
- [ ] Existing shape/node functionality unaffected
- [ ] Text remains crisp at all zoom levels

## Out of Scope (v1)

- Rich text paste (HTML formatting preserved) — P2
- Font family picker (web fonts) — P1
- Underline/strikethrough — P1
- Line-height control — P1
- Bullet/numbered lists — P1
- Multi-select bulk formatting — P1
- Bound labels to shapes — P1 (depends on shape label UX)
- Real-time collaborative cursors — Future
- RTL/bidi text — Future
- Markdown shortcuts — Future
