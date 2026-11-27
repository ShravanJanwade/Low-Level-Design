/**
 * State diagram layout: where each state, arrow and label goes. Pure, so the content tests can lay
 * out every state diagram with estimated text widths and check it for overlaps.
 */
import type { StateSpec, StateTransition } from '@content/types';
import { GRID, boundsOf, center, snapUp, type Pt, type Rect } from './geometry';
import { DIAGRAM_FONTS } from './measure';
import { chooseSides, routeBetween } from './umlLayout';

type Measure = (text: string, font: string) => number;

const STATE_H = 40;

export function transitionLabel(t: Pick<StateTransition, 'event' | 'guard' | 'action'>): string {
  return `${t.event}${t.guard ? ` [${t.guard}]` : ''}${t.action ? ` / ${t.action}` : ''}`;
}

export type RoutedTransition = { id: string; points: Pt[]; label: string; labelAt: Pt; anchor: 'start' | 'middle' };

function sidesFor(at: Pt, rect: Rect): ['top' | 'bottom' | 'left' | 'right', 'top' | 'bottom' | 'left' | 'right'] {
  return chooseSides({ x: at.x - 7, y: at.y - 7, w: 14, h: 14 }, rect);
}

function longestMid(points: Pt[]): { pt: Pt; horizontal: boolean } {
  let best = -1;
  let out = { pt: points[0] as Pt, horizontal: true };
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len > best) {
      best = len;
      out = { pt: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, horizontal: Math.abs(a.y - b.y) < 0.5 };
    }
  }
  return out;
}

export function layoutState(spec: StateSpec, measure: Measure) {
  const rects = new Map<string, Rect>();
  for (const s of spec.states) {
    const w = Math.max(snapUp(measure(s.label, DIAGRAM_FONTS.state) + 36), 112);
    rects.set(s.id, { x: s.x * GRID, y: s.y * GRID, w, h: STATE_H });
  }
  const route = (fromRect: Rect, toRect: Rect, t: { fromSide?: StateTransition['fromSide']; toSide?: StateTransition['toSide'] }) => {
    const [a, b] = chooseSides(fromRect, toRect);
    return routeBetween(fromRect, t.fromSide ?? a, toRect, t.toSide ?? b);
  };
  const routed: RoutedTransition[] = spec.transitions.map((t) => {
    const from = rects.get(t.from) as Rect;
    const to = rects.get(t.to) as Rect;
    const label = transitionLabel(t);
    if (t.from === t.to) {
      const c = center(from);
      const points = [
        { x: c.x - 16, y: from.y },
        { x: c.x - 16, y: from.y - 24 },
        { x: c.x + 16, y: from.y - 24 },
        { x: c.x + 16, y: from.y },
      ];
      return { id: t.id, points, label, labelAt: { x: c.x + 22, y: from.y - 20 }, anchor: 'start' as const };
    }
    const points = route(from, to, t);
    const mid = longestMid(points);
    return { id: t.id, points, label, labelAt: mid.horizontal ? { x: mid.pt.x, y: mid.pt.y - 8 } : { x: mid.pt.x + 8, y: mid.pt.y + 4 }, anchor: mid.horizontal ? ('middle' as const) : ('start' as const) };
  });

  const initialAt = spec.initialAt ? { x: spec.initialAt.x * GRID, y: spec.initialAt.y * GRID } : null;
  const initialRect = rects.get(spec.initial);
  let initialRoute: Pt[] = [];
  if (initialAt && initialRect) {
    const [fromSide, toSide] = sidesFor(initialAt, initialRect);
    initialRoute = routeBetween({ x: initialAt.x - 7, y: initialAt.y - 7, w: 14, h: 14 }, fromSide, initialRect, toSide);
  }

  const finals = (spec.finals ?? []).map((f) => {
    const at = { x: f.x * GRID, y: f.y * GRID };
    const from = rects.get(f.from) as Rect;
    const box = { x: at.x - 10, y: at.y - 10, w: 20, h: 20 };
    const [a, b] = chooseSides(from, box);
    const points = routeBetween(from, a, box, b);
    const mid = longestMid(points);
    return { ...f, at, points, labelAt: mid.horizontal ? { x: mid.pt.x, y: mid.pt.y - 8 } : { x: mid.pt.x + 8, y: mid.pt.y + 4 }, anchor: mid.horizontal ? ('middle' as const) : ('start' as const) };
  });

  const extra: Rect[] = [];
  if (initialAt) extra.push({ x: initialAt.x - 10, y: initialAt.y - 10, w: 20, h: 20 });
  finals.forEach((f) => extra.push({ x: f.at.x - 12, y: f.at.y - 12, w: 24, h: 24 }));
  routed.forEach((r) => extra.push({ x: r.labelAt.x - (r.anchor === 'middle' ? 70 : 0), y: r.labelAt.y - 14, w: 140, h: 20 }));
  const bounds = boundsOf([...rects.values(), ...extra]);
  return { rects, routed, initialAt, initialRoute, finals, bounds };
}

