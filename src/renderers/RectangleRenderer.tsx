import { Rect, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface RectangleRendererProps {
  node: DiagramNode;
}

export default function RectangleRenderer({ node }: RectangleRendererProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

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
      <Rect
        width={node.width}
        height={node.height}
        fill="#4F46E5"
        id={node.id}
      />
    </Group>
  );
}
