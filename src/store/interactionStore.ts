import { create } from 'zustand'
import type { Port } from './canvasStore';

interface Point { x: number; y: number }

interface ConnectorStartState {
    nodeId: string | null;
    port: Port | null;
}

interface interactionState{
    isDrawing:boolean;
    drawingStart: Point;
    drawingCurrent: Point;
    isResizing: boolean;
    resizeHandle: 'top' | 'right' | 'bottom' | 'left' | null;
    resizeNodeId: string | null;
    startMouse: Point;
    startBounds: { x: number; y: number; width: number; height: number };
    dustbinRect: DOMRect | null;
    isHoveringDustbin: boolean;
    connectorStart: ConnectorStartState;
    isEditingText: boolean;
    editingTextNodeId: string | null;


    setIsDrawing:(isDrawing:boolean)=>void;
    setDrawingStart:(drawingStart:Point)=>void;
    setDrawingCurrent:(drawingCurrent:Point)=>void;
    setIsResizing:(isResizing:boolean)=>void;
    setResizeHandle:(resizeHandle: 'top' | 'right' | 'bottom' | 'left' | null)=>void;
    setResizeNodeId:(resizeNodeId:string | null)=>void;
    setStartMouse:(startMouse:Point)=>void;
    setStartBounds:(startBounds:{ x: number; y: number; width: number; height: number })=>void;
    setDustbinRect:(dustbinRect: DOMRect | null)=>void;
    setHoveringDustbin:(isHoveringDustbin: boolean)=>void;
    setConnectorStart:(nodeId: string | null, port: Port | null) => void;
    clearConnectorStart:() => void;
    setIsEditingText:(isEditingText: boolean) => void;
    setEditingTextNodeId:(editingTextNodeId: string | null) => void;
}

const  useInterctionStore = create<interactionState>(set => ({
    isDrawing: false,
    drawingStart: { x: 0, y: 0 },
    drawingCurrent: { x: 0, y: 0 },
    isResizing: false,
    resizeHandle: null,
    resizeNodeId: null,
    startMouse: { x: 0, y: 0 },
    startBounds: { x: 0, y: 0, width: 0, height: 0 },
    dustbinRect: null,
    isHoveringDustbin: false,
    connectorStart: { nodeId: null, port: null },
    isEditingText: false,
    editingTextNodeId: null,

    setIsDrawing: (isDrawing: boolean) => set({ isDrawing }),
    setDrawingStart: (drawingStart: Point) => set({ drawingStart }),
    setDrawingCurrent: (drawingCurrent: Point) => set({ drawingCurrent }),
    setIsResizing: (isResizing: boolean) => set({ isResizing }),
    setResizeHandle: (resizeHandle: 'top' | 'right' | 'bottom' | 'left' | null) => set({ resizeHandle }),
    setResizeNodeId: (resizeNodeId: string | null) => set({ resizeNodeId }),
    setStartMouse: (startMouse: Point) => set({ startMouse }),
    setStartBounds: (startBounds: { x: number; y: number; width: number; height: number }) => set({ startBounds }),
    setDustbinRect: (dustbinRect: DOMRect | null) => set({ dustbinRect }),
    setHoveringDustbin: (isHoveringDustbin: boolean) => set({ isHoveringDustbin }),
    setConnectorStart: (nodeId, port) => set({ connectorStart: { nodeId, port } }),
    clearConnectorStart: () => set({ connectorStart: { nodeId: null, port: null } }),
    setIsEditingText: (isEditingText: boolean) => set({ isEditingText }),
    setEditingTextNodeId: (editingTextNodeId: string | null) => set({ editingTextNodeId }),
}))

export default useInterctionStore