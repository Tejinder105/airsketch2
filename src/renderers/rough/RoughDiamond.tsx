import { Shape, Group } from 'react-konva';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { Context } from 'konva/lib/Context';
import { useMemo } from 'react';

interface RoughDiamondProps {
  node: DiagramNode;
}

const generator = rough.generator();

export default function RoughDiamond({ node }: RoughDiamondProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const centerX = node.width / 2;
  const centerY = node.height / 2;

  const drawable = useMemo(() => {
    const points: [number, number][] = [
      [centerX, 0],
      [node.width, centerY],
      [centerX, node.height],
      [0, centerY],
    ];
    return generator.polygon(points, {
      roughness: 1,
      bowing: 1,
      stroke: node.color || '#F59E0B',
      strokeWidth: 2,
      fill: 'rgba(245, 158, 11, 0.1)',
      fillStyle: 'hachure',
      hachureGap: 3,
      fillWeight: 2,
    });
  }, [node.width, node.height, centerX, centerY, node.color]);

  const sceneFunc = (context: Context) => {
    drawable.sets.forEach((set) => {
      context.beginPath();
      set.ops.forEach((op) => {
        if (op.op === 'move') {
          context.moveTo(op.data[0], op.data[1]);
        } else if (op.op === 'bcurveTo') {
          context.bezierCurveTo(op.data[0], op.data[1], op.data[2], op.data[3], op.data[4], op.data[5]);
        } else if (op.op === 'lineTo') {
          context.lineTo(op.data[0], op.data[1]);
        }
      });

      if (set.type === 'fillPath' || set.type === 'fillSketch') {
        context.fillStyle = drawable.options.fill || 'transparent';
        context.fill();
      } else {
        context.strokeStyle = drawable.options.stroke || '#000';
        context.lineWidth = drawable.options.strokeWidth || 1;
        context.stroke();
      }
    });
  };

  const hitFunc = (context: Context, shape: any) => {
    context.beginPath();
    context.moveTo(centerX, 0);
    context.lineTo(node.width, centerY);
    context.lineTo(centerX, node.height);
    context.lineTo(0, centerY);
    context.closePath();
    context.fillStrokeShape(shape);
  };

  return (
    <Group
      x={node.x}
      y={node.y}
      rotation={node.rotation || 0}
      draggable={activeTool === 'select' && !node.isLocked}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      listeningEnabled={true}
      onMouseDown={onMouseDown}
      onClick={onClick}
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
        id={node.id}
      />
    </Group>
  );
}
