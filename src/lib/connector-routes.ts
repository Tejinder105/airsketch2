import type { DiagramNode, ConnectorType, Port } from '../store/canvasStore';
import type { Point } from './ports';

/**
 * Calculate a straight line path between two points.
 * Returns a flat array [x1, y1, x2, y2] for Konva Line.
 */
export function calculateStraightPath(from: Point, to: Point): number[] {
  return [from.x, from.y, to.x, to.y];
}

/**
 * Helper to get directional vector from a port, taking shape rotation into account.
 */
function getPortVector(port: Port, rotationDeg: number = 0): { x: number; y: number } {
  let vx = 0;
  let vy = 0;
  switch (port) {
    case 'top': vx = 0; vy = -1; break;
    case 'bottom': vx = 0; vy = 1; break;
    case 'left': vx = -1; vy = 0; break;
    case 'right': vx = 1; vy = 0; break;
    default: vx = 1; vy = 0; break;
  }
  if (!rotationDeg) return { x: vx, y: vy };
  const rad = (rotationDeg * Math.PI) / 180;
  const rx = vx * Math.cos(rad) - vy * Math.sin(rad);
  const ry = vx * Math.sin(rad) + vy * Math.cos(rad);
  return {
    x: Math.abs(rx) < 1e-10 ? 0 : rx,
    y: Math.abs(ry) < 1e-10 ? 0 : ry
  };
}

/**
 * Calculate an orthogonal (right-angle 90°) path between two points with directional port awareness.
 */
export function calculateOrthogonalPath(
  from: Point,
  to: Point,
  _obstacles: DiagramNode[] = [],
  sourcePort: Port = 'right',
  targetPort: Port = 'left',
  sourceRotation: number = 0,
  targetRotation: number = 0
): number[] {
  const offset = 25; // Clean perpendicular exit distance from port
  const v1 = getPortVector(sourcePort, sourceRotation);
  const v2 = getPortVector(targetPort, targetRotation);

  const p1 = { x: from.x + v1.x * offset, y: from.y + v1.y * offset };
  const p2 = { x: to.x + v2.x * offset, y: to.y + v2.y * offset };

  const path: Point[] = [from, p1];

  // Connect p1 to p2 using clean orthogonal turns
  if (Math.abs(p2.x - p1.x) > Math.abs(p2.y - p1.y)) {
    const midX = (p1.x + p2.x) / 2;
    path.push({ x: midX, y: p1.y });
    path.push({ x: midX, y: p2.y });
  } else {
    const midY = (p1.y + p2.y) / 2;
    path.push({ x: p1.x, y: midY });
    path.push({ x: p2.x, y: midY });
  }

  path.push(p2, to);

  // Remove redundant consecutive collinear points
  const cleaned: Point[] = [];
  for (let i = 0; i < path.length; i++) {
    const curr = path[i];
    const prev = cleaned[cleaned.length - 1];
    if (prev && Math.abs(prev.x - curr.x) < 0.1 && Math.abs(prev.y - curr.y) < 0.1) continue;
    cleaned.push(curr);
  }

  return cleaned.flatMap(p => [p.x, p.y]);
}

/**
 * Calculate a 45° (Octilinear/PCB style) path between two points with directional port awareness.
 */
export function calculate45DegreePath(
  from: Point,
  to: Point,
  sourcePort: Port = 'right',
  targetPort: Port = 'left',
  sourceRotation: number = 0,
  targetRotation: number = 0
): number[] {
  const offset = 20;
  const v1 = getPortVector(sourcePort, sourceRotation);
  const v2 = getPortVector(targetPort, targetRotation);

  const p1 = { x: from.x + v1.x * offset, y: from.y + v1.y * offset };
  const p2 = { x: to.x + v2.x * offset, y: to.y + v2.y * offset };

  const path: Point[] = [from, p1];

  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx > 0 && absDy > 0) {
    const diag = Math.min(absDx, absDy);
    const signX = Math.sign(dx);
    const signY = Math.sign(dy);

    if (absDx > absDy) {
      // Move horizontally first, then 45 degree diagonal into p2
      const straightX = p1.x + (absDx - diag) * signX;
      path.push({ x: straightX, y: p1.y });
    } else {
      // Move vertically first, then 45 degree diagonal into p2
      const straightY = p1.y + (absDy - diag) * signY;
      path.push({ x: p1.x, y: straightY });
    }
  }

  path.push(p2, to);
  return path.flatMap(p => [p.x, p.y]);
}

