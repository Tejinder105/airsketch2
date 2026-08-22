import type {
  CreateNodeCommand,
  DeleteNodeCommand,
  MoveNodeCommand,
  ResizeNodeCommand,
  CreateEdgeCommand,
  DeleteEdgeCommand,
  BatchMoveNodesCommand,
  CommitTextEditCommand,
  UpdateTextStyleCommand,
  UpdateTextAlignCommand,
  TextStateSnapshot,
} from '../store/historyStore';
import type { DiagramNode, DiagramEdge, Port, TextStyle, TextAlign } from '../store/canvasStore';
import useCanvasStore from '../store/canvasStore';

export function createCreateNodeCommand(node: DiagramNode): CreateNodeCommand {
  return {
    type: 'CreateNode',
    node,
    execute() {
      useCanvasStore.getState().addNode(node);
    },
    undo() {
      useCanvasStore.getState().removeNode(node.id);
    },
    redo() {
      useCanvasStore.getState().addNode(node);
    },
  };
}

export function createDeleteNodeCommand(node: DiagramNode): DeleteNodeCommand {
  return {
    type: 'DeleteNode',
    node,
    execute() {
      useCanvasStore.getState().removeNode(node.id);
    },
    undo() {
      useCanvasStore.getState().addNode(node);
    },
    redo() {
      useCanvasStore.getState().removeNode(node.id);
    },
  };
}

export function createMoveNodeCommand(
  nodeId: string,
  from: { x: number; y: number },
  to: { x: number; y: number }
): MoveNodeCommand {
  return {
    type: 'MoveNode',
    nodeId,
    from,
    to,
    execute() {
      useCanvasStore.getState().updateNode(nodeId, to);
    },
    undo() {
      useCanvasStore.getState().updateNode(nodeId, from);
    },
    redo() {
      useCanvasStore.getState().updateNode(nodeId, to);
    },
  };
}

/**
 * Create a node resize command
 */
export function createResizeNodeCommand(
  nodeId: string,
  from: { width: number; height: number },
  to: { width: number; height: number }
): ResizeNodeCommand {
  return {
    type: 'ResizeNode',
    nodeId,
    from,
    to,
    execute() {
      useCanvasStore.getState().updateNode(nodeId, to);
    },
    undo() {
      useCanvasStore.getState().updateNode(nodeId, from);
    },
    redo() {
      useCanvasStore.getState().updateNode(nodeId, to);
    },
  };
}

/**
 * Create an edge addition command
 */
export function createCreateEdgeCommand(edge: DiagramEdge): CreateEdgeCommand {
  return {
    type: 'CreateEdge',
    edge,
    execute() {
      useCanvasStore.getState().addEdge(edge);
    },
    undo() {
      useCanvasStore.getState().removeEdge(edge.id);
    },
    redo() {
      useCanvasStore.getState().addEdge(edge);
    },
  };
}

/**
 * Create an edge deletion command
 */
export function createDeleteEdgeCommand(edge: DiagramEdge): DeleteEdgeCommand {
  return {
    type: 'DeleteEdge',
    edge,
    execute() {
      useCanvasStore.getState().removeEdge(edge.id);
    },
    undo() {
      useCanvasStore.getState().addEdge(edge);
    },
    redo() {
      useCanvasStore.getState().removeEdge(edge.id);
    },
  };
}

/**
 * Create a batch node move command for auto-layout and multi-shape alignment
 */
export function createBatchMoveNodesCommand(
  moves: { nodeId: string; from: { x: number; y: number }; to: { x: number; y: number } }[],
  edgeUpdates?: { edgeId: string; from: { sourcePort: Port; targetPort: Port }; to: { sourcePort: Port; targetPort: Port } }[]
): BatchMoveNodesCommand {
  return {
    type: 'BatchMoveNodes',
    moves,
    edgeUpdates,
    execute() {
      moves.forEach(m => useCanvasStore.getState().updateNode(m.nodeId, m.to));
      edgeUpdates?.forEach(e => useCanvasStore.getState().updateEdge(e.edgeId, e.to));
    },
    undo() {
      moves.forEach(m => useCanvasStore.getState().updateNode(m.nodeId, m.from));
      edgeUpdates?.forEach(e => useCanvasStore.getState().updateEdge(e.edgeId, e.from));
    },
    redo() {
      moves.forEach(m => useCanvasStore.getState().updateNode(m.nodeId, m.to));
      edgeUpdates?.forEach(e => useCanvasStore.getState().updateEdge(e.edgeId, e.to));
    },
  };
}

/**
 * Create a commit text edit command - captures entire edit session as one history entry.
 * Includes width/height so undo restores auto-sized dimensions alongside the text.
 */
export function createCommitTextEditCommand(
  nodeId: string,
  before: TextStateSnapshot,
  after: TextStateSnapshot
): CommitTextEditCommand {
  return {
    type: 'CommitTextEdit',
    nodeId,
    before,
    after,
    execute() {
      useCanvasStore.getState().updateNode(nodeId, after);
    },
    undo() {
      useCanvasStore.getState().updateNode(nodeId, before);
    },
    redo() {
      useCanvasStore.getState().updateNode(nodeId, after);
    },
  };
}

/**
 * Create a text style update command for formatting changes (bold/italic/size/color)
 */
export function createUpdateTextStyleCommand(
  nodeId: string,
  before: TextStyle,
  after: TextStyle
): UpdateTextStyleCommand {
  return {
    type: 'UpdateTextStyle',
    nodeId,
    before,
    after,
    execute() {
      useCanvasStore.getState().updateNode(nodeId, { defaultStyle: after });
    },
    undo() {
      useCanvasStore.getState().updateNode(nodeId, { defaultStyle: before });
    },
    redo() {
      useCanvasStore.getState().updateNode(nodeId, { defaultStyle: after });
    },
  };
}

/**
 * Create a text alignment update command (left/center/right)
 */
export function createUpdateTextAlignCommand(
  nodeId: string,
  before: TextAlign,
  after: TextAlign
): UpdateTextAlignCommand {
  return {
    type: 'UpdateTextAlign',
    nodeId,
    before,
    after,
    execute() {
      useCanvasStore.getState().updateNode(nodeId, { align: after });
    },
    undo() {
      useCanvasStore.getState().updateNode(nodeId, { align: before });
    },
    redo() {
      useCanvasStore.getState().updateNode(nodeId, { align: after });
    },
  };
}
