# PRD: Text Tool for Airsketch Whiteboard

## 1. Overview

Airsketch currently has shapes, connectors, and auto-layout, but no first-class **Text** element. Users need to label diagrams, write sticky notes, add headers/annotations, and put text inside or beside shapes. This PRD defines a **full-featured Text tool**: a canvas-native, richly formattable, resizable text object with the same undo/redo, selection, and multiplayer guarantees as every other node type.

---

## 2. Problem Statement

Without a dedicated text primitive, users currently have no way to:
- Add a title/annotation to a diagram
- Write freeform notes next to shapes
- Label a shape without cramming text into its fill area
- Paste text from another app and keep working immediately

This blocks basic whiteboarding and diagramming use cases and makes Airsketch feel incomplete next to competitors (FigJam, tldraw, Excalidraw, Miro).

---

## 3. Goals

- A **Text tool** in the toolbar that creates an editable text object on click/drag.
- Text **behaves like a normal canvas node**: selectable, movable, resizable, rotatable, deletable, undoable, lockable.
- **Inline WYSIWYG editing** — no separate modal/side panel.
- Core **rich formatting**: font family, size, weight, style, color, alignment, line height.
- **Auto-grow** container by default, with an option to fix width and let text wrap.
- Text can be **attached to a shape** as a label (bound text), distinct from a **freestanding** text node.
- Crisp rendering **at any zoom level**.
- Full **Undo/Redo** parity (creation, edits, formatting, move/resize, deletion) — one user action = one history step, not one keystroke = one step.

## Non-Goals (for v1)

- Full rich-text document features: tables, embedded images inside text, footnotes, comments-on-text-ranges.
- Real-time collaborative cursors *inside* a single text box (see §6.10 for what v1 *does* cover).
- Markdown/code-block rendering inside text.
- Spellcheck UI beyond native browser spellcheck.
- RTL/bidi layout (flagged as a fast-follow, not v1).

---

## 4. User Stories

1. As a user, I click the Text tool and click on the canvas, and I can immediately start typing.
2. As a user, I drag out a text box of a specific width so my paragraph wraps at that width.
3. As a user, I double-click any existing text to edit it, and single-click elsewhere to commit.
4. As a user, I select text I just typed and make it bold/colored/bigger without losing my place.
5. As a user, I double-click a shape (rectangle, circle, etc.) and type a label that stays centered inside it as I resize the shape.
6. As a user, I paste a paragraph copied from Google Docs and it lands as plain, canvas-styled text (not broken formatting).
7. As a user, I press Ctrl+Z after editing a paragraph and the *whole edit* reverts in one step, not character-by-character.
8. As a user, I select 5 text nodes and change their font size all at once.
9. As a user, I zoom to 400% and the text stays sharp, not blurry/pixelated.
10. As a user, I export the canvas to PNG/SVG/PDF and the text is legible and — for SVG/PDF — remains real selectable text, not a rasterized image.

---

## 5. Feature Scope & Priority

| Priority | Capability |
|---|---|
| **P0** | Create text via toolbar + click/drag; inline editing; move/resize/rotate/delete; auto-grow width & height; single-step undo/redo; basic formatting (font size, bold, italic, color, align); text bound to a shape as a label; paste as plain text; crisp rendering at all zoom levels |
| **P1** | Font family picker (curated list + web font loading); underline/strikethrough; line-height control; fixed-width wrap mode; multi-select bulk formatting; bullet/numbered lists; keyboard shortcuts; text search (find/replace on canvas); locking |
| **P2** | Hyperlinks inside text; per-node text export as real text in SVG/PDF; collaborative "someone is editing this" indicator; autosize font-to-fit-container mode; emoji picker; markdown-style shortcuts (`**bold**`, `# heading`) |
| **Future** | RTL/bidi, comments on text ranges, spellcheck UI, tables |

---

## 6. Functional Requirements

### 6.1 Text Creation

- **Toolbar tool** (`T` keyboard shortcut) with two entry modes:
  - **Click**: creates an auto-width, auto-height text node anchored where clicked; cursor enters edit mode immediately.
  - **Click-drag**: creates a fixed-width text node sized to the drag rectangle; text wraps at that width; height still auto-grows as content is added.
- **Double-click on empty canvas** with the Select tool also creates a text node at that point (parity with Figma/tldraw/Excalidraw convention).
- New text node defaults: 16px, system/default font, left-aligned, theme-appropriate ink color, no fill/background, no border.
- After creation, tool auto-switches back to Select (configurable "keep tool active" toggle is P2).