/**
 * Calculate a curved path using a quadratic Bezier curve.
 */
export function calculateCurvedPath(from: Point, to: Point): number[] {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const controlPoint = {
    x: midX - dy * 0.2,
    y: midY + dx * 0.2
  };

  const segments = 24;
  const points: number[] = [from.x, from.y];
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * controlPoint.x + t * t * to.x;
    const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * controlPoint.y + t * t * to.y;
    points.push(x, y);
  }
  return points;
}

/**
 * Calculate a cubic Bezier curve path with directional port tangents.
 */
export function calculateBezierPath(
  from: Point,
  to: Point,
  sourcePort: Port = 'right',
  targetPort: Port = 'left',
  controlPoints?: [Point, Point],
  sourceRotation: number = 0,
  targetRotation: number = 0
): number[] {
  const dist = Math.max(60, Math.hypot(to.x - from.x, to.y - from.y) * 0.45);
  const v1 = getPortVector(sourcePort, sourceRotation);
  const v2 = getPortVector(targetPort, targetRotation);

  const cp1 = controlPoints?.[0] || {
    x: from.x + v1.x * dist,
    y: from.y + v1.y * dist
  };
  const cp2 = controlPoints?.[1] || {
    x: to.x + v2.x * dist,
    y: to.y + v2.y * dist
  };

  const segments = 24;
  const points: number[] = [from.x, from.y];
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const mt = 1 - t;
    const x =
      mt * mt * mt * from.x +
      3 * mt * mt * t * cp1.x +
      3 * mt * t * t * cp2.x +
      t * t * t * to.x;
    const y =
      mt * mt * mt * from.y +
      3 * mt * mt * t * cp1.y +
      3 * mt * t * t * cp2.y +
      t * t * t * to.y;
    points.push(x, y);
  }
  return points;
}

/**
 * Check if line segment A-B intersects rectangle rect (with padding).
 */
function segmentIntersectsRect(
  a: Point,
  b: Point,
  rect: { left: number; top: number; right: number; bottom: number }
): boolean {
  // Check if both endpoints are on one side of the rect
  if (a.x < rect.left && b.x < rect.left) return false;
  if (a.x > rect.right && b.x > rect.right) return false;
  if (a.y < rect.top && b.y < rect.top) return false;
  if (a.y > rect.bottom && b.y > rect.bottom) return false;

  // Simple bounding box intersection is sufficient for orthogonal line segments
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);

  return !(maxX <= rect.left || minX >= rect.right || maxY <= rect.top || minY >= rect.bottom);
}

/**
 * Spatial corridor filter to rapidly discard distant obstacles in O(N).
 */
function getNearbyObstacles(from: Point, to: Point, obstacles: DiagramNode[]): DiagramNode[] {
  if (obstacles.length <= 8) return obstacles;
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const pad = Math.max(300, dist * 0.6); // Generous routing corridor
  const minX = Math.min(from.x, to.x) - pad;
  const maxX = Math.max(from.x, to.x) + pad;
  const minY = Math.min(from.y, to.y) - pad;
  const maxY = Math.max(from.y, to.y) + pad;

  return obstacles.filter(node => {
    const nodeRight = node.x + node.width;
    const nodeBottom = node.y + node.height;
    return !(node.x > maxX || nodeRight < minX || node.y > maxY || nodeBottom < minY);
  });
}

/**
 * Calculate an obstacle-avoiding orthogonal path using grid A* search and spatial corridor indexing.
 */
