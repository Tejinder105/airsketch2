import { useRef } from 'react';
import useCanvasStore from '../store/canvasStore';
import useHistoryStore from '../store/historyStore';
import useTool from '../store/uiStore';
import { createMoveNodeCommand } from './commands';
import type { KonvaEventObject } from 'konva/lib/Node';

export function useNodeDrag(nodeId: string, initialX: number, initialY: number) {
  const dragStartPos = useRef<{ x: number; y: number }>({ x: initialX, y: initialY });
  const multiStartPos = useRef<Record<string, { x: number; y: number }>>({});
  const rafRef = useRef<number | null>(null);

  const onDragStart = (e: KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true;
    dragStartPos.current = { x: e.target.x(), y: e.target.y() };
    const { selectedNodeIds, nodes } = useCanvasStore.getState();
    if (selectedNodeIds.includes(nodeId) && selectedNodeIds.length > 1) {
      const posMap: Record<string, { x: number; y: number }> = {};
      selectedNodeIds.forEach(id => {
        const n = nodes.find(node => node.id === id);
        if (n) posMap[id] = { x: n.x, y: n.y };
      });
      multiStartPos.current = posMap;
    } else {
      multiStartPos.current = {};
    }
  };

  const onDragMove = (e: KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true;
    // Throttle updates to animation frames for smooth edge tracking and prevent state desynchronization
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const currentX = e.target.x();
      const currentY = e.target.y();
      const deltaX = currentX - dragStartPos.current.x;
      const deltaY = currentY - dragStartPos.current.y;

      const { selectedNodeIds, updateNode } = useCanvasStore.getState();
      if (selectedNodeIds.includes(nodeId) && selectedNodeIds.length > 1 && Object.keys(multiStartPos.current).length > 0) {
        const stage = e.target.getStage();
        selectedNodeIds.forEach(id => {
          if (id === nodeId) {
            updateNode(id, { x: currentX, y: currentY });
          } else if (multiStartPos.current[id]) {
            const newX = multiStartPos.current[id].x + deltaX;
            const newY = multiStartPos.current[id].y + deltaY;
            if (stage) {
              const shape = stage.findOne(`#${id}`);
              if (shape) {
                shape.x(newX);
                shape.y(newY);
              }
            }
            updateNode(id, { x: newX, y: newY });
          }
        });
      } else {
        updateNode(nodeId, { x: currentX, y: currentY });
      }
    });
  };

  const onDragEnd = (e: KonvaEventObject<DragEvent>) => {
    e.cancelBubble = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const newX = e.target.x();
    const newY = e.target.y();
    const deltaX = newX - dragStartPos.current.x;
    const deltaY = newY - dragStartPos.current.y;

    const { selectedNodeIds, updateNode } = useCanvasStore.getState();
    const { pushCommand } = useHistoryStore.getState();

    if (selectedNodeIds.includes(nodeId) && selectedNodeIds.length > 1 && Object.keys(multiStartPos.current).length > 0) {
      selectedNodeIds.forEach(id => {
        if (id === nodeId) {
          updateNode(id, { x: newX, y: newY });
          if (deltaX !== 0 || deltaY !== 0) {
            pushCommand(createMoveNodeCommand(id, dragStartPos.current, { x: newX, y: newY }));
          }
        } else if (multiStartPos.current[id]) {
          const finalX = multiStartPos.current[id].x + deltaX;
          const finalY = multiStartPos.current[id].y + deltaY;
          updateNode(id, { x: finalX, y: finalY });
          if (deltaX !== 0 || deltaY !== 0) {
            pushCommand(createMoveNodeCommand(id, multiStartPos.current[id], { x: finalX, y: finalY }));
          }
        }
      });
    } else {
      updateNode(nodeId, { x: newX, y: newY });
      if (dragStartPos.current.x !== newX || dragStartPos.current.y !== newY) {
        pushCommand(createMoveNodeCommand(nodeId, dragStartPos.current, { x: newX, y: newY }));
      }
    }
    multiStartPos.current = {};
  };

  const onMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    const { activeTool } = useTool.getState();
    const { selectNode, selectedNodeIds } = useCanvasStore.getState();
    if (activeTool !== 'select') return;

    const isShift = e.evt.shiftKey;
    if (isShift) {
      selectNode(nodeId, true);
    } else {
      if (!selectedNodeIds.includes(nodeId)) {
        selectNode(nodeId, false);
      }
    }
  };

  const onClick = (e: KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    const { activeTool } = useTool.getState();
    const { selectNode, selectedNodeIds } = useCanvasStore.getState();
    if (activeTool !== 'select') return;

    const isShift = e.evt.shiftKey;
    if (!isShift && selectedNodeIds.includes(nodeId) && selectedNodeIds.length > 1) {
      selectNode(nodeId, false);
    }
  };

  return { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick };
}

