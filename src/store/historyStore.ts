import { create } from 'zustand'
import type { DiagramNode, DiagramEdge, Port, TextRun, TextStyle, TextAlign } from './canvasStore';

// Command interface
export interface Command {
  execute(): void;
  undo(): void;
  redo(): void;
}

// Specific command types with state payloads
export interface CreateNodeCommand extends Command {
  type: 'CreateNode';
  node: DiagramNode;
}

export interface DeleteNodeCommand extends Command {
  type: 'DeleteNode';
  node: DiagramNode;
}

export interface MoveNodeCommand extends Command {
  type: 'MoveNode';
  nodeId: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface ResizeNodeCommand extends Command {
  type: 'ResizeNode';
  nodeId: string;
  from: { width: number; height: number };
  to: { width: number; height: number };
}

export interface CreateEdgeCommand extends Command {
  type: 'CreateEdge';
  edge: DiagramEdge;
}

export interface DeleteEdgeCommand extends Command {
  type: 'DeleteEdge';
  edge: DiagramEdge;
}

export interface BatchMoveNodesCommand extends Command {
  type: 'BatchMoveNodes';
  moves: { nodeId: string; from: { x: number; y: number }; to: { x: number; y: number } }[];
  edgeUpdates?: { edgeId: string; from: { sourcePort: Port; targetPort: Port }; to: { sourcePort: Port; targetPort: Port } }[];
}

// Snapshot of a text node's mutable text properties (used for one-step undo of an edit session)
export interface TextStateSnapshot {
  content: TextRun[];
  defaultStyle?: TextStyle;
  align?: TextAlign;
  lineHeight?: number;
  width?: number;
  height?: number;
}

export interface CommitTextEditCommand extends Command {
  type: 'CommitTextEdit';
  nodeId: string;
  before: TextStateSnapshot;
  after: TextStateSnapshot;
}

export interface UpdateTextStyleCommand extends Command {
  type: 'UpdateTextStyle';
  nodeId: string;
  before: TextStyle;
  after: TextStyle;
}

export interface UpdateTextAlignCommand extends Command {
  type: 'UpdateTextAlign';
  nodeId: string;
  before: TextAlign;
  after: TextAlign;
}

interface HistoryState {
  undoStack: Command[];
  redoStack: Command[];
  canUndo: boolean;
  canRedo: boolean;

  // Push a new command to the undo stack
  pushCommand: (command: Command) => void;

  // Undo the last command
  undo: () => void;

  // Redo the last undone command
  redo: () => void;

  // Clear history (e.g., after loading a new diagram)
  clearHistory: () => void;
}

const useHistoryStore = create<HistoryState>((set, get) => ({
  undoStack: [],
  redoStack: [],
  canUndo: false,
  canRedo: false,

  pushCommand: (command: Command) => {
    set(state => ({
      undoStack: [...state.undoStack, command],
      redoStack: [], // Clear redo stack when new action is performed
      canUndo: true,
      canRedo: false,
    }));
  },

  undo: () => {
    const { undoStack, redoStack } = get();
    if (undoStack.length === 0) return;

    const command = undoStack[undoStack.length - 1];
    command.undo();

    set({
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, command],
      canUndo: undoStack.length > 1,
      canRedo: true,
    });
  },

  redo: () => {
    const { undoStack, redoStack } = get();
    if (redoStack.length === 0) return;

    const command = redoStack[redoStack.length - 1];
    command.redo();

    set({
      undoStack: [...undoStack, command],
      redoStack: redoStack.slice(0, -1),
      canUndo: true,
      canRedo: redoStack.length > 1,
    });
  },

  clearHistory: () => {
    set({
      undoStack: [],
      redoStack: [],
      canUndo: false,
      canRedo: false,
    });
  },
}));

export default useHistoryStore;
