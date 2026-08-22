import { Line, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface HexagonRendererProps {
  node: DiagramNode;
}

export default function HexagonRenderer({ node }: HexagonRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const centerX = node.width / 2;
  const centerY = node.height / 2;
  const radiusX = node.width / 2;
  const radiusY = node.height / 2;

  // Hexagon points (6 vertices)
  const points: number[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6; // Start from top-right
    points.push(centerX + radiusX * Math.cos(angle));
    points.push(centerY + radiusY * Math.sin(angle));
  }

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
      <Line
        points={points}
        closed
        fill="#EF4444"
        id={node.id}
      />
    </Group>
  );
}
