import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  RiTriangleLine,
  RiHexagonLine,
  RiDatabase2Line,
  RiFileTextLine,
  RiCloudLine,
  RiUserLine,
  RiStickyNoteLine,
  RiLinkM,
  RiShapeLine,
  RiMore2Line,
} from "@remixicon/react";
import useTool from "../store/uiStore";

const OTHER_TOOLS = [
  { type: "triangle", label: "Triangle", Icon: RiTriangleLine },
  { type: "hexagon", label: "Hexagon", Icon: RiHexagonLine },
  { type: "parallelogram", label: "Parallelogram", Icon: RiShapeLine },
  { type: "cylinder", label: "Database", Icon: RiDatabase2Line },
  { type: "document", label: "Document", Icon: RiFileTextLine },
  { type: "cloud", label: "Cloud", Icon: RiCloudLine },
  { type: "actor", label: "Actor", Icon: RiUserLine },
  { type: "sticky", label: "Sticky Note", Icon: RiStickyNoteLine },
  { type: "connector", label: "Connector", Icon: RiLinkM },
] as const;

export default function MoreToolsDropdown() {
  const { activeTool, setActiveTool } = useTool();

  // Find current shape icon if it's one of the "other" tools
  const currentShape = OTHER_TOOLS.find(s => s.type === activeTool);
  const CurrentIcon = currentShape?.Icon || RiMore2Line;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-dropdown-trigger="true"
        className={`h-9 w-9 rounded-md flex items-center justify-center transition-colors ${currentShape ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'hover:bg-accent hover:text-accent-foreground'}`}
        aria-label="More tools selector"
      >
        <CurrentIcon className="h-5 w-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 font-sketch">
        <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground">More Tools</div>
        {OTHER_TOOLS.map(({ type, label, Icon }) => (
          <DropdownMenuItem
            key={type}
            onClick={() => setActiveTool(type as any)}
          >
            <Icon className="h-4 w-4" />
            <span className="ml-2">{label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
