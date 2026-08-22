import { create } from 'zustand'
import type { ConnectorType } from './canvasStore'

export type Tool = "select" | "rectangle" | "ellipse" | "diamond" | "triangle" | "hexagon" | "parallelogram" | "cylinder" | "document" | "cloud" | "actor" | "sticky" | "text" | "pencil" | "pan" | "arrow" | "line" | "connector"
export type RenderingStyle = "rough" | "clean"
export type Theme = "light" | "dark"
export type GridType = "none" | "dot" | "line"

interface ToolState {
  activeTool: Tool;
  renderingStyle: RenderingStyle;
  theme: Theme;
  gridType: GridType;
  gridSpacing: number;
  snapToGrid: boolean;
  connectorType: ConnectorType;
  setActiveTool: (tool: Tool) => void;
  setRenderingStyle: (style: RenderingStyle) => void;
  setTheme: (theme: Theme) => void;
  setGridType: (gridType: GridType) => void;
  setGridSpacing: (spacing: number) => void;
  setSnapToGrid: (snap: boolean) => void;
  setConnectorType: (type: ConnectorType) => void;
}

const useTool = create<ToolState>(set => ({
    activeTool: "select",
    renderingStyle: "rough",
    theme: "light",
    gridType: "dot",
    gridSpacing: 20,
    snapToGrid: false,
    connectorType: "orthogonal",
    setActiveTool: (tool: Tool) => set({ activeTool: tool }),
    setRenderingStyle: (style: RenderingStyle) => set({ renderingStyle: style }),
    setTheme: (theme: Theme) => set({ theme }),
    setGridType: (gridType: GridType) => set({ gridType }),
    setGridSpacing: (spacing: number) => set({ gridSpacing: Math.max(10, Math.min(100, spacing)) }),
    setSnapToGrid: (snap: boolean) => set({ snapToGrid: snap }),
    setConnectorType: (type: ConnectorType) => set({ connectorType: type }),
}))

export default useTool;
