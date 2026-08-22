import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { RiOrganizationChart, RiFlowChart } from "@remixicon/react";
import { layoutDiagram } from "../lib/auto-layout";
import useCanvasStore from "../store/canvasStore";

export default function AutoLayoutMenu() {
  const { nodes } = useCanvasStore();
  const unlockedCount = nodes.filter(n => !n.isLocked).length;

  return (
    <div className="absolute top-4 left-4 z-50 font-sketch">
      <DropdownMenu>
        <DropdownMenuTrigger
          data-dropdown-trigger="true"
          disabled={unlockedCount <= 1}
          className="h-9 px-3 gap-1.5 inline-flex items-center justify-center rounded-sketch border border-border bg-background/80 backdrop-blur font-sketch text-sm shadow-md transition-all hover:bg-accent disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          <span className="text-base">⚡</span>
          <span className="font-sketch text-sm">Tidy Up</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56 font-sketch">
          <div className="px-2 py-1.5 text-xs font-mono text-muted-foreground select-none">
            Auto-Arrange ({unlockedCount} shapes)
          </div>
          <DropdownMenuItem
            onClick={() => layoutDiagram('TB')}
            className="flex items-center gap-2.5 py-2 cursor-pointer font-sketch text-sm"
          >
            <RiOrganizationChart className="h-4 w-4 text-primary" />
            <div className="flex flex-col">
              <span>Top to Bottom 🌳</span>
              <span className="text-[10px] text-muted-foreground font-sans">Tree / Hierarchy</span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => layoutDiagram('LR')}
            className="flex items-center gap-2.5 py-2 cursor-pointer font-sketch text-sm"
          >
            <RiFlowChart className="h-4 w-4 text-primary" />
            <div className="flex flex-col">
              <span>Left to Right ➡️</span>
              <span className="text-[10px] text-muted-foreground font-sans">Pipeline / Workflow</span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
