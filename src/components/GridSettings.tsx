import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "./ui/dropdown-menu";
import { RiGridLine, RiCheckLine } from "@remixicon/react";
import useTool from "../store/uiStore";

export default function GridSettings() {
  const { gridType, setGridType, gridSpacing, setGridSpacing, snapToGrid, setSnapToGrid } = useTool();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-dropdown-trigger="true"
        className="h-9 w-9 rounded-md flex items-center justify-center hover:bg-accent transition-colors"
        aria-label="Grid settings"
      >
        <RiGridLine className="h-5 w-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <div className="px-2 py-1.5 text-sm font-medium">Grid Type</div>
        <DropdownMenuItem onClick={() => setGridType("none")}>
          <span className="flex-1">None</span>
          {gridType === "none" && <RiCheckLine className="h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setGridType("dot")}>
          <span className="flex-1">Dot Grid</span>
          {gridType === "dot" && <RiCheckLine className="h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setGridType("line")}>
          <span className="flex-1">Line Grid</span>
          {gridType === "line" && <RiCheckLine className="h-4 w-4" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem
          checked={snapToGrid}
          onClick={() => setSnapToGrid(!snapToGrid)}
        >
          Snap to Grid
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />

        <div className="px-2 py-1.5 text-sm font-medium">Spacing</div>
        <div className="flex items-center gap-2 px-2 py-1">
          <button
            className="h-7 w-7 rounded flex items-center justify-center hover:bg-accent text-sm disabled:opacity-50"
            onClick={() => setGridSpacing(gridSpacing - 10)}
            disabled={gridSpacing <= 10}
          >
            -
          </button>
          <span className="flex-1 text-center text-sm">{gridSpacing}px</span>
          <button
            className="h-7 w-7 rounded flex items-center justify-center hover:bg-accent text-sm disabled:opacity-50"
            onClick={() => setGridSpacing(gridSpacing + 10)}
            disabled={gridSpacing >= 100}
          >
            +
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
