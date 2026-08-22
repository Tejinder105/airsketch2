import { Shape, Group, Text as KonvaText } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Context } from 'konva/lib/Context';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import useCanvasStore from '../../store/canvasStore';
import useInterctionStore from '../../store/interactionStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { useMemo } from 'react';

const DEFAULT_STYLE = {
  fontSize: 16,
  fontFamily: 'Kalam, cursive',
  color: '#1F2937',
  bold: false,
  italic: false,
};

const PADDING = 10;
const generator = rough.generator();

interface RoughTextProps {
  node: DiagramNode;
}

export default function RoughText({ node }: RoughTextProps) {
  const { activeTool } = useTool();
  const { selectedNodeIds } = useCanvasStore();
  const { isEditingText, editingTextNodeId, setIsEditingText, setEditingTextNodeId } = useInterctionStore();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const defaultStyle = node.defaultStyle || DEFAULT_STYLE;
  const align = node.align || 'left';
  const lineHeight = node.lineHeight || 1.2;

  const content =
    node.content && node.content.length > 0
      ? node.content.map(r => r.text).join('')
      : node.text || '';

  const isEditing = isEditingText && editingTextNodeId === node.id;
  const isSelected = selectedNodeIds.includes(node.id);

  // Sketchy border drawn by rough.js (fallback per plan: real text stays crisp via KonvaText)
  const drawable = useMemo(() => {
    return generator.rectangle(0, 0, node.width, node.height, {
      roughness: 1.2,
      bowing: 1.5,
      stroke: isSelected ? '#3B82F6' : '#9CA3AF',
      strokeWidth: isSelected ? 1.5 : 1,
    });
  }, [node.width, node.height, isSelected]);

  const sceneFunc = (context: Context) => {
    drawable.sets.forEach(set => {
      context.beginPath();
      set.ops.forEach(op => {
        if (op.op === 'move') {
          context.moveTo(op.data[0], op.data[1]);
        } else if (op.op === 'bcurveTo') {
          context.bezierCurveTo(op.data[0], op.data[1], op.data[2], op.data[3], op.data[4], op.data[5]);
        } else if (op.op === 'lineTo') {
          context.lineTo(op.data[0], op.data[1]);
        }
      });
      context.strokeStyle = drawable.options.stroke as string;
      context.lineWidth = drawable.options.strokeWidth as number;
      context.stroke();
    });
  };

  // Solid hit region covering the whole node (text/border shapes are listening=false).
  const hitFunc = (context: Context, shape: unknown) => {
    context.beginPath();
    context.rect(0, 0, node.width, node.height);
    context.closePath();
    (context as unknown as { fillStrokeShape: (s: unknown) => void }).fillStrokeShape(shape);
  };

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
      <Shape
        sceneFunc={sceneFunc}
        hitFunc={hitFunc}
        width={node.width}
        height={node.height}
        fill="transparent"
        stroke="transparent"
      />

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
          wrap="word"
          listening={false}
        />
      )}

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
