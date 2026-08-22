import useTool from '../store/uiStore';
import useCanvasStore from '../store/canvasStore';
import type { ConnectorType } from '../store/canvasStore';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from './ui/tooltip';

const CONNECTOR_STYLES: { type: ConnectorType; label: string; icon: string; description: string }[] = [
  { type: 'orthogonal', label: '90°', icon: '└┐', description: 'Orthogonal (Right Angles)' },
  { type: '45degree', label: '45°', icon: '📐', description: 'Octilinear (45° Diagonals)' },
  { type: 'bezier', label: 'Curved', icon: '〰️', description: 'Smooth Bezier Curve' },
  { type: 'straight', label: 'Straight', icon: '↗', description: 'Direct Straight Line' },
  { type: 'smart', label: 'Smart ⚡', icon: '⚡', description: 'Obstacle Avoidance Routing' },
];

export default function ConnectorStylePicker() {
  const { activeTool, connectorType, setConnectorType } = useTool();
  const { selectedEdgeIds, updateEdge, edges } = useCanvasStore();

  const isEdgeSelected = selectedEdgeIds.length === 1;
  const selectedEdge = isEdgeSelected ? edges.find(e => e.id === selectedEdgeIds[0]) : null;

  // Show if connector tool is active OR if an edge is currently selected on canvas
  if (activeTool !== 'connector' && !isEdgeSelected) {
    return null;
  }

  const currentType = selectedEdge ? selectedEdge.type : connectorType;

  const handleSelect = (type: ConnectorType) => {
    setConnectorType(type);
    if (selectedEdge) {
      updateEdge(selectedEdge.id, { type });
    }
  };

  return (
    <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 font-sketch animate-in fade-in slide-in-from-bottom-2 duration-200">
      <div className="flex items-center gap-1 rounded-sketch border-sketch border-border bg-background/90 px-2 py-1.5 shadow-md backdrop-blur supports-backdrop-filter:bg-background/80">
        <span className="text-xs font-mono text-muted-foreground mr-1.5 px-1 select-none">
          {selectedEdge ? 'Edit Edge:' : 'Routing:'}
        </span>
        {CONNECTOR_STYLES.map(({ type, label, icon, description }) => {
          const isActive = currentType === type;
          return (
            <Tooltip key={type}>
              <TooltipTrigger
                render={
                  <Button
                    size="sm"
                    variant={isActive ? 'default' : 'ghost'}
                    className={`h-7 px-2.5 text-xs font-mono gap-1 transition-all ${
                      isActive ? 'shadow-sm' : 'hover:bg-accent'
                    }`}
                    onClick={() => handleSelect(type)}
                  />
                }
              >
                <span>{icon}</span>
                <span className="font-sketch">{label}</span>
              </TooltipTrigger>
              <TooltipContent side="top" className="font-sketch text-xs">
                {description}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
