import { Circle, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface CircleRendererProps {
  node: DiagramNode;
}

export default function CircleRenderer({ node }: CircleRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  // For circle, use the smaller dimension as diameter
  const radiusX = node.width / 2;
  const radiusY = node.height / 2;

  return (
    <Group
      draggable={activeTool === 'select' && !node.isLocked}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      listeningEnabled={true}
      onMouseDown={onMouseDown}
      onClick={onClick}
      id={node.id}
      x={node.x}
      y={node.y}
    >
      <Circle
        x={radiusX}
        y={radiusY}
        radiusX={radiusX}
        radiusY={radiusY}
        fill="#EC4899"
        id={node.id}
      />
    </Group>
  );
}
