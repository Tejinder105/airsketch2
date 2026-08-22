import { Shape, Group } from 'react-konva';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { Context } from 'konva/lib/Context';
import { useMemo } from 'react';

interface RoughActorProps {
  node: DiagramNode;
}

const generator = rough.generator();

export default function RoughActor({ node }: RoughActorProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const drawable = useMemo(() => {
    const w = node.width;
    const h = node.height;
    const headR = Math.min(w * 0.2, h * 0.15); // Head radius
    
    // Draw an actor (stick figure)
    // Head: circle at top
    // Body: line from head down
    // Arms: horizontal line
    // Legs: two diagonal lines
    const headCx = w / 2;
    const headCy = headR;
    
    const bodyStartY = headCy + headR;
    const bodyEndY = h * 0.6;
    
    const armsY = headCy + headR + (h * 0.15);
    const armStartX = w * 0.1;
    const armEndX = w * 0.9;
    
    const legLeftX = w * 0.2;
    const legRightX = w * 0.8;
    const legsY = h;

    const path = `
      M ${headCx + headR},${headCy} A ${headR},${headR} 0 1,1 ${headCx - headR},${headCy} A ${headR},${headR} 0 1,1 ${headCx + headR},${headCy}
      M ${headCx},${bodyStartY} L ${headCx},${bodyEndY}
      M ${armStartX},${armsY} L ${armEndX},${armsY}
      M ${headCx},${bodyEndY} L ${legLeftX},${legsY}
      M ${headCx},${bodyEndY} L ${legRightX},${legsY}
    `;
    
    return generator.path(path, {
      roughness: 1,
      bowing: 1,
      stroke: node.color || '#3B82F6',
      strokeWidth: 2,
      fill: 'rgba(59, 130, 246, 0.1)', // Optional fill for head
      fillStyle: 'solid',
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