### 6.2 Editing Experience

- **Enter edit mode:** double-click the text node, or press `Enter`/`F2` when it's selected.
- **Exit edit mode ("commit"):** click outside, press `Escape`, or select another node. `Escape` reverts nothing already-typed (it commits, not cancels — see undo model in §6.11).
- Standard text editing affordances: cursor, click-to-place caret, drag-to-select, double-click to select word, triple-click to select paragraph/line, `Shift+Arrow` selection, `Ctrl/Cmd+A` select-all-within-box.
- Empty text node (created but nothing typed, then deselected) auto-deletes — don't leave invisible empty nodes on the canvas.
- While editing, the node's resize handles are hidden; a distinct "editing" border state is shown instead.

### 6.3 Formatting

**P0 controls** (shown in a floating toolbar above the text node while editing/selected):
- Font size (stepper + numeric input)
- Bold, Italic
- Text color (swatch picker)
- Horizontal alignment: left / center / right

**P1 additions:**
- Font family (curated set shipped with the app; loaded via `font-display: swap` to avoid layout jank)
- Underline, strikethrough
- Line height (tight / normal / loose, or numeric)
- Bullet list / numbered list toggle

**Formatting scope rules:**
- If text is selected (a range), formatting applies to the selection only (true rich text: one text node can mix bold/regular, colors, sizes).
- If nothing is selected but the node is selected as an object, formatting applies to the entire node's default style and updates all existing content that doesn't have an explicit override.
- Multi-node selection (P1): applying a format from the floating toolbar applies it to all selected text nodes as a single undoable batch.

### 6.4 Container & Sizing Behavior

Two modes, switchable per-node via a handle/toggle:

1. **Auto-width (default on click-create):** box grows horizontally with content up to a max width, then wraps; grows vertically with line count. Resizing via corner handle switches it into fixed-width mode.
2. **Fixed-width (default on drag-create, or after manual resize):** width is locked; text wraps at that width; height auto-grows with content. Resizing via corner handle changes width and re-wraps live.

Resize handle behavior:
- **Side handles** (left/right edge): change width only, re-wrap text, height adjusts to fit.
- **Corner handles**: proportionally scale font size *if* the "scale mode" is active (like scaling a Figma frame), or resize the container without changing font size — this must be an explicit, discoverable toggle, not silent behavior, since both are legitimate and users get confused if it's ambiguous.
- Minimum size floor so a text box can never be resized smaller than its current font size needs (prevents unreadable clipped text).
- Rotation: text node rotates as a rigid block like any other shape; text re-flows are *not* recomputed based on rotated bounding box (i.e., wrapping is computed in unrotated local space).

### 6.5 Text Bound to Shapes (Labels)

- Double-clicking inside any shape (rect, ellipse, diamond, etc.) with the Select tool creates/edits a **bound label**: a text node logically attached to that shape.
- Bound label is horizontally/vertically centered inside the shape by default, with configurable padding.
- Bound label's max width equals the shape's width minus padding; it wraps and, if it overflows the shape's height, either (a) grows the shape to fit (configurable) or (b) clips with an overflow indicator — this must be a decision recorded here, not left to the implementer. **Recommendation: auto-grow the shape**, matching Excalidraw/FigJam convention, since silent clipping is a worse UX surprise.
- Moving/resizing/rotating the parent shape moves/resizes/rotates the bound label with it.
- Deleting the parent shape deletes its bound label (cascade); deleting *only* the label (if ever exposed) reverts the shape to unlabeled, not deletes the shape.
- A bound label is *not* independently draggable off the shape — dragging it drags the shape.

### 6.6 Keyboard Shortcuts

| Action | Shortcut |
|---|---|
| Text tool | `T` |
| Enter edit mode on selected node | `Enter` / `F2` |
| Commit edit | `Escape` / click outside |
| Bold / Italic / Underline | `Ctrl/Cmd+B` / `I` / `U` |
| Increase / decrease font size | `Ctrl/Cmd+Shift+.` / `,` |
| Select all text in node | `Ctrl/Cmd+A` (while editing) |
| Line break vs. commit-and-exit | `Shift+Enter` = line break, `Enter` alone while editing = also line break (never accidentally exits — exiting is deliberate via Escape/click-away only) |

