import { Line, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface TriangleRendererProps {
  node: DiagramNode;
}

export default function TriangleRenderer({ node }: TriangleRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const centerX = node.width / 2;

  // Triangle points: top-center, bottom-right, bottom-left
  const points = [
    centerX, 0,               // top
    node.width, node.height,  // bottom-right
    0, node.height,           // bottom-left
  ];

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
        fill="#8B5CF6"
        id={node.id}
      />
    </Group>
  );
}
