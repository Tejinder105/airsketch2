import { Shape, Group } from 'react-konva';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { Context } from 'konva/lib/Context';
import { useMemo } from 'react';

interface RoughDocumentProps {
  node: DiagramNode;
}

const generator = rough.generator();

export default function RoughDocument({ node }: RoughDocumentProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const drawable = useMemo(() => {
    const w = node.width;
    const h = node.height;
    const waveH = Math.min(h * 0.1, 20); // wave height
    
    // Document shape: rectangle with wavy bottom
    const path = `M 0,0 L ${w},0 L ${w},${h - waveH} Q ${w*0.75},${h + waveH} ${w*0.5},${h - waveH/2} Q ${w*0.25},${h - waveH*2} 0,${h - waveH} Z`;
    
    return generator.path(path, {
      roughness: 1,
      bowing: 1,
      stroke: node.color || '#3B82F6',
      strokeWidth: 2,
      fill: 'rgba(59, 130, 246, 0.1)',
      fillStyle: 'hachure',
      hachureGap: 3,
      fillWeight: 2,
    });
  }, [node.width, node.height, node.color]);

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
    context.rect(0, 0, node.width, node.height);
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
