import React, { useMemo } from 'react';
import { Shape } from 'react-konva';
import useTool from '../../store/uiStore';
import useViewportStore from '../../store/viewportStore';

/**
 * Snap a coordinate to the grid
 */
export function snapToGrid(value: number, spacing: number): number {
  return Math.round(value / spacing) * spacing;
}

/**
 * Snap point to grid
 */
export function snapPointToGrid(point: { x: number; y: number }, spacing: number) {
  return {
    x: snapToGrid(point.x, spacing),
    y: snapToGrid(point.y, spacing),
  };
}

export default React.memo(function GridLayer() {
  const { gridType, gridSpacing } = useTool();
  const { scale, offsetX, offsetY } = useViewportStore();

  // Calculate grid bounds based on viewport
  const { gridBounds, dotCount } = useMemo(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Calculate visible world bounds
    const startX = Math.floor((-offsetX / scale) / gridSpacing) * gridSpacing - gridSpacing;
    const startY = Math.floor((-offsetY / scale) / gridSpacing) * gridSpacing - gridSpacing;
    const endX = Math.ceil(((width - offsetX) / scale) / gridSpacing) * gridSpacing + gridSpacing;
    const endY = Math.ceil(((height - offsetY) / scale) / gridSpacing) * gridSpacing + gridSpacing;

    const dotCount = Math.floor((endX - startX) / gridSpacing) * Math.floor((endY - startY) / gridSpacing);
    const lineCount = Math.floor((endX - startX) / gridSpacing) + Math.floor((endY - startY) / gridSpacing);

    return { gridBounds: { startX, startY, endX, endY }, dotCount, lineCount };
  }, [scale, offsetX, offsetY, gridSpacing]);

  if (gridType === 'none') {
    return null;
  }

  // Don't render if density is too high
  if (gridType === 'dot' && dotCount > 10000) {
    return null;
  }

  if (gridType === 'dot') {
    const { startX, startY, endX, endY } = gridBounds;
    const radius = Math.max(0.5, 1 / scale);

    return (
      <Shape
        sceneFunc={(context) => {
          context.beginPath();
          for (let x = startX; x <= endX; x += gridSpacing) {
            for (let y = startY; y <= endY; y += gridSpacing) {
              context.moveTo(x + radius, y);
              context.arc(x, y, radius, 0, Math.PI * 2, false);
            }
          }
          context.fillStyle = '#94a3b8';
          context.globalAlpha = 0.3;
          context.fill();
        }}
        listening={false}
        perfectDrawEnabled={false}
      />
    );
  }

  if (gridType === 'line') {
    const { startX, startY, endX, endY } = gridBounds;
    const lineWidth = Math.max(0.2, 0.5 / scale);

    return (
      <Shape
        sceneFunc={(context) => {
          context.beginPath();
          // Vertical lines
          for (let x = startX; x <= endX; x += gridSpacing) {
            context.moveTo(x, startY);
            context.lineTo(x, endY);
          }
          // Horizontal lines
          for (let y = startY; y <= endY; y += gridSpacing) {
            context.moveTo(startX, y);
            context.lineTo(endX, y);
          }
          context.strokeStyle = '#94a3b8';
          context.lineWidth = lineWidth;
          context.globalAlpha = 0.2;
          context.stroke();
        }}
        listening={false}
        perfectDrawEnabled={false}
      />
    );
  }

  return null;
});