export function calculateSmartRoutingPath(
  from: Point,
  to: Point,
  obstacles: DiagramNode[] = [],
  sourcePort: Port = 'right',
  targetPort: Port = 'left',
  sourceRotation: number = 0,
  targetRotation: number = 0
): number[] {
  const pad = 20; // Padding around obstacles used for A* grid and avoidance routing
  const detectionPad = 10; // Tighter threshold for base-path collision detection (catches paths that skim a shape)
  const baseOrthogonal = calculateOrthogonalPath(from, to, [], sourcePort, targetPort, sourceRotation, targetRotation);
  if (obstacles.length === 0) return baseOrthogonal;

  // Reconstruct Point[] from baseOrthogonal flat array
  const basePoints: Point[] = [];
  for (let i = 0; i < baseOrthogonal.length; i += 2) {
    basePoints.push({ x: baseOrthogonal[i], y: baseOrthogonal[i + 1] });
  }

  // Retain ALL nearby obstacles for collision checking and routing so we never slice through source, target, or any intermediate node
  const nearby = getNearbyObstacles(from, to, obstacles);
  if (nearby.length === 0) return baseOrthogonal;

  // Check if baseOrthogonal has any collisions against ALL nearby obstacles
  // For segment 0 (leaving source port), ignore source node; for last segment (entering target port), ignore target node.
  let baseCollides = false;
  for (let i = 0; i < basePoints.length - 1; i++) {
    const p1 = basePoints[i];
    const p2 = basePoints[i + 1];
    for (const node of nearby) {
      const isSourceNode = from.x >= node.x - 5 && from.x <= node.x + node.width + 5 &&
                           from.y >= node.y - 5 && from.y <= node.y + node.height + 5;
      const isTargetNode = to.x >= node.x - 5 && to.x <= node.x + node.width + 5 &&
                           to.y >= node.y - 5 && to.y <= node.y + node.height + 5;
      if (i === 0 && isSourceNode) continue;
      if (i === basePoints.length - 2 && isTargetNode) continue;

      const rect = {
        left: node.x - detectionPad,
        top: node.y - detectionPad,
        right: node.x + node.width + detectionPad,
        bottom: node.y + node.height + detectionPad
      };
      if (segmentIntersectsRect(p1, p2, rect)) {
        baseCollides = true;
        break;
      }
    }
    if (baseCollides) break;
  }

  // If base orthogonal path is clean, return it immediately (< 0.01ms)
  if (!baseCollides) return baseOrthogonal;

  // Build Orthogonal Waypoint Grid for A* Search against ALL nearby obstacles (including source & target)
  const offset = 25;
  const v1 = getPortVector(sourcePort, sourceRotation);
  const v2 = getPortVector(targetPort, targetRotation);
  const startPt = { x: from.x + v1.x * offset, y: from.y + v1.y * offset };
  const endPt = { x: to.x + v2.x * offset, y: to.y + v2.y * offset };

  const xSet = new Set<number>([from.x, to.x, startPt.x, endPt.x]);
  const ySet = new Set<number>([from.y, to.y, startPt.y, endPt.y]);

  const rects = nearby.map(node => {
    // If startPt or endPt happens to fall inside the standard 20px padding of this node (e.g. tight layout spacing),
    // reduce padding to 2px for this specific node so A* search is not trapped inside the obstacle margin.
    const isTrapped = (pt: Point) => pt.x >= node.x - pad && pt.x <= node.x + node.width + pad &&
                                     pt.y >= node.y - pad && pt.y <= node.y + node.height + pad;
    const effectivePad = (isTrapped(startPt) || isTrapped(endPt)) ? 4 : pad;
    return {
      left: node.x - effectivePad,
      top: node.y - effectivePad,
      right: node.x + node.width + effectivePad,
      bottom: node.y + node.height + effectivePad
    };
  });

  for (const r of rects) {
    xSet.add(r.left);
    xSet.add(r.right);
    ySet.add(r.top);
    ySet.add(r.bottom);
  }

  const xs = Array.from(xSet).sort((a, b) => a - b);
  const ys = Array.from(ySet).sort((a, b) => a - b);

  // Find start and end grid indices
  let startI = 0, startJ = 0, endI = 0, endJ = 0;
  for (let i = 0; i < xs.length; i++) {
    if (Math.abs(xs[i] - startPt.x) < 1e-5) startI = i;
    if (Math.abs(xs[i] - endPt.x) < 1e-5) endI = i;
  }
  for (let j = 0; j < ys.length; j++) {
    if (Math.abs(ys[j] - startPt.y) < 1e-5) startJ = j;
    if (Math.abs(ys[j] - endPt.y) < 1e-5) endJ = j;
  }

  // Helper: check if line segment between (xs[i1], ys[j1]) and (xs[i2], ys[j2]) penetrates any obstacle interior
  const isSegmentValid = (i1: number, j1: number, i2: number, j2: number): boolean => {
    const x1 = xs[i1], y1 = ys[j1], x2 = xs[i2], y2 = ys[j2];
    const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2), maxY = Math.max(y1, y2);
    const isHoriz = Math.abs(y1 - y2) < 1e-5;

    for (const r of rects) {
      if (isHoriz) {
        // Horizontal segment penetrates if Y is strictly inside top/bottom, and X overlaps left/right interior
        if (y1 > r.top + 0.1 && y1 < r.bottom - 0.1 && !(maxX <= r.left + 0.1 || minX >= r.right - 0.1)) {
          return false;
        }
      } else {
        // Vertical segment penetrates if X is strictly inside left/right, and Y overlaps top/bottom interior
        if (x1 > r.left + 0.1 && x1 < r.right - 0.1 && !(maxY <= r.top + 0.1 || minY >= r.bottom - 0.1)) {
          return false;
        }
      }
    }
    return true;
  };

  // A* Search on Orthogonal Grid
  interface Node {
    i: number;
    j: number;
    dir: 'H' | 'V' | null;
    g: number;
    f: number;
    parent: Node | null;
  }

  const openList: Node[] = [{
    i: startI,
    j: startJ,
    dir: null,
    g: 0,
    f: Math.abs(xs[startI] - xs[endI]) + Math.abs(ys[startJ] - ys[endJ]),
    parent: null
  }];

  const closedSet = new Set<string>();
  let bestEndNode: Node | null = null;

  while (openList.length > 0) {
    openList.sort((a, b) => a.f - b.f);
    const curr = openList.shift()!;

    if (curr.i === endI && curr.j === endJ) {
      bestEndNode = curr;
      break;
    }

    const stateKey = `${curr.i},${curr.j},${curr.dir}`;
    if (closedSet.has(stateKey)) continue;
    closedSet.add(stateKey);

    const neighbors = [
      { di: -1, dj: 0, dir: 'H' as const },
      { di: 1, dj: 0, dir: 'H' as const },
      { di: 0, dj: -1, dir: 'V' as const },
      { di: 0, dj: 1, dir: 'V' as const }
    ];

    for (const nb of neighbors) {
      const ni = curr.i + nb.di;
      const nj = curr.j + nb.dj;
      if (ni < 0 || ni >= xs.length || nj < 0 || nj >= ys.length) continue;

      if (!isSegmentValid(curr.i, curr.j, ni, nj)) continue;

      const dist = Math.abs(xs[ni] - xs[curr.i]) + Math.abs(ys[nj] - ys[curr.j]);
      const turnPenalty = (curr.dir && curr.dir !== nb.dir) ? 60 : 0;
      const ng = curr.g + dist + turnPenalty;
      const nf = ng + Math.abs(xs[ni] - xs[endI]) + Math.abs(ys[nj] - ys[endJ]);

      openList.push({
        i: ni,
        j: nj,
        dir: nb.dir,
        g: ng,
        f: nf,
        parent: curr
      });
    }
  }

  // If A* failed to find a valid path, fallback to base orthogonal
  if (!bestEndNode) return baseOrthogonal;

  // Reconstruct path
  const path: Point[] = [];
  let currNode: Node | null = bestEndNode;
  while (currNode) {
    path.unshift({ x: xs[currNode.i], y: ys[currNode.j] });
    currNode = currNode.parent;
  }

  // Prepend from and append to
  const fullPath: Point[] = [from, ...path, to];

  // Collinear cleanup
  const cleaned: Point[] = [];
  for (let i = 0; i < fullPath.length; i++) {
    const pt = fullPath[i];
    const prev = cleaned[cleaned.length - 1];
    if (prev && Math.abs(prev.x - pt.x) < 0.1 && Math.abs(prev.y - pt.y) < 0.1) continue;
    cleaned.push(pt);
  }

  return cleaned.flatMap(p => [p.x, p.y]);
}

/**
 * Main routing function that dispatches to the appropriate algorithm.
 */
export function calculateConnectorPath(
  type: ConnectorType,
  from: Point,
  to: Point,
  obstacles: DiagramNode[] = [],
  sourcePort: Port = 'right',
  targetPort: Port = 'left',
  sourceRotation: number = 0,
  targetRotation: number = 0
): number[] {
  switch (type) {
    case 'straight':
      return calculateStraightPath(from, to);
    case 'orthogonal':
    case 'smart':
      return calculateSmartRoutingPath(from, to, obstacles, sourcePort, targetPort, sourceRotation, targetRotation);
    case '45degree':
      return calculate45DegreePath(from, to, sourcePort, targetPort, sourceRotation, targetRotation);
    case 'curved':
      return calculateCurvedPath(from, to);
    case 'bezier':
      return calculateBezierPath(from, to, sourcePort, targetPort, undefined, sourceRotation, targetRotation);
    default:
      return calculateStraightPath(from, to);
  }
}


