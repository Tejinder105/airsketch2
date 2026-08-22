import React from 'react';
import { Circle, Group } from 'react-konva';
import type { DiagramNode, Port } from '../store/canvasStore';
import useTool from '../store/uiStore';
import useInteractionStore from '../store/interactionStore';
import useCanvasStore from '../store/canvasStore';

interface NodePortsProps {
  node: DiagramNode;
}

export default React.memo(function NodePorts({ node }: NodePortsProps) {
  const { activeTool, connectorType } = useTool();
  const { connectorStart, setConnectorStart, clearConnectorStart, setIsDrawing } = useInteractionStore();
  const { addEdge } = useCanvasStore();

  if (activeTool !== 'connector') return null;

  const handlePortClick = (port: Port) => {
    if (!connectorStart.nodeId) {
      // First click/drag - set the start of connector
      setConnectorStart(node.id, port);
      setIsDrawing(true);
    } else {
      // Second click/drag - complete the connector
      // Prevent self-connection
      if (connectorStart.nodeId !== node.id) {
        const newEdge = {
          id: crypto.randomUUID(),
          sourceNodeId: connectorStart.nodeId,
          targetNodeId: node.id,
          sourcePort: connectorStart.port!,
          targetPort: port,
          type: connectorType,
        };
        addEdge(newEdge);
      }
      // Reset connector start state
      clearConnectorStart();
      setIsDrawing(false);
    }
  };

  const ports: { port: Port; x: number; y: number }[] = [
    { port: 'top', x: node.width / 2, y: 0 },
    { port: 'bottom', x: node.width / 2, y: node.height },
    { port: 'left', x: 0, y: node.height / 2 },
    { port: 'right', x: node.width, y: node.height / 2 },
  ];

  return (
    <Group x={node.x} y={node.y} rotation={node.rotation || 0}>
      {ports.map(({ port, x, y }) => (
        <Circle
          key={port}
          x={x}
          y={y}
          radius={6}
          fill="white"
          stroke={connectorStart.nodeId === node.id && connectorStart.port === port ? "#22C55E" : (node.color || "#2563EB")}
          strokeWidth={2}
          onMouseDown={(e) => {
            e.cancelBubble = true;
            if (!connectorStart.nodeId) {
              handlePortClick(port);
            }
          }}
          onMouseUp={(e) => {
            e.cancelBubble = true;
            if (connectorStart.nodeId && connectorStart.nodeId !== node.id) {
              handlePortClick(port);
            }
          }}
          hitStrokeWidth={10}
        />
      ))}
    </Group>
  );
});