### 6.7 Multi-select & Bulk Operations

- Multiple text nodes can be selected (marquee or shift-click) and moved/resized/deleted/formatted together, consistent with existing shape multi-select behavior.
- Bulk formatting from the floating toolbar shows a "mixed" state (e.g., dash in the size field) when selected nodes disagree, same convention as Figma's mixed-value indicators.

### 6.8 Copy, Paste & Import

- **Paste plain text** (`Ctrl/Cmd+V` with canvas focused, no node selected): creates a new auto-width text node at the viewport center or cursor position, using default styling. Rich formatting from the source (Word, Google Docs, websites) is **stripped** in v1 — pasting rich HTML clipboard content and preserving bold/links/lists is explicitly P2, not P0, to avoid scope creep into a full rich-text-paste sanitizer in the first release.
- **Copy/paste within canvas**: duplicates the text node with all formatting intact, offset slightly from the original, same as shape copy/paste.
- **Paste into an active text edit**: pastes as plain text inline at the caret (never injects foreign HTML/styles into the node).
- Pasting multi-line clipboard content preserves line breaks as separate lines within the one text node (not multiple nodes).

### 6.9 Rendering & Zoom

- Text renders via real DOM text (HTML) or SVG `<text>`/`<foreignObject>` — **not** rasterized to canvas bitmap/pixels — so it stays crisp at any zoom level and remains selectable/searchable in exports.
- Font loading: web fonts must be loaded (or confirmed already loaded) *before* layout/wrap calculations run, otherwise wrap points will visibly jump once the font finishes loading. Use the Font Loading API / `document.fonts.ready` guard.
- Very small font sizes at low zoom must remain legible (respect a minimum rendered pixel size floor, or rely on the browser's native subpixel rendering — needs a visual QA pass, not just a spec line).

### 6.10 Collaboration Considerations

*(Include only if Airsketch has or plans multiplayer; otherwise treat this section as future-scoped.)*

- While one user is editing a text node, other users should see a lightweight indicator ("Alice is editing") and the node should be soft-locked from being dragged/deleted by others until the edit is committed, to prevent destructive conflicts.
- Character-level concurrent co-editing of the *same* text node (like Google Docs) is out of scope for v1 — the soft-lock above is the v1 mitigation.

### 6.11 Undo/Redo Behavior

This is the trickiest part and needs an explicit model, mirroring the existing `BatchMoveNodesCommand` pattern:

- **Creation** = 1 undo step (creates the node; undo removes it entirely, even if text was already typed).
- **A single editing session** (from entering edit mode to committing) = **1 undo step**, capturing the text content diff for that whole session — *not* one step per keystroke. This matches user story #7 and matches how Figma/tldraw handle it.
- **Formatting changes** applied while not actively typing (e.g., selecting a node and clicking "Bold" in the floating toolbar) = 1 undo step per discrete action, batched across multi-selection (see §6.7).
- **Move/resize/rotate** reuse the existing generic transform command already used for shapes.
- Implementation implication: introduce a `CommitTextEditCommand` (analogous to `BatchMoveNodesCommand`) that snapshots the "before" text/style state when edit mode is entered, and diffs against the "after" state on commit; if no change occurred, no history entry is pushed (avoid polluting undo stack with no-op edits).

### 6.12 Accessibility

- Text nodes are real DOM text nodes wherever feasible, so screen readers can read canvas content and browser zoom/OS-level accessibility text-scaling still works.
- Floating formatting toolbar buttons have accessible labels and keyboard focus order.
- Sufficient color contrast is enforced or at least warned on for default swatches (not a hard blocker for arbitrary user-chosen colors, but the default palette should pass WCAG AA against the canvas background).

### 6.13 Export

- **PNG:** text rasterizes cleanly at export resolution (respect device pixel ratio scaling, not just screen resolution).
- **SVG:** text nodes export as real `<text>`/`<foreignObject>` elements, remaining editable/selectable in downstream tools (Illustrator, Figma import, etc.) — flagged P2 since it depends on the rendering approach chosen in §6.9; if `<foreignObject>` is used, some external tools render it inconsistently, so this needs a spike before committing to a date.
- **PDF:** same real-text goal as SVG where the export pipeline allows it.

---

## 7. Data Model Changes

Extend the existing node schema with a `TextNode` (or a `text` field on the generic node, depending on current architecture):

```ts
interface TextNode extends BaseNode {
  type: 'text';
  content: RichTextContent;      // array of runs: { text, bold?, italic?, underline?, strikethrough?, color?, fontFamily?, fontSize? }
  width: number;
  height: number;                 // derived/auto unless sizingMode === 'fixed-both'
  sizingMode: 'auto' | 'fixed-width' | 'fixed-both';
  defaultStyle: TextStyle;        // fallback for runs without overrides
  align: 'left' | 'center' | 'right';
  lineHeight: number;
  boundTo?: string;                // parent shape id, if this is a bound label
  locked?: boolean;
}
```

- `BatchMoveNodesCommand` (from the auto-layout plan) already handles position changes for text nodes for free, as long as `TextNode` conforms to the same `id/x/y/width/height` shape the auto-layout utility expects — worth double-checking `layoutDiagram` measures text node width/height correctly rather than treating them as zero-size, since orphaned text labels would otherwise get collapsed onto their anchor point during auto-arrange.

---

## 8. Technical Considerations

- **Rendering approach decision (blocking, needs a spike):** DOM overlay (absolutely-positioned `<div contenteditable>` synced to canvas transform) vs. SVG `foreignObject` vs. custom text-layout-and-canvas-paint (like Excalidraw's Roughjs-adjacent approach). This choice affects zoom crispness (§6.9), export fidelity (§6.13), and accessibility (§6.12) simultaneously — recommend prototyping the DOM-overlay approach first since it gets native text editing, IME support, and accessibility "for free," at the cost of more complex canvas-transform sync math.
- **IME / international input:** contenteditable-based editing must correctly support IME composition (Chinese/Japanese/Korean input) — a common bug source if editing is hand-rolled instead of using native contenteditable.
- **Performance:** many text nodes (50+) with live formatting toolbars should not cause jank; consider virtualizing the floating toolbar and debouncing wrap recalculation on resize drag.
- **Wrap algorithm consistency:** wrapping must be computed with the same font metrics used for rendering (measure via an offscreen mirror element, not an approximation), or resize handles will fight with the actual rendered wrap points.

---

## 9. Edge Cases to Handle

- Typing a very long unbroken string with no spaces (must hard-break, not overflow the container).
- Deleting all text in a bound label — does the shape lose its label placeholder, or show empty? (Recommendation: revert to unlabeled state, same as §6.5.)
- Undo immediately after creation, before any text is typed (should cleanly remove the node with no residual history noise).
- Resizing a fixed-width text box down below what its longest word needs (must not let width go below one word's rendered length, or text will overflow the box).
- Pasting extremely large blocks of text (10,000+ characters) — confirm no UI freeze; consider a soft character-count warning, not a hard block.
- Zooming while actively editing text (caret position and floating toolbar must stay anchored correctly).
- Font family selected by the user isn't available/loaded (fallback chain must be defined, not left to the browser default silently).

---

## 10. Success Metrics

- % of new diagrams that contain at least one text node (adoption).
- Support tickets/feedback mentioning "can't add text" or "text looks blurry" trend to zero post-launch.
- Undo-related complaints about text editing (e.g., "undo did nothing" or "undo deleted too much") trend to zero — this is the most bug-prone area per §6.11.

---

## 11. Out of Scope for v1 (Explicitly)

- Tables, embedded media inside text
- Real-time character-level co-editing
- Rich paste from external apps (HTML clipboard preserved formatting)
- RTL/bidi text
- Spellcheck UI / grammar suggestions
- Comments anchored to text ranges

---

## 12. Open Questions for Review

1. **UI placement:** where does the floating formatting toolbar appear — above the node, or a persistent panel (like a right sidebar)? Recommend above-node floating toolbar for consistency with the click-to-edit model, but confirm against existing shape-selection UI patterns already in Airsketch.
2. **Scale vs. resize on corner-drag:** confirmed default behavior, or should it be user-configurable per node (see §6.4)?
3. **Bound label overflow:** confirm "auto-grow the shape" as the default (§6.5) — this could visually conflict with shapes that have fixed dimensions elsewhere (e.g., part of a class diagram where shape size is semantically meaningful).
4. **Rendering approach** (§8): needs a technical spike/decision before implementation starts, since it's a dependency for almost every other section.
5. Should the Text tool remain "sticky" (stay active after creating one text node, for rapid multi-note creation) or always snap back to Select? Recommend a togglable "lock tool" option, matching Miro/FigJam conventions.