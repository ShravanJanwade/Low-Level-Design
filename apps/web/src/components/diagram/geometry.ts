/** Points, rectangles and orthogonal polylines shared by every diagram. */

export type Pt = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Side = 'top' | 'bottom' | 'left' | 'right';

/** Every node snaps to this grid, in pixels. */
export const GRID = 8;

export const snap = (v: number): number => Math.round(v / GRID) * GRID;
export const snapUp = (v: number): number => Math.ceil(v / GRID) * GRID;

export const center = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function sidePoint(r: Rect, side: Side, offset = 0): Pt {
  const c = center(r);
  switch (side) {
    case 'top':
      return { x: c.x + offset, y: r.y };
    case 'bottom':
      return { x: c.x + offset, y: r.y + r.h };
    case 'left':
      return { x: r.x, y: c.y + offset };
    case 'right':
      return { x: r.x + r.w, y: c.y + offset };
  }
}

/** Unit vector pointing out of a rectangle through the given side. */
export function outward(side: Side): Pt {
  switch (side) {
    case 'top':
      return { x: 0, y: -1 };
    case 'bottom':
      return { x: 0, y: 1 };
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
  }
}

export const isVertical = (side: Side): boolean => side === 'top' || side === 'bottom';

export function pathD(points: Pt[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${round(p.x)} ${round(p.y)}`).join(' ');
}

function round(v: number): number {
  return Math.round(v * 10) / 10;
}

export function segmentLength(a: Pt, b: Pt): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function polylineLength(points: Pt[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += segmentLength(points[i - 1] as Pt, points[i] as Pt);
  return total;
}

/** Removes repeated points and merges collinear runs so markers and labels land correctly. */
export function simplify(points: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - p.x) < 0.5 && Math.abs(last.y - p.y) < 0.5) continue;
    out.push(p);
  }
  for (let i = out.length - 2; i > 0; i -= 1) {
    const a = out[i - 1] as Pt;
    const b = out[i] as Pt;
    const c = out[i + 1] as Pt;
    const collinear = (Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - c.x) < 0.5) || (Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - c.y) < 0.5);
    if (collinear) out.splice(i, 1);
  }
  return out;
}

/** Keyframes for a dot travelling along a polyline at constant speed. */
export function travelKeyframes(points: Pt[]): { xs: number[]; ys: number[]; times: number[] } {
  const total = polylineLength(points) || 1;
  let run = 0;
  const times = points.map((p, i) => {
    if (i > 0) run += segmentLength(points[i - 1] as Pt, p);
    return run / total;
  });
  return { xs: points.map((p) => p.x), ys: points.map((p) => p.y), times };
}

/** The midpoint of the longest segment, for placing an edge label. */
export function labelAnchor(points: Pt[]): { pt: Pt; horizontal: boolean } {
  let best = 0;
  let index = 1;
  for (let i = 1; i < points.length; i += 1) {
    const len = segmentLength(points[i - 1] as Pt, points[i] as Pt);
    if (len > best) {
      best = len;
      index = i;
    }
  }
  const a = points[index - 1] as Pt;
  const b = points[index] as Pt;
  return { pt: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, horizontal: Math.abs(a.y - b.y) < 0.5 };
}

/** Moves the first point of a polyline forward by `distance` along its first segment. */
export function trimStart(points: Pt[], distance: number): Pt[] {
  if (points.length < 2 || distance <= 0) return points;
  const [a, b] = points as [Pt, Pt];
  const len = segmentLength(a, b) || 1;
  const t = Math.min(distance / len, 1);
  return [{ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, ...points.slice(1)];
}

export function trimEnd(points: Pt[], distance: number): Pt[] {
  return trimStart([...points].reverse(), distance).reverse();
}

/** Unit direction of the segment from a to b. */
export function direction(a: Pt, b: Pt): Pt {
  const len = segmentLength(a, b) || 1;
  return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
}

export function boundsOf(rects: Rect[]): Rect {
  if (rects.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.w));
  const maxY = Math.max(...rects.map((r) => r.y + r.h));
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}
