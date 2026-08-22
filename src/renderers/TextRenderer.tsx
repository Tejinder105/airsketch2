import { Rect, Group, Text as KonvaText } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { DiagramNode } from '../store/canvasStore';
import useTool from '../store/uiStore';
import useCanvasStore from '../store/canvasStore';
import useInterctionStore from '../store/interactionStore';
import { useNodeDrag } from '../lib/useNodeDrag';

const DEFAULT_STYLE = {
  fontSize: 16,
  fontFamily: 'Inter, sans-serif',
  color: '#1F2937',
  bold: false,
  italic: false,
};

const PADDING = 10;

interface TextRendererProps {
  node: DiagramNode;
}

export default function TextRenderer({ node }: TextRendererProps) {
  const { activeTool } = useTool();
  const { selectedNodeIds } = useCanvasStore();
  const { isEditingText, editingTextNodeId, setIsEditingText, setEditingTextNodeId } = useInterctionStore();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const defaultStyle = node.defaultStyle || DEFAULT_STYLE;
  const align = node.align || 'left';
  const lineHeight = node.lineHeight || 1.2;

  // Flatten text runs to a single plain-text string (v1: uniform formatting)
  const content =
    node.content && node.content.length > 0
      ? node.content.map(r => r.text).join('')
      : node.text || '';

  const isEditing = isEditingText && editingTextNodeId === node.id;
  const isSelected = selectedNodeIds.includes(node.id);

  const enterEdit = (e: KonvaEventObject<MouseEvent>) => {
    if (activeTool !== 'select') return;
    e.cancelBubble = true;
    setEditingTextNodeId(node.id);
    setIsEditingText(true);
  };

  const getTextX = () => {
    switch (align) {
      case 'center':
        return node.width / 2;
      case 'right':
        return node.width - PADDING;
      default:
        return PADDING;
    }
  };

  return (
    <Group
      x={node.x}
      y={node.y}
      rotation={node.rotation || 0}
      draggable={activeTool === 'select' && !node.isLocked && !isEditing}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onMouseDown={onMouseDown}
      onClick={onClick}
      onDblClick={enterEdit}
      id={node.id}
      name="shape"
    >
      {/* Transparent hit area covering full bounds */}
      <Rect width={node.width} height={node.height} fill="transparent" />

      {/* Selection outline (hidden while editing — the overlay owns the view) */}
      {isSelected && !isEditing && (
        <Rect
          width={node.width}
          height={node.height}
          stroke="#3B82F6"
          strokeWidth={1}
          dash={[4, 4]}
          listening={false}
        />
      )}

      {!isEditing && (
        <KonvaText
          x={getTextX()}
          y={PADDING}
          width={node.width - PADDING * 2}
          height={node.height - PADDING * 2}
          text={content}
          fontSize={defaultStyle.fontSize}
          fontFamily={defaultStyle.fontFamily}
          fontStyle={defaultStyle.italic ? 'italic' : 'normal'}
          fontWeight={defaultStyle.bold ? 'bold' : 'normal'}
          fill={defaultStyle.color}
          align={align}
          verticalAlign="top"
          lineHeight={lineHeight}
          ellipsis={false}
          wrap="word"
          listening={false}
        />
      )}

      {/* Placeholder for empty nodes */}
      {!content && !isEditing && (
        <KonvaText
          x={getTextX()}
          y={PADDING}
          width={node.width - PADDING * 2}
          text="Type..."
          fontSize={defaultStyle.fontSize}
          fontFamily={defaultStyle.fontFamily}
          fill="#9CA3AF"
          align={align}
          verticalAlign="top"
          listening={false}
        />
      )}
    </Group>
  );
}
