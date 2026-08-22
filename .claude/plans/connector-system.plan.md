# Plan: Connector System

**Source PRD**: `Product\Task.md`
**Complexity**: Large

## Summary

Implement a persistent connector system where edges remain attached to nodes during drag operations, unlike Excalidraw. Connectors support multiple routing types (straight, orthogonal, curved, bezier, smart routing), snap to ports, and are safely handled when nodes are deleted.

## Patterns to Mirror

| Category | Source | Pattern |
|-----------|--------|---------|
| Naming | `src/store/canvasStore.ts` | Store uses `add{Entity}`, `update{Entity}`, `remove{Entity}` naming |
| Naming | `src/lib/ports.ts` | Utility functions use `get{Noun}` pattern for position calculations |
| Errors | `src/lib/commands.ts` | Commands return objects with `execute()`, `undo()`, `redo()` methods |
| Logging | `src/store/canvasStore.ts` | Uses `console.log()` for state changes (will improve to proper logger) |
| Data access | `src/store/canvasStore.ts` | Zustand store with immutable updates via spread operator |
| Tests | (N/A - no tests yet) | Will establish Vitest + React Testing Library pattern |

## Files to Change

| File | Action | Why |
|------|--------|-----|
| `src/store/canvasStore.ts` | UPDATE | Add `DiagramEdge`, `Port` types, `edges` array, and edge CRUD methods |
| `src/lib/ports.ts` | UPDATE | Add `findNearestPort()` for snapping connector endpoints |
| `src/lib/connector-routes.ts` | CREATE | Implement connector routing algorithms (straight, orthogonal, curved, bezier, smart) |
| `src/renderers/EdgeRenderer.tsx` | UPDATE | Fix `node.color` bug and add routing type support |
| `src/renderers/NodePorts.tsx` | UPDATE | Make ports interactive (clickable for connector start/end) |
| `src/components/canvas/CanvasStage.tsx` | UPDATE | Add connector tool interaction (drag from port to port) |
| `src/components/canvas/CanvasLayer.tsx` | UPDATE | Render edges layer below nodes |
| `src/lib/commands.ts` | UPDATE | Edge commands already exist, just ensure they work with new store |
| `src/store/interactionStore.ts` | UPDATE | Add connector creation state (start node, start port) |
| `src/components/Toolbar.tsx` | UPDATE | Add connector tool button and routing type selector |

## Tasks

### Task 1: Add Edge Data Model and Store Methods
- **Action**: Extend `canvasStore.ts` with edge types and CRUD operations
- **Mirror**: Follow existing node pattern in `canvasStore.ts:18-44`
- **Validate**: Store compiles, edges can be added/removed/updated

```typescript
// Add to canvasStore.ts
export type Port = 'top' | 'bottom' | 'left' | 'right';

export type ConnectorType = 'straight' | 'orthogonal' | 'curved' | 'bezier' | 'smart';

export interface DiagramEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourcePort: Port;
  targetPort: Port;
  type: ConnectorType;
  color?: string;
  isLocked?: boolean;
}

interface CanvasState {
  edges: DiagramEdge[];
  addEdge: (edge: DiagramEdge) => void;
  updateEdge: (id: string, updates: Partial<DiagramEdge>) => void;
  removeEdge: (id: string) => void;
  getEdgesForNode: (nodeId: string) => DiagramEdge[];
}
```

### Task 2: Implement Port Snapping Utility
- **Action**: Add `findNearestPort()` function to `ports.ts`
- **Mirror**: Follow `getPortPosition` pattern in `ports.ts:9-20`
- **Validate**: Returns nearest port within threshold, null otherwise

```typescript
export function findNearestPort(
  node: DiagramNode,
  point: { x: number; y: number },
  threshold: number = 20
): Port | null {
  // Find which port (top, bottom, left, right) is closest to point
  // Return null if none within threshold pixels
}
```

### Task 3: Implement Connector Routing Algorithms
- **Action**: Create `connector-routes.ts` with path calculation functions
- **Mirror**: Follow utility pattern in `ports.ts`
- **Validate**: Each routing type returns valid point array for Konva Line

```typescript
// connector-routes.ts
export function calculateStraightPath(from: Point, to: Point): number[]
export function calculateOrthogonalPath(from: Point, to: Point, obstacles?: Node[]): number[]
export function calculateCurvedPath(from: Point, to: Point): number[]
export function calculateBezierPath(from: Point, to: Point, controlPoints?: Point[]): number[]
export function calculateSmartRoutingPath(from: Point, to: Point, obstacles: Node[]): number[]
```

### Task 4: Update EdgeRenderer with Routing Support
- **Action**: Fix `node.color` reference bug and add routing type logic
- **Mirror**: Follow renderer pattern in `NodeRenderer.tsx:30-91`
- **Validate**: Renders different connector types correctly

### Task 5: Make Ports Interactive for Connector Creation
- **Action**: Add click handlers to NodePorts for connector start/end
- **Mirror**: Follow click pattern in `CanvasStage.tsx:132-176`
- **Validate**: Clicking port sets connector start state, second click completes connector

### Task 6: Add Connector Creation Interaction to CanvasStage
- **Action**: Handle connector tool mouse events in `CanvasStage.tsx`
- **Mirror**: Follow shape tool pattern in `CanvasStage.tsx:148-175`
- **Validate**: Can drag connector from port to port, snaps to nearest port

### Task 7: Render Edges in CanvasLayer
- **Action**: Add edges layer below nodes in `CanvasLayer.tsx`
- **Mirror**: Follow layer ordering pattern (grid → edges → nodes → UI)
- **Validate**: Edges render below nodes, update when nodes move

### Task 8: Update Interaction Store for Connector State
- **Action**: Add connector creation state tracking
- **Mirror**: Follow drawing state pattern in `interactionStore.ts`
- **Validate**: Tracks connector start node/port while dragging

### Task 9: Add Connector Tool to Toolbar
- **Action**: Add connector button and routing type dropdown
- **Mirror**: Follow existing tool button pattern in `Toolbar.tsx`
- **Validate**: Connector tool selectable, routing type changes persist

### Task 10: Handle Node Deletion Safely
- **Action**: Cascade delete edges when node removed
- **Mirror**: Follow selection cleanup in `CanvasStage.tsx:65-75`
- **Validate**: Deleting node removes all connected edges

## Validation

```bash
# Type check
npx tsc --noEmit

# Run linter
npx eslint src/

# Build verification
npm run build

# Manual smoke test (before E2E is set up)
# 1. Create two nodes
# 2. Select connector tool
# 3. Drag from port on node A to port on node B
# 4. Verify edge appears and persists
# 5. Drag node A - verify edge follows
# 6. Delete node A - verify edge is removed
```

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Smart routing performance with many nodes | Medium | Start with simple orthogonal routing, defer A* to later phase |
| Port snapping feels "mushy" or inaccurate | Medium | Make threshold configurable, add visual snap feedback |
| Edge rendering lags during node drag | Low | Batch edge updates in animation frame, optimize path calculations |
| Deleting node doesn't remove edges | High | Add cascade delete in removeNode() |
| Konva Layer ordering issues | Low | Test early with edges below, between, above nodes |

## Acceptance

- [ ] All tasks complete
- [ ] Validation passes (type check, lint, build)
- [ ] Connectors never detach unexpectedly when dragging nodes
- [ ] Dropping connector on port snaps correctly
- [ ] Deleting node removes all associated connectors
- [ ] All five connector types render correctly
- [ ] Patterns mirrored from existing codebase
