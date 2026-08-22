import { Line, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface ParallelogramRendererProps {
  node: DiagramNode;
}

export default function ParallelogramRenderer({ node }: ParallelogramRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  // Slant amount (20% of width)
  const slant = node.width * 0.2;

  // Parallelogram points: top-left, top-right, bottom-right, bottom-left
  const points = [
    slant, 0,                   // top-left (slanted right)
    node.width, 0,              // top-right
    node.width - slant, node.height, // bottom-right (slanted left)
    0, node.height,              // bottom-left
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
        fill="#06B6D4"
        id={node.id}
      />
    </Group>
  );
}
