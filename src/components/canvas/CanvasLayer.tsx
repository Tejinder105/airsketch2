import { Layer, Rect, Transformer, Line } from 'react-konva';
import useCanvasStore from '../../store/canvasStore';
import useInterctionStore from '../../store/interactionStore';
import useViewportStore from '../../store/viewportStore';
import useTool from '../../store/uiStore';
import { useEffect, useRef } from 'react';
import NodeRenderer from '../../renderers/NodeRenderer';
import NodePorts from '../../renderers/NodePorts';
import GridLayer, { snapPointToGrid } from './GridLayer';
import EdgeRenderer from '../../renderers/EdgeRenderer';
import { calculateConnectorPath } from '../../lib/connector-routes';
import { getPortPosition } from '../../lib/ports';




export default function CanvasLayer() {
      const { nodes, addNode, selectedNodeIds, updateNode, edges } = useCanvasStore();
      const { isDrawing, drawingStart, drawingCurrent, connectorStart } = useInterctionStore();
      const { scale, offsetX, offsetY } = useViewportStore();
      const { gridSpacing, snapToGrid, activeTool, connectorType, theme } = useTool();
      const transformerRef = useRef<any>(null);

      // Apply snap to grid for drawing preview
      const snappedDrawingStart = snapToGrid && (activeTool === "rectangle" || activeTool === "ellipse")
        ? snapPointToGrid(drawingStart, gridSpacing)
        : drawingStart;
      const snappedDrawingCurrent = snapToGrid && isDrawing
        ? snapPointToGrid(drawingCurrent, gridSpacing)
        : drawingCurrent;

    useEffect(()=>{
        if(nodes.length===0){
            addNode({
                id: crypto.randomUUID(),
                x:100,
                y:100,
                width:100,
                height:100,
                type: "rectangle",
            })
        }
    }, [])

    // Attach Transformer to selected nodes
    useEffect(() => {
        if (transformerRef.current && selectedNodeIds.length > 0) {
            const stage = transformerRef.current.getStage();
            if (stage) {
                const shapes = selectedNodeIds.map(id => {
                    const node = stage.findOne(`#${id}`);
                    return node ? (node.findAncestor('Group', true) || node) : null;
                }).filter(Boolean);
                transformerRef.current.nodes(shapes);
            }
        } else if (transformerRef.current) {
            transformerRef.current.nodes([]);
        }
    }, [selectedNodeIds, nodes]);

    const previewX = Math.min(snappedDrawingStart.x, snappedDrawingCurrent.x);
    const previewY = Math.min(snappedDrawingStart.y, snappedDrawingCurrent.y);
    const previewWidth = Math.abs(snappedDrawingCurrent.x - snappedDrawingStart.x);
    const previewHeight = Math.abs(snappedDrawingCurrent.y - snappedDrawingStart.y);

    const handleTransformStart = () => {
        // Store original sizes for all selected nodes if needed for commands
    };

    const handleTransformEnd = () => {
        if (transformerRef.current && selectedNodeIds.length > 0) {
            const shapes = transformerRef.current.nodes();
            
            shapes.forEach((shape: any) => {
                const id = shape.id();
                const selectedNode = nodes.find(n => n.id === id);
                if (selectedNode) {
                    const scaleX = shape.scaleX();
                    const scaleY = shape.scaleY();
                    const newWidth = Math.max(5, selectedNode.width * scaleX);
                    const newHeight = Math.max(5, selectedNode.height * scaleY);
                    const newRotation = shape.rotation();
                    const newX = shape.x();
                    const newY = shape.y();

                    updateNode(id, {
                        x: newX,
                        y: newY,
                        width: newWidth,
                        height: newHeight,
                        rotation: newRotation,
                    });

                    // Reset scale to 1 since we've updated width/height
                    shape.scaleX(1);
                    shape.scaleY(1);
                }
            });
        }
    };

    return (
        <Layer
            x={offsetX}
            y={offsetY}
            scale={{ x: scale, y: scale }}
        >
            {/* Grid at the bottom */}
            <GridLayer />
            {/* Render edges */}
            {edges.map((edge) => {
                const sourceNode = nodes.find(n => n.id === edge.sourceNodeId);
                const targetNode = nodes.find(n => n.id === edge.targetNodeId);
                if (!sourceNode || !targetNode) return null;
                return (
                    <EdgeRenderer
                        key={edge.id}
                        edge={edge}
                        sourceNode={sourceNode}
                        targetNode={targetNode}
                        obstacles={nodes}
                    />
                );
            })}
            {/* Connector preview line */}
            {connectorStart.nodeId && connectorStart.port && (() => {
                const startNode = nodes.find(n => n.id === connectorStart.nodeId);
                if (!startNode || !connectorStart.port) return null;
                const startPos = getPortPosition(startNode, connectorStart.port);
                if (!startPos) return null;
                const previewPoints = calculateConnectorPath(
                    connectorType,
                    startPos,
                    drawingCurrent,
                    nodes,
                    connectorStart.port,
                    'left', // Default target port tangent for cursor preview
                    startNode.rotation || 0,
                    0
                );
                return (
                    <Line
                        points={previewPoints}
                        stroke="#6B7280"
                        strokeWidth={2}
                        dash={[4, 4]}
                        listening={false}
                    />
                );
            })()}
            {/* Render nodes */}
            {nodes.map((node) => {
                return (
                    <NodeRenderer
                        key={node.id}
                        node={node}
                    />
                )
            }
            )}
            {activeTool === 'connector' && nodes.map((node) => (
                <NodePorts key={`ports-${node.id}`} node={node} />
            ))}
            {isDrawing && activeTool === "select" && (
                <Rect
                    x={previewX}
                    y={previewY}
                    width={previewWidth}
                    height={previewHeight}
                    fill={theme === 'dark' ? "rgba(255, 255, 255, 0.1)" : "rgba(30, 41, 59, 0.08)"}
                    stroke={theme === 'dark' ? "#FFFFFF" : "#1E293B"}
                    strokeWidth={1 / scale}
                    dash={[4 / scale, 4 / scale]}
                    listening={false}
                />
            )}
            {isDrawing && activeTool !== "select" && activeTool !== "connector" && activeTool !== "pan" && (
                <NodeRenderer
                    node={{
                        id: 'preview',
                        type: activeTool as any,
                        x: previewX,
                        y: previewY,
                        width: Math.max(1, previewWidth),
                        height: Math.max(1, previewHeight),
                    }}
                />
            )}
            <Transformer
                ref={transformerRef}
                onTransformStart={handleTransformStart}
                onTransformEnd={handleTransformEnd}
                padding={4 / scale}
                borderStroke={theme === 'dark' ? '#FFFFFF' : '#1E293B'}
                borderStrokeWidth={1.5 / scale}
                borderDash={[4 / scale, 4 / scale]}
                anchorFill={theme === 'dark' ? '#FFFFFF' : '#1E293B'}
                anchorStroke={theme === 'dark' ? '#1E293B' : '#FFFFFF'}
                anchorStrokeWidth={1 / scale}
                anchorSize={8 / scale}
                anchorCornerRadius={0}
            />
        </Layer>
    );
}
