import React from 'react';
import { Line, Group } from 'react-konva';
import type { DiagramEdge, DiagramNode } from '../store/canvasStore';
import useCanvasStore, { isEdgeSelected } from '../store/canvasStore';
import { getPortPosition } from '../lib/ports';
import { calculateConnectorPath } from '../lib/connector-routes';
import type { KonvaEventObject } from 'konva/lib/Node';

interface EdgeRendererProps {
  edge: DiagramEdge;
  sourceNode: DiagramNode;
  targetNode: DiagramNode;
  obstacles?: DiagramNode[];
}

export default React.memo(function EdgeRenderer({ edge, sourceNode, targetNode, obstacles = [] }: EdgeRendererProps) {
  const { selectEdge } = useCanvasStore();
  const selected = isEdgeSelected(edge.id);

  const sourcePos = getPortPosition(sourceNode, edge.sourcePort);
  const targetPos = getPortPosition(targetNode, edge.targetPort);

  // Calculate path based on connector type and port tangents
  const points = calculateConnectorPath(
    edge.type || 'orthogonal',
    sourcePos,
    targetPos,
    obstacles,
    edge.sourcePort,
    edge.targetPort,
    sourceNode.rotation || 0,
    targetNode.rotation || 0
  );

  const handleClick = (e: KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    selectEdge(edge.id, e.evt.shiftKey);
  };

  return (
    <Group onClick={handleClick} onTap={handleClick as any}>
      {/* Invisible wider hit area for easy selection */}
      <Line
        points={points}
        stroke="transparent"
        strokeWidth={16}
        hitStrokeWidth={20}
        listening={true}
      />
      {/* Selection highlight glow/outline */}
      {selected && (
        <Line
          points={points}
          stroke="#2563EB"
          strokeWidth={6}
          opacity={0.3}
          lineCap="round"
          lineJoin="round"
          listening={false}
        />
      )}
      {/* Main connector line */}
      <Line
        points={points}
        stroke={selected ? "#2563EB" : (edge.color || "#6B7280")}
        strokeWidth={selected ? 2.5 : 2}
        dash={selected ? [6, 4] : undefined}
        lineCap="round"
        lineJoin="round"
        hitStrokeWidth={16}
        listening={true}
      />
    </Group>
  );
});

