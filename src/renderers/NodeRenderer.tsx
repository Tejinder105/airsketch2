import React from 'react';
import type { DiagramNode } from '../store/canvasStore';
import RoughRectangle from './rough/RoughRectangle';
import RectangleRenderer from './RectangleRenderer';
import RoughCircle from './rough/RoughCircle';
import CircleRenderer from './CircleRenderer';
import RoughEllipse from './rough/RoughEllipse';
import EllipseRenderer from './EllipseRenderer';
import RoughDiamond from './rough/RoughDiamond';
import DiamondRenderer from './DiamondRenderer';
import RoughTriangle from './rough/RoughTriangle';
import TriangleRenderer from './TriangleRenderer';
import RoughHexagon from './rough/RoughHexagon';
import HexagonRenderer from './HexagonRenderer';
import RoughParallelogram from './rough/RoughParallelogram';
import ParallelogramRenderer from './ParallelogramRenderer';
import RoughSticky from './rough/RoughSticky';
import StickyRenderer from './StickyRenderer';
import RoughText from './rough/RoughText';
import TextRenderer from './TextRenderer';
import RoughCylinder from './rough/RoughCylinder';
import RoughDocument from './rough/RoughDocument';
import RoughCloud from './rough/RoughCloud';
import RoughActor from './rough/RoughActor';
import useTool from '../store/uiStore';

interface NodeRendererProps {
  node: DiagramNode;
}

export default React.memo(function NodeRenderer({ node }: NodeRendererProps) {
  const { renderingStyle } = useTool();

  switch (node.type) {
    case 'rectangle':
      if (renderingStyle === 'clean') {
        return <RectangleRenderer node={node} />;
      }
      return <RoughRectangle node={node} />;
    case 'circle':
      if (renderingStyle === 'clean') {
        return <CircleRenderer node={node} />;
      }
      return <RoughCircle node={node} />;
    case 'ellipse':
      if (renderingStyle === 'clean') {
        return <EllipseRenderer node={node} />;
      }
      return <RoughEllipse node={node} />;
    case 'diamond':
      if (renderingStyle === 'clean') {
        return <DiamondRenderer node={node} />;
      }
      return <RoughDiamond node={node} />;
    case 'triangle':
      if (renderingStyle === 'clean') {
        return <TriangleRenderer node={node} />;
      }
      return <RoughTriangle node={node} />;
    case 'hexagon':
      if (renderingStyle === 'clean') {
        return <HexagonRenderer node={node} />;
      }
      return <RoughHexagon node={node} />;
    case 'parallelogram':
      if (renderingStyle === 'clean') {
        return <ParallelogramRenderer node={node} />;
      }
      return <RoughParallelogram node={node} />;
    case 'sticky':
      if (renderingStyle === 'clean') {
        return <StickyRenderer node={node} />;
      }
      return <RoughSticky node={node} />;
    case 'text':
      if (renderingStyle === 'clean') {
        return <TextRenderer node={node} />;
      }
      return <RoughText node={node} />;
    case 'cylinder':
      // Fallback to rough for now if clean isn't implemented
      return <RoughCylinder node={node} />;
    case 'document':
      return <RoughDocument node={node} />;
    case 'cloud':
      return <RoughCloud node={node} />;
    case 'actor':
      return <RoughActor node={node} />;
    default:
      return null;
  }
});