export type StateLayout = ReturnType<typeof layoutState>;

/** The box a transition label covers, as the panel draws it with its halo (EdgeLabelView). */
function labelBox(text: string, at: Pt, anchor: 'start' | 'middle', measure: Measure): Rect {
  const w = measure(text, DIAGRAM_FONTS.label) + 8;
  return { x: anchor === 'middle' ? at.x - w / 2 : at.x - 4, y: at.y - 12, w, h: 16 };
}

/**
 * What a reader would see as broken in a laid-out state diagram: states on top of each other, a label
 * on a state or on another label, or an arrow running across a state. The content tests run this on
 * every state diagram.
 */
export function stateLayoutIssues(spec: StateSpec, layout: StateLayout, measure: Measure): string[] {
  const issues: string[] = [];
  const inset = (r: Rect, d: number): Rect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });
  const meets = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const names = new Map(spec.states.map((s) => [s.id, s.label]));
  const states = [...layout.rects.entries()].map(([id, rect]) => ({ name: names.get(id) ?? id, rect }));
  states.forEach((a, i) =>
    states.slice(i + 1).forEach((b) => {
      if (meets(inset(a.rect, 1), inset(b.rect, 1))) issues.push(`${a.name} overlaps ${b.name}`);
    }),
  );
  const labels = [
    ...layout.routed.map((r) => ({ text: r.label, box: labelBox(r.label, r.labelAt, r.anchor, measure) })),
    ...layout.finals.map((f) => ({ text: f.event, box: labelBox(f.event, f.labelAt, f.anchor, measure) })),
  ];
  labels.forEach((l, i) => {
    for (const s of states) if (meets(inset(l.box, 1), s.rect)) issues.push(`the label "${l.text}" is on ${s.name}`);
    for (const other of labels.slice(i + 1)) if (meets(inset(l.box, 1), inset(other.box, 1))) issues.push(`the labels "${l.text}" and "${other.text}" overlap`);
  });
  const paths = [
    ...layout.routed.map((r) => ({ id: `the arrow for "${r.label}"`, points: r.points })),
    ...layout.finals.map((f) => ({ id: `the arrow to the end state from ${names.get(f.from) ?? f.from}`, points: f.points })),
    { id: 'the arrow from the start', points: layout.initialRoute },
  ];
  for (const path of paths) {
    for (let k = 0; k + 1 < path.points.length; k++) {
      const a = path.points[k]!;
      const b = path.points[k + 1]!;
      const box = { x: Math.min(a.x, b.x) - 0.5, y: Math.min(a.y, b.y) - 0.5, w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 };
      for (const s of states) if (meets(box, inset(s.rect, 3))) issues.push(`${path.id} crosses ${s.name}`);
    }
  }
  return [...new Set(issues)];
}
