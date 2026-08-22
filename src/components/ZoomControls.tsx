import { Button } from "./ui/button";
import useViewportStore from "../store/viewportStore";
import useCanvasStore from "../store/canvasStore";
import { RiZoomInLine, RiZoomOutLine, RiFocus3Line } from "@remixicon/react";

export default function ZoomControls() {
    const { scale, zoomIn, zoomOut, resetViewport, centerViewport } = useViewportStore();
    const { nodes } = useCanvasStore();
    
    return (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-1.5 rounded-sketch border-sketch border-border bg-background/80 p-1.5 shadow-lg backdrop-blur font-sketch">
            <Button variant="ghost" size="icon" onClick={zoomOut} aria-label="Zoom Out" title="Zoom Out">
                <RiZoomOutLine className="w-4 h-4" />
            </Button>
            <div 
                className="text-sm font-medium w-12 text-center select-none cursor-pointer hover:text-primary transition-colors" 
                onClick={resetViewport} 
                title="Reset Zoom to 100%"
            >
                {Math.round(scale * 100)}%
            </div>
            <Button variant="ghost" size="icon" onClick={zoomIn} aria-label="Zoom In" title="Zoom In">
                <RiZoomInLine className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => centerViewport(nodes)} aria-label="Center Viewport" title="Center Content">
                <RiFocus3Line className="w-4 h-4" />
            </Button>
        </div>
    );
}
