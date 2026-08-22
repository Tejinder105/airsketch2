import dagre from 'dagre';
import useCanvasStore, { type DiagramNode, type Port } from '../store/canvasStore';
import useHistoryStore from '../store/historyStore';
import useViewportStore from '../store/viewportStore';
import { createBatchMoveNodesCommand } from './commands';

export type LayoutDirection = 'TB' | 'LR';

interface ComponentLayout {
  nodes: { id: string; x: number; y: number; width: number; height: number }[];
  minX: number;
  minY: number;
  width: number;
  height: number;
}

/**
 * Automatically organize diagram nodes into clean hierarchical trees or pipelines using Dagre.
 * Handles locked node exclusion, connected component subgraph packing, auto-size fallbacks, and feedback cycles.
 */
export function layoutDiagram(direction: LayoutDirection = 'TB'): void {
  const { nodes, edges } = useCanvasStore.getState();
  if (nodes.length <= 1) return;

  // 1. Exclude locked nodes from layout candidates
  const unlockedNodes = nodes.filter(n => !n.isLocked);
  if (unlockedNodes.length === 0) return;

  const unlockedNodeIds = new Set(unlockedNodes.map(n => n.id));
  const validEdges = edges.filter(
    e => unlockedNodeIds.has(e.sourceNodeId) && unlockedNodeIds.has(e.targetNodeId)
  );

  // 2. Decompose unlocked nodes into connected components using BFS
  const adj = new Map<string, string[]>();
  unlockedNodes.forEach(n => adj.set(n.id, []));
  validEdges.forEach(e => {
    adj.get(e.sourceNodeId)?.push(e.targetNodeId);
    adj.get(e.targetNodeId)?.push(e.sourceNodeId);
  });

  const visited = new Set<string>();
  const components: DiagramNode[][] = [];

  for (const node of unlockedNodes) {
    if (visited.has(node.id)) continue;
    const comp: DiagramNode[] = [];
    const queue = [node.id];
    visited.add(node.id);

    while (queue.length > 0) {
      const currId = queue.shift()!;
      const currNode = unlockedNodes.find(n => n.id === currId);
      if (currNode) comp.push(currNode);

      const neighbors = adj.get(currId) || [];
      for (const nb of neighbors) {
        if (!visited.has(nb)) {
          visited.add(nb);
          queue.push(nb);
        }
      }
    }
    components.push(comp);
  }

  // Sort components by size descending (largest main tree first, standalone nodes last)
  components.sort((a, b) => b.length - a.length);

  // 3. Layout each component independently using Dagre
  const laidOutComponents: ComponentLayout[] = components.map(comp => {
    const g = new dagre.graphlib.Graph();
    g.setGraph({
      rankdir: direction,
      acyclicer: 'greedy', // Handle feedback cycles (e.g. A -> B -> A) cleanly
      nodesep: 80,
      ranksep: 100,
      marginx: 20,
      marginy: 20,
    });
    g.setDefaultEdgeLabel(() => ({}));

    const compIds = new Set(comp.map(n => n.id));
    const compEdges = validEdges.filter(e => compIds.has(e.sourceNodeId) && compIds.has(e.targetNodeId));

    // Register nodes with robust positive fallback dimensions
    for (const n of comp) {
      const w = Math.max(80, n.width || 120);
      const h = Math.max(40, n.height || 80);
      g.setNode(n.id, { width: w, height: h });
    }

    // Register edges
    for (const e of compEdges) {
      g.setEdge(e.sourceNodeId, e.targetNodeId);
    }

    dagre.layout(g);

    // Extract coordinates (convert Dagre center to Airsketch top-left) and compute bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const nodeLayouts = comp.map(n => {
      const w = Math.max(80, n.width || 120);
      const h = Math.max(40, n.height || 80);
      const dagreNode = g.node(n.id);
      const x = dagreNode ? dagreNode.x - w / 2 : n.x;
      const y = dagreNode ? dagreNode.y - h / 2 : n.y;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
      return { id: n.id, x, y, width: w, height: h };
    });

    return {
      nodes: nodeLayouts,
      minX: minX === Infinity ? 0 : minX,
      minY: minY === Infinity ? 0 : minY,
      width: maxX === -Infinity ? 100 : maxX - minX,
      height: maxY === -Infinity ? 100 : maxY - minY,
    };
  });

  // 4. Subgraph Packing Post-Pass: arrange independent components side-by-side with 100px gap
  const gap = 100;
  const maxRowWidth = 2200;
  let currentX = 0;
  let currentY = 0;
  let rowMaxHeight = 0;

  const finalMoves: { nodeId: string; from: { x: number; y: number }; to: { x: number; y: number } }[] = [];

  for (const comp of laidOutComponents) {
    if (currentX > 0 && currentX + comp.width > maxRowWidth) {
      currentX = 0;
      currentY += rowMaxHeight + gap;
      rowMaxHeight = 0;
    }

    const offsetX = currentX - comp.minX;
    const offsetY = currentY - comp.minY;

    for (const item of comp.nodes) {
      const origNode = unlockedNodes.find(n => n.id === item.id);
      if (!origNode) continue;

      const newX = Math.round(item.x + offsetX);
      const newY = Math.round(item.y + offsetY);

      if (Math.abs(newX - origNode.x) > 0.5 || Math.abs(newY - origNode.y) > 0.5) {
        finalMoves.push({
          nodeId: item.id,
          from: { x: origNode.x, y: origNode.y },
          to: { x: newX, y: newY },
        });
      }
    }

    currentX += comp.width + gap;
    if (comp.height > rowMaxHeight) rowMaxHeight = comp.height;
  }

  // 5. Execute batch move and intelligent edge port alignment with undo/redo support
  const posMap = new Map<string, { x: number; y: number; width: number; height: number }>();
  for (const n of unlockedNodes) {
    const move = finalMoves.find(m => m.nodeId === n.id);
    const w = Math.max(80, n.width || 120);
    const h = Math.max(40, n.height || 80);
    posMap.set(n.id, {
      x: move ? move.to.x : n.x,
      y: move ? move.to.y : n.y,
      width: w,
      height: h,
    });
  }

  const edgeUpdates: { edgeId: string; from: { sourcePort: Port; targetPort: Port }; to: { sourcePort: Port; targetPort: Port } }[] = [];
  for (const e of validEdges) {
    const src = posMap.get(e.sourceNodeId);
    const tgt = posMap.get(e.targetNodeId);
    if (!src || !tgt) continue;

    let newSourcePort: Port = e.sourcePort;
    let newTargetPort: Port = e.targetPort;

    const dx = (tgt.x + tgt.width / 2) - (src.x + src.width / 2);
    const dy = (tgt.y + tgt.height / 2) - (src.y + src.height / 2);

    if (direction === 'TB') {
      if (dy > 30) {
        newSourcePort = 'bottom';
        newTargetPort = 'top';
      } else if (dy < -30) {
        newSourcePort = dx >= 0 ? 'right' : 'left';
        newTargetPort = dx >= 0 ? 'right' : 'left';
      } else {
        newSourcePort = dx >= 0 ? 'right' : 'left';
        newTargetPort = dx >= 0 ? 'left' : 'right';
      }
    } else {
      if (dx > 30) {
        newSourcePort = 'right';
        newTargetPort = 'left';
      } else if (dx < -30) {
        newSourcePort = dy >= 0 ? 'bottom' : 'top';
        newTargetPort = dy >= 0 ? 'bottom' : 'top';
      } else {
        newSourcePort = dy >= 0 ? 'bottom' : 'top';
        newTargetPort = dy >= 0 ? 'top' : 'bottom';
      }
    }

    if (newSourcePort !== e.sourcePort || newTargetPort !== e.targetPort) {
      edgeUpdates.push({
        edgeId: e.id,
        from: { sourcePort: e.sourcePort, targetPort: e.targetPort },
        to: { sourcePort: newSourcePort, targetPort: newTargetPort },
      });
    }
  }

  if (finalMoves.length > 0 || edgeUpdates.length > 0) {
    const command = createBatchMoveNodesCommand(finalMoves, edgeUpdates);
    command.execute();
    useHistoryStore.getState().pushCommand(command);
  }

  // 6. Center viewport on the tidied diagram
  setTimeout(() => {
    useViewportStore.getState().centerViewport(useCanvasStore.getState().nodes);
  }, 10);
}
