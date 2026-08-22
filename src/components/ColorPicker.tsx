import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import useCanvasStore from "../store/canvasStore";
import { RiPaletteLine } from "@remixicon/react";

const COLORS = [
  "#000000", "#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4"
];

export default function ColorPicker() {
  const { selectedNodeIds, updateNode } = useCanvasStore();
  const disabled = selectedNodeIds.length === 0;
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <Button 
        variant="ghost" 
        size="icon" 
        aria-label="Color" 
        disabled={disabled} 
        title="Change Color"
        onClick={() => setIsOpen(!isOpen)}
      >
        <RiPaletteLine className="h-5 w-5" />
      </Button>

      {isOpen && !disabled && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-background border border-border rounded-md shadow-md z-50">
          <div className="grid grid-cols-4 gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                className="w-8 h-8 rounded-md border border-border transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring"
                style={{ backgroundColor: c }}
                onClick={() => {
                  selectedNodeIds.forEach(id => {
                    updateNode(id, { color: c });
                  });
                  setIsOpen(false);
                }}
                title={c}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
