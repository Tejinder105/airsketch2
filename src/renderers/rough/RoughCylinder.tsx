import { Shape, Group } from 'react-konva';
import type { DiagramNode } from '../../store/canvasStore';
import useTool from '../../store/uiStore';
import { useNodeDrag } from '../../lib/useNodeDrag';
import rough from 'roughjs';
import { Context } from 'konva/lib/Context';
import { useMemo } from 'react';

interface RoughCylinderProps {
  node: DiagramNode;
}

const generator = rough.generator();

export default function RoughCylinder({ node }: RoughCylinderProps) {
  const { activeTool } = useTool();
  const { onDragStart, onDragMove, onDragEnd, onMouseDown, onClick } = useNodeDrag(node.id, node.x, node.y);

  const drawable = useMemo(() => {
    // A cylinder can be drawn as an ellipse on top, two vertical lines, and a bottom arc
    // Roughjs doesn't have a native cylinder, so we use a path
    const w = node.width;
    const h = node.height;
    const ellipseH = Math.min(h * 0.2, 40); // 20% of height, max 40px
    
    // Top ellipse
    const path = `M 0,${ellipseH/2} A ${w/2},${ellipseH/2} 0 1,1 ${w},${ellipseH/2} A ${w/2},${ellipseH/2} 0 1,1 0,${ellipseH/2} L 0,${h - ellipseH/2} A ${w/2},${ellipseH/2} 0 0,0 ${w},${h - ellipseH/2} L ${w},${ellipseH/2}`;
    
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
