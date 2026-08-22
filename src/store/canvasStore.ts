import { create } from 'zustand'

export type NodeType =
    | "rectangle"
    | "circle"
    | "ellipse"
    | "diamond"
    | "triangle"
    | "hexagon"
    | "parallelogram"
    | "cylinder"
    | "document"
    | "cloud"
    | "actor"
    | "sticky"
    | "text"

// Text-specific types
export interface TextRun {
    text: string;
    bold?: boolean;
    italic?: boolean;
    color?: string;
    fontSize?: number;
    fontFamily?: string;
}

export interface TextStyle {
    fontSize: number;
    fontFamily: string;
    color: string;
    bold: boolean;
    italic: boolean;
}

export type TextSizingMode = 'auto' | 'fixed-width' | 'fixed-both';
export type TextAlign = 'left' | 'center' | 'right';

export interface DiagramNode {
    id: string;
    type: NodeType;
    x: number;
    y: number;
    width: number;
    height: number;
    text?: string; // Legacy field for backward compatibility
    rotation?: number;
    color?: string;
    isLocked?: boolean;
    // Text-specific fields
    content?: TextRun[];
    defaultStyle?: TextStyle;
    align?: TextAlign;
    lineHeight?: number;
    sizingMode?: TextSizingMode;
    boundTo?: string; // Parent shape ID for bound labels (P1)
}

export type Port = 'top' | 'bottom' | 'left' | 'right';

export type ConnectorType = 'straight' | 'orthogonal' | '45degree' | 'curved' | 'bezier' | 'smart';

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
    nodes: DiagramNode[];
    selectedNodeIds: string[];
    selectedEdgeIds: string[];
    clipboard: DiagramNode[];
    edges: DiagramEdge[];
    addNode: (node: DiagramNode) => void;
    updateNode: (
        id: string,
        updates: Partial<DiagramNode>
    ) => void;
    removeNode: (id: string) => void;
    selectNode: (id: string | null, addToSelection?: boolean) => void;
    selectEdge: (id: string | null, addToSelection?: boolean) => void;
    clearSelection: () => void;
    setClipboard: (nodes: DiagramNode[]) => void;
    addEdge: (edge: DiagramEdge) => void;
    updateEdge: (id: string, updates: Partial<DiagramEdge>) => void;
    removeEdge: (id: string) => void;
    getEdgesForNode: (nodeId: string) => DiagramEdge[];
}

const useCanvasStore = create<CanvasState>((set, get) => ({
    nodes: [],
    selectedNodeIds: [],
    selectedEdgeIds: [],
    clipboard: [],
    edges: [],
    addNode: (node) => set(state => {
        const newNodes = [...state.nodes, node];
        console.log(newNodes);
        return { nodes: newNodes };
    }),
    updateNode: (id, updates) => set(state => {
        const newNodes = state.nodes.map(node => node.id === id ? { ...node, ...updates } : node);
        console.log(newNodes);
        return { nodes: newNodes };
    }),
    removeNode: (id) => set(state => {
        const newNodes = state.nodes.filter(node => node.id !== id);
        const selectedIds = state.selectedNodeIds.filter(sid => sid !== id);
        // Cascade delete: remove all edges connected to this node
        const newEdges = state.edges.filter(edge => edge.sourceNodeId !== id && edge.targetNodeId !== id);
        console.log(newNodes, newEdges);
        return { nodes: newNodes, selectedNodeIds: selectedIds, edges: newEdges };
    }),
    selectNode: (id, addToSelection = false) => set(state => {
        if (id === null) {
            return { selectedNodeIds: [] };
        }
        if (addToSelection) {
            const isSelected = state.selectedNodeIds.includes(id);
            if (isSelected) {
                return { selectedNodeIds: state.selectedNodeIds.filter(sid => sid !== id) };
            } else {
                return { selectedNodeIds: [...state.selectedNodeIds, id] };
            }
        } else {
            return { selectedNodeIds: [id], selectedEdgeIds: [] };
        }
    }),
    selectEdge: (id, addToSelection = false) => set(state => {
        if (id === null) {
            return { selectedEdgeIds: [] };
        }
        if (addToSelection) {
            const isSelected = state.selectedEdgeIds.includes(id);
            if (isSelected) {
                return { selectedEdgeIds: state.selectedEdgeIds.filter(sid => sid !== id) };
            } else {
                return { selectedEdgeIds: [...state.selectedEdgeIds, id] };
            }
        } else {
            return { selectedEdgeIds: [id], selectedNodeIds: [] };
        }
    }),
    clearSelection: () => set({ selectedNodeIds: [], selectedEdgeIds: [] }),
    setClipboard: (nodes) => set({ clipboard: nodes }),
    addEdge: (edge) => set(state => {
        const newEdges = [...state.edges, edge];
        console.log(newEdges);
        return { edges: newEdges };
    }),
    updateEdge: (id, updates) => set(state => {
        const newEdges = state.edges.map(edge => edge.id === id ? { ...edge, ...updates } : edge);
        console.log(newEdges);
        return { edges: newEdges };
    }),
    removeEdge: (id) => set(state => {
        const newEdges = state.edges.filter(edge => edge.id !== id);
        const selectedIds = state.selectedEdgeIds.filter(sid => sid !== id);
        console.log(newEdges);
        return { edges: newEdges, selectedEdgeIds: selectedIds };
    }),
    getEdgesForNode: (nodeId) => {
        return get().edges.filter(
            edge => edge.sourceNodeId === nodeId || edge.targetNodeId === nodeId
        );
    },
}))

// Add isSelected as a separate function to avoid circular reference
export const isSelected = (id: string): boolean => {
    return useCanvasStore.getState().selectedNodeIds.includes(id);
};

export const isEdgeSelected = (id: string): boolean => {
    return useCanvasStore.getState().selectedEdgeIds.includes(id);
};

export default useCanvasStore;
