import {PlanPoint} from 'src/app/api/services/campus-locations.service';

export type OutlineMode = 'outline' | 'rectangle' | 'edit-outline';

export function pointInRoomOutline({x, y}: PlanPoint, polygon: PlanPoint[]): boolean {
  let inside = false;
  polygon.forEach((a, index) => {
    const b = polygon[(index + 1) % polygon.length];
    if (a.y > y !== b.y > y && x < a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)) {
      inside = !inside;
    }
  });
  return inside;
}

export function outlineLabelPosition(points: PlanPoint[]): PlanPoint {
  const heights = points.map(({y}) => y);
  const y = (Math.min(...heights) + Math.max(...heights)) / 2;
  const crossings: number[] = [];
  for (const [index, start] of points.entries()) {
    const end = points[(index + 1) % points.length];
    if (start.y > y !== end.y > y) {
      crossings.push(start.x + ((end.x - start.x) * (y - start.y)) / (end.y - start.y));
    }
  }
  crossings.sort((a, b) => a - b);

  // The widest interior span keeps labels inside concave rooms.
  let x = points[0].x;
  let widest = 0;
  for (let index = 0; index + 1 < crossings.length; index += 2) {
    const left = crossings[index];
    const width = crossings[index + 1] - left;
    if (width > widest) {
      x = left + width / 2;
      widest = width;
    }
  }
  return {x, y};
}

export function rectangleOutline(start: PlanPoint, end: PlanPoint): PlanPoint[] {
  const left = Math.min(start.x, end.x);
  const right = Math.max(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const bottom = Math.max(start.y, end.y);
  return [
    {x: left, y: top},
    {x: right, y: top},
    {x: right, y: bottom},
    {x: left, y: bottom},
  ];
}

export function pointOnEdge(point: PlanPoint, start: PlanPoint, end: PlanPoint): PlanPoint | null {
  const x = end.x - start.x;
  const y = end.y - start.y;
  const fraction = ((point.x - start.x) * x + (point.y - start.y) * y) / (x * x + y * y);
  return fraction > 0 && fraction < 1
    ? {x: start.x + fraction * x, y: start.y + fraction * y}
    : null;
}

export function snapOutlinePoint(
  point: PlanPoint,
  neighbours: PlanPoint[],
  threshold: number,
): PlanPoint {
  const [previous, next] = neighbours;
  const corner = nearestOutlineCorner(point, previous, next, threshold);
  if (corner) {
    return corner;
  }

  let snapped = point;
  let distance = Infinity;
  for (const neighbour of neighbours) {
    for (const axis of ['x', 'y'] as const) {
      const offset = Math.abs(point[axis] - neighbour[axis]);
      const otherAxis = axis === 'x' ? 'y' : 'x';
      if (offset < distance && point[otherAxis] !== neighbour[otherAxis]) {
        snapped = {...point, [axis]: neighbour[axis]};
        distance = offset;
      }
    }
  }
  return snapped;
}

function nearestOutlineCorner(
  point: PlanPoint,
  previous: PlanPoint | undefined,
  next: PlanPoint | undefined,
  threshold: number,
): PlanPoint | undefined {
  // If the neighbours share a coordinate, both intersections land on existing vertices.
  if (!previous || !next || previous.x === next.x || previous.y === next.y) {
    return undefined;
  }
  const corners = [
    {x: previous.x, y: next.y},
    {x: next.x, y: previous.y},
  ];
  let corner: PlanPoint | undefined;
  let distance = Infinity;
  for (const candidate of corners) {
    const dx = Math.abs(point.x - candidate.x);
    const dy = Math.abs(point.y - candidate.y);
    const squaredDistance = dx * dx + dy * dy;
    if (dx <= threshold && dy <= threshold && squaredDistance < distance) {
      corner = candidate;
      distance = squaredDistance;
    }
  }
  return corner;
}

export function slideOutlineEdge(
  start: PlanPoint,
  end: PlanPoint,
  delta: PlanPoint,
): [PlanPoint, PlanPoint] {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) {
    return [start, end];
  }

  // Project the drag onto the edge normal, then limit both endpoints by the same amount.
  const normal = {x: -dy / length, y: dx / length};
  const distance = delta.x * normal.x + delta.y * normal.y;
  const offset = {x: distance * normal.x, y: distance * normal.y};
  let fraction = 1;
  for (const axis of ['x', 'y'] as const) {
    if (offset[axis] > 0) {
      fraction = Math.min(fraction, (1 - Math.max(start[axis], end[axis])) / offset[axis]);
    } else if (offset[axis] < 0) {
      fraction = Math.min(fraction, -Math.min(start[axis], end[axis]) / offset[axis]);
    }
  }

  const x = offset.x * fraction;
  const y = offset.y * fraction;
  return [
    {x: start.x + x, y: start.y + y},
    {x: end.x + x, y: end.y + y},
  ];
}

export function validRoomOutline(points: PlanPoint[]): boolean {
  if (
    points.length < 3 ||
    new Set(points.map(({x, y}) => `${x.toFixed(6)},${y.toFixed(6)}`)).size !== points.length
  ) {
    return false;
  }

  // Check the signed area and intersections between non-adjacent edges. Adjacent
  // edges can be collinear so an administrator can insert a point before moving it.
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const start = points[i];
    const end = points[(i + 1) % points.length];
    area += start.x * end.y - end.x * start.y;
    const limit = i === 0 ? points.length - 1 : points.length;
    for (let j = i + 2; j < limit; j++) {
      if (edgesIntersect(start, end, points[j], points[(j + 1) % points.length])) {
        return false;
      }
    }
  }
  return Math.abs(area) > 0.000001;
}

function cross(start: PlanPoint, end: PlanPoint, point: PlanPoint): number {
  return (end.x - start.x) * (point.y - start.y) - (end.y - start.y) * (point.x - start.x);
}

function edgesIntersect(a: PlanPoint, b: PlanPoint, c: PlanPoint, d: PlanPoint): boolean {
  return (
    Math.max(a.x, b.x) >= Math.min(c.x, d.x) &&
    Math.max(c.x, d.x) >= Math.min(a.x, b.x) &&
    Math.max(a.y, b.y) >= Math.min(c.y, d.y) &&
    Math.max(c.y, d.y) >= Math.min(a.y, b.y) &&
    cross(a, b, c) * cross(a, b, d) <= 0 &&
    cross(c, d, a) * cross(c, d, b) <= 0
  );
}
