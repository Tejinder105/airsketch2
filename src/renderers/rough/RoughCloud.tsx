import { Shape, Group } from 'react-konva';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { Context } from 'konva/lib/Context';
import { useMemo } from 'react';

interface RoughCloudProps {
  node: DiagramNode;
}

const generator = rough.generator();

export default function RoughCloud({ node }: RoughCloudProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const drawable = useMemo(() => {
    const w = node.width;
    const h = node.height;
    
    // Cloud approximated with bezier curves or arcs
    const path = `
      M ${w*0.2},${h*0.5} 
      C ${w*0.1},${h*0.5} 0,${h*0.6} 0,${h*0.75} 
      C 0,${h*0.9} ${w*0.1},${h} ${w*0.25},${h}
      C ${w*0.4},${h} ${w*0.45},${h*0.95} ${w*0.5},${h*0.9}
      C ${w*0.55},${h} ${w*0.7},${h} ${w*0.8},${h*0.9}
      C ${w*0.9},${h*0.8} ${w},${h*0.7} ${w},${h*0.5}
      C ${w},${h*0.3} ${w*0.9},${h*0.2} ${w*0.75},${h*0.2}
      C ${w*0.65},0 ${w*0.4},0 ${w*0.3},${h*0.2}
      C ${w*0.2},${h*0.2} ${w*0.1},${h*0.3} ${w*0.2},${h*0.5} Z
    `;
    
    return generator.path(path, {
      roughness: 1.5,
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
