import { Button } from "./ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "./ui/tooltip";
import {
    RiCursorLine,
    RiHand,
    RiSquareLine,
    RiPokerDiamondsLine,
    RiCheckboxBlankCircleLine,
    RiArrowRightUpLine,
    RiSubtractLine,
    RiPencilLine,
    RiText,
    RiLinksFill
} from "@remixicon/react";

import useTool from "../store/uiStore";
import type { Tool } from "../store/uiStore"
import MoreToolsDropdown from "./MoreToolsDropdown";
import ColorPicker from "./ColorPicker";

const COMMON_TOOLS = [
    { tool: "pan" as Tool, label: "Pan", Icon: RiHand },
    { tool: "select" as Tool, label: "Select", Icon: RiCursorLine },
    { tool: "rectangle" as Tool, label: "Rectangle", Icon: RiSquareLine },
    { tool: "diamond" as Tool, label: "Diamond", Icon: RiPokerDiamondsLine },
    { tool: "ellipse" as Tool, label: "Ellipse", Icon: RiCheckboxBlankCircleLine },
    { tool: "arrow" as Tool, label: "Arrow", Icon: RiArrowRightUpLine },
    { tool: "line" as Tool, label: "Line", Icon: RiSubtractLine },
    { tool: "connector" as Tool, label: "Connector", Icon: RiLinksFill },
    { tool: "pencil" as Tool, label: "Draw", Icon: RiPencilLine },
    { tool: "text" as Tool, label: "Text", Icon: RiText },
]

export default function Toolbar() {
    const { activeTool, setActiveTool } = useTool();

    return (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 font-sketch">
            <div className="flex items-center gap-1.5 rounded-sketch border-sketch border-border bg-background/80 p-1.5 shadow-lg backdrop-blur supports-backdrop-filter:bg-background/70">
                {COMMON_TOOLS.map(({ tool: t, label, Icon }) => {
                    const isActive = activeTool === t;
                    return (
                        <Tooltip key={t}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        size="icon"
                                        aria-label={label}
                                        variant={isActive ? "default" : "ghost"}
                                        onClick={() => {
                                            setActiveTool(t)
                                        }} />
                                }
                            >
                                <Icon />
                            </TooltipTrigger>
                            <TooltipContent side="top" className="font-sketch">{label}</TooltipContent>
                        </Tooltip>
                    )
                })}
                {/* More tools selector dropdown */}
                <MoreToolsDropdown />
                
                <div className="w-px h-6 bg-border mx-1" />
                
                {/* Color picker */}
                <ColorPicker />
            </div>
        </div>
    )
}
