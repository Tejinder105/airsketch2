import { Stage } from 'react-konva';
import CanvasLayer from './CanvasLayer';
import useTool from '../../store/uiStore';
import useCanvasStore from '../../store/canvasStore';
import useInterctionStore from '../../store/interactionStore';
import useHistoryStore from '../../store/historyStore';
import useViewportStore from '../../store/viewportStore';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useEffect, useRef, useState } from 'react';
import {
  createCreateNodeCommand,
  createDeleteNodeCommand,
  createDeleteEdgeCommand,
  createMoveNodeCommand,
  createUpdateTextStyleCommand,
} from '../../lib/commands';
import { getClipboardText } from '../../lib/clipboard';
import { measureText } from '../../lib/text-measure';
import { snapPointToGrid } from './GridLayer';
import type { TextStyle, DiagramNode } from '../../store/canvasStore';

const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];
const DEFAULT_TEXT_STYLE: TextStyle = {
  fontSize: 16,
  fontFamily: 'Inter, sans-serif',
  color: '#1F2937',
  bold: false,
  italic: false,
};
const MAX_TEXT_WIDTH = 600;

// Stage coordinates → world coordinates (accounts for pan/zoom)
function screenToWorld(x: number, y: number, scale: number, offsetX: number, offsetY: number) {
  return {
    x: (x - offsetX) / scale,
    y: (y - offsetY) / scale,
  };
}

