import type { DiagramNode, Port } from '../store/canvasStore';

type NodeBounds = { x: number; y: number; width: number; height: number };

export type Point = { x: number; y: number };

/**
 * Calculate the absolute (x, y) position of a port on a node.
 * Ports are positioned at the midpoint of each edge.
 */
export function getPortPosition(node: NodeBounds | DiagramNode, port: Port): Point {
  let localX = 0;
  let localY = 0;
  switch (port) {
    case 'top':
      localX = node.width / 2;
      localY = 0;
      break;
    case 'bottom':
      localX = node.width / 2;
      localY = node.height;
      break;
    case 'left':
      localX = 0;
      localY = node.height / 2;
      break;
    case 'right':
      localX = node.width;
      localY = node.height / 2;
      break;
    default:
      localX = node.width / 2;
      localY = node.height / 2;
      break;
  }

  const rotationDeg = ('rotation' in node && typeof node.rotation === 'number') ? node.rotation : 0;
  if (!rotationDeg) {
    return { x: node.x + localX, y: node.y + localY };
  }

  // Rotate (localX, localY) around group origin (0, 0) by rotationDeg clockwise
  const rad = (rotationDeg * Math.PI) / 180;
  const rx = localX * Math.cos(rad) - localY * Math.sin(rad);
  const ry = localX * Math.sin(rad) + localY * Math.cos(rad);

  return { x: node.x + rx, y: node.y + ry };
}

/**
 * Find the nearest port on a node to a given point.
 * Returns null if no port is within the threshold distance.
 */
export function findNearestPort(
  node: DiagramNode,
  point: Point,
  threshold: number = 20
): Port | null {
  const ports: Port[] = ['top', 'bottom', 'left', 'right'];
  let nearestPort: Port | null = null;
  let minDistance = threshold;

  for (const port of ports) {
    const portPosition = getPortPosition(node, port);
    const distance = Math.sqrt(
      Math.pow(point.x - portPosition.x, 2) + Math.pow(point.y - portPosition.y, 2)
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestPort = port;
    }
  }

  return nearestPort;
}
