import Toolbar from "#components/Toolbar";
import ConnectorStylePicker from "../ConnectorStylePicker";
import CanvasStage from "./CanvasStage";
import GridSettings from "#components/GridSettings";
import ZoomControls from "#components/ZoomControls";
import AutoLayoutMenu from "#components/AutoLayoutMenu";
import TextEditorOverlay from "../TextEditorOverlay";
import TextFormattingToolbar from "../TextFormattingToolbar";
import { Toggle } from "../ui/toggle";
import useTool from "../../store/uiStore";
import { RiMoonLine, RiSunLine } from "@remixicon/react";

export default function Canvas() {
    const { theme, setTheme } = useTool();

    return (
        <div className="relative w-full h-screen overflow-hidden bg-background text-foreground transition-colors">
            <CanvasStage />
            <TextEditorOverlay />
            <TextFormattingToolbar />
            <ConnectorStylePicker />
            <Toolbar/>
            <AutoLayoutMenu />
            <ZoomControls />

            <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                <GridSettings />

                <Toggle
                    variant="outline"
                    className="bg-background/80 backdrop-blur"
                    pressed={theme === 'dark'}
                    onPressedChange={(pressed) => setTheme(pressed ? 'dark' : 'light')}
                    aria-label="Toggle dark mode"
                >
                    {theme === 'dark' ? <RiMoonLine className="h-4 w-4" /> : <RiSunLine className="h-4 w-4" />}
                </Toggle>
            </div>
        </div>
    )
}