export default function CanvasStage() {
  const { activeTool, setActiveTool, snapToGrid, gridSpacing } = useTool();
  const {
    isDrawing, drawingStart, drawingCurrent, setDrawingStart, setIsDrawing, setDrawingCurrent,
    connectorStart, clearConnectorStart
  } = useInterctionStore();
  const { clearSelection, selectNode, selectedNodeIds, selectedEdgeIds, nodes, edges, updateNode } = useCanvasStore();
  const { pushCommand, undo, redo } = useHistoryStore();
  const { scale, offsetX, offsetY, setScale, setOffset, resetViewport } = useViewportStore();

  // Track initial state for drag optimization
  const dragStartRef = useRef<{ nodeId: string; x: number; y: number } | null>(null);

  // Pan state
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const interaction = useInterctionStore.getState();

      // Resolve the text node that formatting shortcuts act on:
      // the one being edited, or a single selected text node.
      const resolveTargetText = (): DiagramNode | undefined => {
        if (interaction.isEditingText && interaction.editingTextNodeId) {
          return nodes.find(n => n.id === interaction.editingTextNodeId && n.type === 'text');
        }
        const sel = nodes.filter(n => selectedNodeIds.includes(n.id) && n.type === 'text');
        return sel.length === 1 ? sel[0] : undefined;
      };

      // Text formatting shortcuts: Ctrl/Cmd+B (bold), +I (italic), +Shift+>/< (font size)
      if (e.ctrlKey || e.metaKey) {
        const target = resolveTargetText();
        if (target) {
          const apply = (updates: Partial<TextStyle>) => {
            const before = target.defaultStyle || DEFAULT_TEXT_STYLE;
            const cmd = createUpdateTextStyleCommand(target.id, before, { ...before, ...updates });
            cmd.execute();
            pushCommand(cmd);
          };
          const k = e.key.toLowerCase();
          if (k === 'b') {
            e.preventDefault();
            apply({ bold: !target.defaultStyle?.bold });
            return;
          }
          if (k === 'i') {
            e.preventDefault();
            apply({ italic: !target.defaultStyle?.italic });
            return;
          }
          const cur = target.defaultStyle?.fontSize ?? DEFAULT_TEXT_STYLE.fontSize;
          if (e.shiftKey && (e.key === '.' || e.key === '>')) {
            const next = FONT_SIZES.find(s => s > cur) ?? cur;
            if (next !== cur) { e.preventDefault(); apply({ fontSize: next }); }
            return;
          }
          if (e.shiftKey && (e.key === ',' || e.key === '<')) {
            const i = FONT_SIZES.indexOf(cur);
            const next = i > 0 ? FONT_SIZES[i - 1] : cur;
            if (next !== cur) { e.preventDefault(); apply({ fontSize: next }); }
            return;
          }
        }
      }

      // While editing text, the textarea owns every other key (typing, native undo, delete, paste).
      if (interaction.isEditingText) return;

      // Track Space for pan mode
      if (e.key === ' ' && !spacePressed) {
        e.preventDefault();
        setSpacePressed(true);
      }
      // Reset viewport: R
      if (e.key === 'r' || e.key === 'R') {
        resetViewport();
      }
      // Undo: Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Redo: Ctrl+Y or Ctrl+Shift+Z or Cmd+Shift+Z
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
      // Delete
      if (e.key === 'Delete' || e.key === 'Backspace') {
        selectedNodeIds.forEach(id => {
          const node = nodes.find(n => n.id === id);
          if (node && !node.isLocked) {
            const command = createDeleteNodeCommand(node);
            command.execute();
            pushCommand(command);
          }
        });
        selectedEdgeIds.forEach(id => {
          const edge = edges.find(e => e.id === id);
          if (edge && !edge.isLocked) {
            const command = createDeleteEdgeCommand(edge);
            command.execute();
            pushCommand(command);
          }
        });
        clearSelection();
      }

      // Copy: Ctrl+C
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        const toCopy = nodes.filter(n => selectedNodeIds.includes(n.id));
        if (toCopy.length > 0) {
           useCanvasStore.getState().setClipboard(toCopy);
        }
      }

      // Paste: Ctrl+V
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        const clipboard = useCanvasStore.getState().clipboard;
        if (clipboard.length > 0) {
          clearSelection();
          clipboard.forEach(node => {
            const newNode = { ...node, id: crypto.randomUUID(), x: node.x + 20, y: node.y + 20 };
            const command = createCreateNodeCommand(newNode);
            command.execute();
            pushCommand(command);
            // Select the pasted node
            useCanvasStore.getState().selectNode(newNode.id, true);
          });
        } else {
          // Nothing copied in-app: paste system clipboard as a new plain-text node
          e.preventDefault();
          void (async () => {
            const text = await getClipboardText();
            if (!text.trim()) return;
            const vp = useViewportStore.getState();
            const wx = (window.innerWidth / 2 - vp.offsetX) / vp.scale;
            const wy = (window.innerHeight / 2 - vp.offsetY) / vp.scale;
            const unwrapped = measureText(text, DEFAULT_TEXT_STYLE.fontSize, DEFAULT_TEXT_STYLE.fontFamily, 'normal', 1.2);
            const useMax = unwrapped.width + 20 > MAX_TEXT_WIDTH;
            const width = useMax ? MAX_TEXT_WIDTH : Math.max(60, unwrapped.width + 20);
            const measured = useMax
              ? measureText(text, DEFAULT_TEXT_STYLE.fontSize, DEFAULT_TEXT_STYLE.fontFamily, 'normal', 1.2, MAX_TEXT_WIDTH - 20)
              : unwrapped;
            const height = Math.max(24, measured.height + 20);
            const newNode = {
              id: crypto.randomUUID(),
              type: 'text' as const,
              x: wx - width / 2,
              y: wy - height / 2,
              width,
              height,
              content: [{ text }],
              defaultStyle: { ...DEFAULT_TEXT_STYLE },
              align: 'left' as const,
              lineHeight: 1.2,
              sizingMode: (useMax ? 'fixed-width' : 'auto') as 'fixed-width' | 'auto',
            };
            const command = createCreateNodeCommand(newNode);
            command.execute();
            pushCommand(command);
            selectNode(newNode.id, false);
          })();
        }
      }

      // Duplicate: Ctrl+D
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault(); // prevent browser bookmark shortcut
        const toDuplicate = nodes.filter(n => selectedNodeIds.includes(n.id));
        if (toDuplicate.length > 0) {
           clearSelection();
           toDuplicate.forEach(node => {
              const newNode = { ...node, id: crypto.randomUUID(), x: node.x + 20, y: node.y + 20 };
              const command = createCreateNodeCommand(newNode);
              command.execute();
              pushCommand(command);
              useCanvasStore.getState().selectNode(newNode.id, true);
           });
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedNodeIds, nodes, undo, redo, pushCommand, clearSelection, selectNode, resetViewport, spacePressed, edges, selectedEdgeIds]);

  function handleMouseDown(e: KonvaEventObject<MouseEvent>) {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Middle mouse or pan tool or space+drag = pan
    if (e.evt.button === 1 || activeTool === "pan" || spacePressed) {
      setIsPanning(true);
      setPanStart({ x: pos.x - offsetX, y: pos.y - offsetY });
      return;
    }

    // Convert screen to world coordinates for drawing
    let worldPos = screenToWorld(pos.x, pos.y, scale, offsetX, offsetY);

    // Apply snap to grid for shapes
    const isShapeTool = ["rectangle", "ellipse", "diamond", "triangle", "hexagon", "parallelogram", "cylinder", "document", "cloud", "actor", "sticky", "text", "arrow", "line", "pencil"].includes(activeTool);
    if (snapToGrid && isShapeTool) {
      worldPos = snapPointToGrid(worldPos, gridSpacing);
    }

    if (activeTool === "connector") {
      // Clicking on stage while connector tool is active cancels connector creation
      if (e.target === stage && connectorStart.nodeId) {
        clearConnectorStart();
        setIsDrawing(false);
      }
      // Enable drawing state for connector preview
      setIsDrawing(true);
      setDrawingStart(worldPos);
      setDrawingCurrent(worldPos);
    } else if (isShapeTool) {
      setIsDrawing(true);
      setDrawingStart(worldPos);
      setDrawingCurrent(worldPos);
    } else if (activeTool === "select") {
      // Capture initial state for drag optimization
      const clickedGroup = e.target.findAncestor('Group', true);
      const clickedNodeId = clickedGroup ? clickedGroup.id() : e.target.id();
      const clickedNode = nodes.find(n => n.id === clickedNodeId);
      if (clickedNode && !clickedNode.isLocked) {
        // Handle selection with shift for multi-select
        selectNode(clickedNodeId, e.evt.shiftKey);
      } else if (e.target === stage) {
        // Start marquee
        setIsDrawing(true);
        setDrawingStart(worldPos);
        setDrawingCurrent(worldPos);
        if (!e.evt.shiftKey) {
          clearSelection();
        }
      }
    }
  }

  function handleMouseMove(e: KonvaEventObject<MouseEvent>) {
    const stage = e.target.getStage();
    if (!stage) return;
    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Handle panning
    if (isPanning) {
      setOffset(pos.x - panStart.x, pos.y - panStart.y);
      return;
    }

    // Convert to world coordinates for drawing
    let worldPos = screenToWorld(pos.x, pos.y, scale, offsetX, offsetY);

    // Apply snap to grid for drawing preview
    const isShapeTool = ["rectangle", "ellipse", "diamond", "triangle", "hexagon", "parallelogram", "cylinder", "document", "cloud", "actor", "sticky", "text", "arrow", "line", "pencil"].includes(activeTool);
    if (snapToGrid && isShapeTool) {
      worldPos = snapPointToGrid(worldPos, gridSpacing);
    }

    if (activeTool === "connector" && (isDrawing || connectorStart.nodeId)) {
      setDrawingCurrent(worldPos);
    } else if (isDrawing && (isShapeTool || activeTool === "select")) {
      setDrawingCurrent(worldPos);
    }
  }

  function handleMouseUp(e: KonvaEventObject<MouseEvent>) {
    // End panning
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    // End connector drawing state (but keep connectorStart for port clicks)
    if (activeTool === "connector" && isDrawing) {
      setIsDrawing(false);
      return;
    }

    if (activeTool === "select" && isDrawing) {
      const startPos = drawingStart;
      const endPos = drawingCurrent;
      const x = Math.min(startPos.x, endPos.x);
      const y = Math.min(startPos.y, endPos.y);
      const width = Math.abs(endPos.x - startPos.x);
      const height = Math.abs(endPos.y - startPos.y);

      if (width > 0 && height > 0) {
        const idsToSelect: string[] = [];
        nodes.forEach(node => {
           const intersect = !(
             node.x > x + width ||
             node.x + node.width < x ||
             node.y > y + height ||
             node.y + node.height < y
           );
           if (intersect && !node.isLocked) {
             idsToSelect.push(node.id);
           }
        });
        if (idsToSelect.length > 0) {
          if (e.evt.shiftKey) {
            const current = useCanvasStore.getState().selectedNodeIds;
            const merged = Array.from(new Set([...current, ...idsToSelect]));
            useCanvasStore.setState({ selectedNodeIds: merged, selectedEdgeIds: [] });
          } else {
            useCanvasStore.setState({ selectedNodeIds: idsToSelect, selectedEdgeIds: [] });
          }
        }
      }
      setIsDrawing(false);
      return;
    }

    const isShapeTool = ["rectangle", "ellipse", "diamond", "triangle", "hexagon", "parallelogram", "cylinder", "document", "cloud", "actor", "sticky", "text", "arrow", "line", "pencil"].includes(activeTool);

    if (isShapeTool) {
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (pos) {
        let worldPos = screenToWorld(pos.x, pos.y, scale, offsetX, offsetY);
        let startPos = drawingStart;

        // Apply snap to grid
        if (snapToGrid) {
          worldPos = snapPointToGrid(worldPos, gridSpacing);
          startPos = snapPointToGrid(drawingStart, gridSpacing);
        }

        const x = Math.min(startPos.x, worldPos.x);
        const y = Math.min(startPos.y, worldPos.y);
        const width = Math.abs(worldPos.x - startPos.x);
        const height = Math.abs(worldPos.y - startPos.y);

        // Text tool special handling
        if (activeTool === "text") {
          const isClick = width < 5 && height < 5;
          const defaultStyle = { ...DEFAULT_TEXT_STYLE };

          if (isClick) {
            // Click creation: auto-width text node
            const newNode = {
              id: crypto.randomUUID(),
              type: 'text' as const,
              x: startPos.x,
              y: startPos.y,
              width: 200, // Max auto-width
              height: 24, // Will auto-size based on content
              content: [{ text: '' }],
              defaultStyle,
              align: 'left' as const,
              lineHeight: 1.2,
              sizingMode: 'auto' as const,
            };
            const command = createCreateNodeCommand(newNode);
            command.execute();
            pushCommand(command);
            setActiveTool('select');
            selectNode(newNode.id);
            // Enter edit mode immediately after creation
            useInterctionStore.getState().setEditingTextNodeId(newNode.id);
            useInterctionStore.getState().setIsEditingText(true);
          } else if (width > 0) {
            // Drag creation: fixed-width text node
            const newNode = {
              id: crypto.randomUUID(),
              type: 'text' as const,
              x,
              y,
              width,
              height: 24, // Will auto-grow based on content
              content: [{ text: '' }],
              defaultStyle,
              align: 'left' as const,
              lineHeight: 1.2,
              sizingMode: 'fixed-width' as const,
            };
            const command = createCreateNodeCommand(newNode);
            command.execute();
            pushCommand(command);
            setActiveTool('select');
            selectNode(newNode.id);
            useInterctionStore.getState().setEditingTextNodeId(newNode.id);
            useInterctionStore.getState().setIsEditingText(true);
          }
        } else if (width > 0 && height > 0) {
          // Other shape tools: existing behavior
          const newNode = {
            id: crypto.randomUUID(),
            type: activeTool as any,
            x,
            y,
            width,
            height,
          };
          const command = createCreateNodeCommand(newNode);
          command.execute();
          pushCommand(command);
          setActiveTool("select");
          selectNode(newNode.id);
        }
      }
      setIsDrawing(false);
    }
  }



  function handleDragStart(e: KonvaEventObject<DragEvent>) {
    const nodeId = e.target.id();

    // Support multi-move: if dragging a selected node, track all selected nodes
    if (selectedNodeIds.includes(nodeId)) {
      const startPositions: Record<string, { x: number; y: number }> = {};
      selectedNodeIds.forEach(id => {
        const node = nodes.find(n => n.id === id);
        if (node) startPositions[id] = { x: node.x, y: node.y };
      });
      dragStartRef.current = { nodeId, startPositions } as any;
    } else {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        dragStartRef.current = { nodeId, startPositions: { [nodeId]: { x: node.x, y: node.y } } } as any;
      }
    }
  }

  function handleDragEnd(e: KonvaEventObject<DragEvent>) {
    const nodeId = e.target.id();
    const dragState = dragStartRef.current as any;
    if (!dragState) return;

    // Get the final position from the Konva target
    const toX = e.target.x();
    const toY = e.target.y();

    if (selectedNodeIds.includes(nodeId) && dragState.startPositions[nodeId]) {
      const fromX = dragState.startPositions[nodeId].x;
      const fromY = dragState.startPositions[nodeId].y;
      const deltaX = toX - fromX;
      const deltaY = toY - fromY;

      if (deltaX !== 0 || deltaY !== 0) {
        selectedNodeIds.forEach(id => {
          if (dragState.startPositions[id]) {
            const newX = dragState.startPositions[id].x + deltaX;
            const newY = dragState.startPositions[id].y + deltaY;
            updateNode(id, { x: newX, y: newY });

            // TODO: group into a single composite command for history
            const command = createMoveNodeCommand(
              id,
              { x: dragState.startPositions[id].x, y: dragState.startPositions[id].y },
              { x: newX, y: newY }
            );
            pushCommand(command);
          }
        });
      }
    } else {
      updateNode(nodeId, { x: toX, y: toY });
      if (dragState.startPositions[nodeId]) {
        const fromX = dragState.startPositions[nodeId].x;
        const fromY = dragState.startPositions[nodeId].y;
        if (fromX !== toX || fromY !== toY) {
          const command = createMoveNodeCommand(
            nodeId,
            { x: fromX, y: fromY },
            { x: toX, y: toY }
          );
          pushCommand(command);
        }
      }
    }
    dragStartRef.current = null;
  }

  function handleDragMove(e: KonvaEventObject<DragEvent>) {
    const stage = e.target.getStage();
    if (!stage) return;

    // Multi-move visuals
    const nodeId = e.target.id();
    const dragState = dragStartRef.current as any;
    if (dragState && selectedNodeIds.includes(nodeId) && dragState.startPositions[nodeId]) {
       const fromX = dragState.startPositions[nodeId].x;
       const fromY = dragState.startPositions[nodeId].y;
       const deltaX = e.target.x() - fromX;
       const deltaY = e.target.y() - fromY;

       selectedNodeIds.forEach(id => {
         if (id !== nodeId && dragState.startPositions[id]) {
            let shape = stage.findOne(`#${id}`);
            if (shape) {
               shape = shape.findAncestor('Group', true) || shape;
               shape.x(dragState.startPositions[id].x + deltaX);
               shape.y(dragState.startPositions[id].y + deltaY);
            }
         }
       });
    }
  }

  function handleWheel(e: KonvaEventObject<WheelEvent>) {
    e.evt.preventDefault();

    const stage = e.target.getStage();
    if (!stage) return;

    // If Ctrl/Cmd is not pressed, treat as a pan (standard trackpad scrolling)
    if (!e.evt.ctrlKey && !e.evt.metaKey) {
      setOffset(offsetX - e.evt.deltaX, offsetY - e.evt.deltaY);
      return;
    }

    // Zoom centered on cursor (when Ctrl/Cmd is pressed, e.g. pinch-to-zoom)
    const oldScale = scale;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    // Calculate new scale (0.05 to 8 range)
    const scaleBy = 1.1;
    const newScale = e.evt.deltaY < 0
      ? Math.min(8, oldScale * scaleBy)
      : Math.max(0.05, oldScale / scaleBy);

    // Adjust offset to keep pointer at same world position
    const newX = pointer.x - (pointer.x - offsetX) * (newScale / oldScale);
    const newY = pointer.y - (pointer.y - offsetY) * (newScale / oldScale);

    setScale(newScale);
    setOffset(newX, newY);
  }

  function handleContextMenu(e: KonvaEventObject<MouseEvent>) {
    e.evt.preventDefault();
    const nodeId = e.target.id();
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const newLockedState = !node.isLocked;
      updateNode(nodeId, { isLocked: newLockedState });
      if (newLockedState && selectedNodeIds.includes(nodeId)) {
         // Deselect if locked
         const newSelection = selectedNodeIds.filter(id => id !== nodeId);
         clearSelection();
         newSelection.forEach(id => selectNode(id, true));
      } else if (!newLockedState) {
         // Select it when unlocked
         selectNode(nodeId, false);
      }
    }
  }

  return (
    <Stage
      width={window.innerWidth}
      height={window.innerHeight}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragMove={handleDragMove}
      onContextMenu={handleContextMenu}
      style={{ cursor: isPanning || activeTool === "pan" ? "grab" : spacePressed ? "grab" : "default" }}
    >
      <CanvasLayer />
    </Stage>
  );
};
