import { create } from 'zustand'
import type { DiagramNode } from './canvasStore';

interface ViewportState {
  scale: number;
  offsetX: number;
  offsetY: number;
  setScale: (scale: number) => void;
  setOffset: (offsetX: number, offsetY: number) => void;
  resetViewport: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  centerViewport: (nodes: DiagramNode[]) => void;
}

const useViewportStore = create<ViewportState>((set, get) => ({
  scale: 1,
  offsetX: 0,
  offsetY: 0,

  setScale: (scale) => set({ scale: Math.max(0.05, Math.min(8, scale)) }),

  setOffset: (offsetX, offsetY) => set({ offsetX, offsetY }),

  resetViewport: () => set({ scale: 1, offsetX: 0, offsetY: 0 }),

  zoomIn: () => {
    const { scale } = get();
    set({ scale: Math.min(8, scale * 1.2) });
  },

  zoomOut: () => {
    const { scale } = get();
    set({ scale: Math.max(0.05, scale / 1.2) });
  },

  centerViewport: (nodes) => {
    if (nodes.length === 0) {
      set({ offsetX: 0, offsetY: 0 });
      return;
    }
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
    });

    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    
    const scale = get().scale;
    
    // Center of the content
    const centerX = minX + contentWidth / 2;
    const centerY = minY + contentHeight / 2;
    
    const offsetX = (width / 2) - centerX * scale;
    const offsetY = (height / 2) - centerY * scale;
    
    set({ offsetX, offsetY });
  },
}));

export default useViewportStore;
