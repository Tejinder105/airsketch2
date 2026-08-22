import { Rect, Group } from 'react-konva';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import { useNodeDrag } from '../lib/useNodeDrag';

interface StickyRendererProps {
  node: DiagramNode;
}

export default function StickyRenderer({ node }: StickyRendererProps) {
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
      {/* Main sticky note rectangle with folded corner effect */}
      <Rect
        width={node.width}
        height={node.height}
        fill="#FEF08A"
        stroke="#EAB308"
        strokeWidth={0.5}
        cornerRadius={2}
        shadowColor="rgba(0,0,0,0.2)"
        shadowBlur={4}
        shadowOffsetX={2}
        shadowOffsetY={2}
        id={node.id}
      />
      {/* Folded corner effect */}
      <Rect
        x={node.width - 20}
        y={node.height - 20}
        width={20}
        height={20}
        fill="#D9F99D"
        stroke={node.color || "#EAB308"}
        strokeWidth={0.5}
      />
    </Group>
  );
}
