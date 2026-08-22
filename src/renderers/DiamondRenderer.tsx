import { Line, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface DiamondRendererProps {
  node: DiagramNode;
}

export default function DiamondRenderer({ node }: DiamondRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const centerX = node.width / 2;
  const centerY = node.height / 2;

  // Diamond points: top, right, bottom, left
  const points = [
    centerX, 0,           // top
    node.width, centerY,  // right
    centerX, node.height, // bottom
    0, centerY,           // left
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
        fill="#F59E0B"
        id={node.id}
      />
    </Group>
  );
}
