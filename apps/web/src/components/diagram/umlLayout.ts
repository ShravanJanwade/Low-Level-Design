/**
 * Pure layout for UML class diagrams: card sizes, member text in UML or Java style, orthogonal edge
 * routes, and the notation markers (triangles, diamonds, arrowheads) exactly as spec section 10 says.
 */
import type { UmlClass, UmlDiagram, UmlField, UmlMethod, UmlRelation } from '@content/types';
import {
  GRID,
  boundsOf,
  center,
  direction,
  isVertical,
  outward,
  simplify,
  sidePoint,
  snap,
  snapUp,
  trimEnd,
  trimStart,
  type Pt,
  type Rect,
  type Side,
} from './geometry';
import { DIAGRAM_FONTS } from './measure';

export type MemberStyle = 'uml' | 'java';
export type Measure = (text: string, font: string) => number;

export const CARD = {
  padX: 12,
  padTop: 10,
  padBottom: 8,
  stereoLine: 16,
  nameLine: 22,
  memberLine: 20,
  compPad: 6,
  emptyComp: 10,
  minWidth: 112,
} as const;

const JAVA_VISIBILITY: Record<UmlField['visibility'], string> = { '+': 'public', '-': 'private', '#': 'protected', '~': '' };

export function stereotypeOf(cls: UmlClass): string | null {
  switch (cls.kind) {
    case 'interface':
      return '«interface»';
    case 'abstract':
      return '«abstract»';
    case 'enum':
      return '«enum»';
    case 'record':
      return '«record»';
    default:
      return null;
  }
}

/** 'subtotalCents: long, promo: String' -> 'long subtotalCents, String promo'. */
export function javaParams(params: string): string {
  if (!params.trim()) return '';
  return splitTopLevel(params)
    .map((p) => {
      const index = p.indexOf(':');
      if (index === -1) return p.trim();
      return `${p.slice(index + 1).trim()} ${p.slice(0, index).trim()}`;
    })
    .join(', ');
}

/** Splits on commas that are not inside generic brackets. */
function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if (ch === '<') depth += 1;
    if (ch === '>') depth -= 1;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

export function fieldText(field: UmlField, style: MemberStyle): string {
  if (style === 'uml') return `${field.visibility} ${field.name}: ${field.type}`;
  const words = [JAVA_VISIBILITY[field.visibility], field.isStatic ? 'static' : '', field.isFinal ? 'final' : '', field.type, `${field.name};`];
  return words.filter(Boolean).join(' ');
}

export function methodText(method: UmlMethod, style: MemberStyle, owner: UmlClass): string {
  if (style === 'uml') {
    const returns = method.returns ? `: ${method.returns}` : '';
    return `${method.visibility} ${method.name}(${method.params})${returns}`;
  }
  const inInterface = owner.kind === 'interface';
  const words = [
    inInterface ? '' : JAVA_VISIBILITY[method.visibility],
    method.isStatic ? 'static' : '',
    method.isAbstract && !inInterface ? 'abstract' : '',
    method.returns,
    `${method.name}(${javaParams(method.params)})${inInterface || method.isAbstract ? ';' : ''}`,
  ];
  return words.filter(Boolean).join(' ');
}

export type MemberRow = { text: string; isStatic: boolean; isAbstract: boolean; name: string };

export type CardLayout = {
  cls: UmlClass;
  rect: Rect;
  stereotype: string | null;
  title: string;
  nameY: number; // baseline of the class name, relative to the card
  stereoY: number;
  sections: { y: number; h: number; rows: MemberRow[] }[]; // relative to the card
};

export function layoutCard(cls: UmlClass, style: MemberStyle, measure: Measure): CardLayout {
  const stereotype = stereotypeOf(cls);
  const title = cls.typeParams ? `${cls.name}<${cls.typeParams}>` : cls.name;
  const constants: MemberRow[] = (cls.constants ?? []).map((c) => ({ text: c, isStatic: false, isAbstract: false, name: c }));
  const fields: MemberRow[] = cls.fields.map((f) => ({
    text: fieldText(f, style),
    isStatic: Boolean(f.isStatic),
    isAbstract: false,
    name: f.name,
  }));
  const methods: MemberRow[] = cls.methods.map((m) => ({
    text: methodText(m, style, cls),
    isStatic: Boolean(m.isStatic),
    isAbstract: Boolean(m.isAbstract),
    name: m.name,
  }));

  const widths = [
    measure(title, DIAGRAM_FONTS.className),
    stereotype ? measure(stereotype, DIAGRAM_FONTS.stereotype) : 0,
    ...[...constants, ...fields, ...methods].map((row) => measure(row.text, DIAGRAM_FONTS.member)),
  ];
  const width = Math.max(snapUp(Math.max(...widths) + CARD.padX * 2), CARD.minWidth, (cls.minWidth ?? 0) * GRID);

  const headerHeight = CARD.padTop + (stereotype ? CARD.stereoLine : 0) + CARD.nameLine + CARD.padBottom;
  const stereoY = CARD.padTop + 12;
  const nameY = CARD.padTop + (stereotype ? CARD.stereoLine : 0) + 16;

  const sections: CardLayout['sections'] = [];
  let y = headerHeight;
  const groups = cls.kind === 'enum' ? [constants, fields, methods].filter((g, i) => i === 0 || g.length > 0) : [fields, methods];
  for (const rows of groups) {
    const h = rows.length === 0 ? CARD.emptyComp : CARD.compPad * 2 + rows.length * CARD.memberLine;
    sections.push({ y, h, rows });
    y += h;
  }
  const height = snapUp(y);
  const last = sections[sections.length - 1];
  if (last) last.h += height - y;

  return {
    cls,
    rect: { x: cls.x * GRID, y: cls.y * GRID, w: width, h: height },
    stereotype,
    title,
    nameY,
    stereoY,
    sections,
  };
}

// ---------------------------------------------------------------------------------------------
// Edges
// ---------------------------------------------------------------------------------------------

export type MarkerKind = 'triangle' | 'diamondHollow' | 'diamondFilled' | 'arrowOpen';

export type Marker = { kind: MarkerKind; tip: Pt; dir: Pt }; // dir points from the line into the node

export type EdgeLabel = { text: string; at: Pt; anchor: 'start' | 'middle' | 'end'; halo: boolean };

export type TreeInfo = { tip: Pt; busY: number; drops: { relId: string; x: number; y: number }[] };

export type RoutedEdge = {
  id: string;
  relIds: string[];
  kind: UmlRelation['kind'];
  dashed: boolean;
  segments: Pt[][]; // each segment is drawn as its own polyline
  markers: Marker[];
  labels: EdgeLabel[];
  from: string;
  to: string;
  /** Present for a generalization set drawn as one trunk with several drops. */
  tree?: TreeInfo;
};

const MARKER_LENGTH: Record<MarkerKind, number> = { triangle: 12, diamondHollow: 16, diamondFilled: 16, arrowOpen: 0 };

function endMarkerFor(rel: UmlRelation): MarkerKind | null {
  switch (rel.kind) {
    case 'inheritance':
    case 'realization':
      return 'triangle';
    case 'dependency':
      return 'arrowOpen';
    default:
      return rel.navigable ? 'arrowOpen' : null;
  }
}

function startMarkerFor(rel: UmlRelation): MarkerKind | null {
  if (rel.kind === 'aggregation') return 'diamondHollow';
  if (rel.kind === 'composition') return 'diamondFilled';
  return null;
}

export function isDashed(kind: UmlRelation['kind']): boolean {
  return kind === 'dependency' || kind === 'realization';
}

/** Picks the facing sides of two cards: vertical when they are stacked, horizontal otherwise. */
export function chooseSides(a: Rect, b: Rect): [Side, Side] {
  const gapX = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
  const gapY = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  const ac = center(a);
  const bc = center(b);
  if (gapY > 0 && gapY >= gapX) return bc.y > ac.y ? ['bottom', 'top'] : ['top', 'bottom'];
  if (gapX > 0) return bc.x > ac.x ? ['right', 'left'] : ['left', 'right'];
  return bc.y > ac.y ? ['bottom', 'top'] : ['top', 'bottom'];
}

/** An orthogonal route between two sides: straight when the cards overlap, otherwise a Z or an L. */
export function routeBetween(a: Rect, fromSide: Side, b: Rect, toSide: Side): Pt[] {
  if (isVertical(fromSide) && isVertical(toSide)) {
    const lo = Math.max(a.x, b.x);
    const hi = Math.min(a.x + a.w, b.x + b.w);
    if (hi - lo >= GRID * 3) {
      const x = snap((lo + hi) / 2);
      return [
        { x, y: fromSide === 'bottom' ? a.y + a.h : a.y },
        { x, y: toSide === 'top' ? b.y : b.y + b.h },
      ];
    }
    const start = sidePoint(a, fromSide);
    const end = sidePoint(b, toSide);
    const midY = snap((start.y + end.y) / 2);
    return simplify([start, { x: start.x, y: midY }, { x: end.x, y: midY }, end]);
  }
  if (!isVertical(fromSide) && !isVertical(toSide)) {
    const lo = Math.max(a.y, b.y);
    const hi = Math.min(a.y + a.h, b.y + b.h);
    if (hi - lo >= GRID * 3) {
      const y = snap((lo + hi) / 2);
      return [
        { x: fromSide === 'right' ? a.x + a.w : a.x, y },
        { x: toSide === 'left' ? b.x : b.x + b.w, y },
      ];
    }
    const start = sidePoint(a, fromSide);
    const end = sidePoint(b, toSide);
    const midX = snap((start.x + end.x) / 2);
    return simplify([start, { x: midX, y: start.y }, { x: midX, y: end.y }, end]);
  }
  // One vertical side and one horizontal side: an L with a single bend.
  const start = sidePoint(a, fromSide);
  const end = sidePoint(b, toSide);
  const corner = isVertical(fromSide) ? { x: start.x, y: end.y } : { x: end.x, y: start.y };
  return simplify([start, corner, end]);
}

/**
 * Multiplicity sits beside the line end, on the side opposite the edge's name label: below a
 * horizontal line and left of a vertical one, so the two never collide.
 */
function multiplicityLabel(text: string, end: Pt, side: Side, inset: number): EdgeLabel {
  const out = outward(side);
  const along = { x: end.x + out.x * (inset + 6), y: end.y + out.y * (inset + 6) };
  if (isVertical(side)) {
    return { text, at: { x: along.x - 7, y: along.y + (side === 'bottom' ? 10 : -2) }, anchor: 'end', halo: false };
  }
  return { text, at: { x: along.x, y: along.y + 16 }, anchor: side === 'right' ? 'start' : 'end', halo: false };
}

function buildEdge(rel: UmlRelation, points: Pt[], fromSide: Side, toSide: Side): RoutedEdge {
  const startKind = startMarkerFor(rel);
  const endKind = endMarkerFor(rel);
  let line = points;
  const markers: Marker[] = [];
  const first = points[0] as Pt;
  const second = points[1] as Pt;
  const last = points[points.length - 1] as Pt;
  const beforeLast = points[points.length - 2] as Pt;
  if (startKind) {
    markers.push({ kind: startKind, tip: first, dir: direction(second, first) });
    line = trimStart(line, MARKER_LENGTH[startKind]);
  }
  if (endKind) {
    markers.push({ kind: endKind, tip: last, dir: direction(beforeLast, last) });
    line = trimEnd(line, MARKER_LENGTH[endKind]);
  }
  const labels: EdgeLabel[] = [];
  if (rel.fromMultiplicity) labels.push(multiplicityLabel(rel.fromMultiplicity, first, fromSide, startKind ? 16 : 0));
  if (rel.toMultiplicity) labels.push(multiplicityLabel(rel.toMultiplicity, last, toSide, endKind ? 12 : 0));
  if (rel.label) {
    const { pt, horizontal } = midLabel(points);
    labels.push({ text: rel.label, at: horizontal ? { x: pt.x, y: pt.y - 8 } : { x: pt.x + 8, y: pt.y + 4 }, anchor: horizontal ? 'middle' : 'start', halo: true });
  }
  return {
    id: rel.id,
    relIds: [rel.id],
    kind: rel.kind,
    dashed: isDashed(rel.kind),
    segments: [line],
    markers,
    labels,
    from: rel.from,
    to: rel.to,
  };
}

function midLabel(points: Pt[]): { pt: Pt; horizontal: boolean } {
  let best = -1;
  let result = { pt: points[0] as Pt, horizontal: true };
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1] as Pt;
    const b = points[i] as Pt;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len > best) {
      best = len;
      result = { pt: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, horizontal: Math.abs(a.y - b.y) < 0.5 };
    }
  }
  return result;
}

/**
 * Several children realizing or extending the same parent from below share one trunk and one
 * hollow triangle, the usual way to draw a generalization set.
 */
function buildTree(rels: UmlRelation[], cards: Map<string, CardLayout>): RoutedEdge | null {
  const parent = cards.get(rels[0]?.to ?? '');
  if (!parent || rels.length < 2) return null;
  const children = rels.map((r) => cards.get(r.from)).filter((c): c is CardLayout => Boolean(c));
  if (children.length !== rels.length) return null;
  const parentBottom = parent.rect.y + parent.rect.h;
  const below = children.every((c) => c.rect.y >= parentBottom + GRID * 4);
  if (!below) return null;

  const kind = rels[0]?.kind ?? 'realization';
  const tip = sidePoint(parent.rect, 'bottom');
  const childTop = Math.min(...children.map((c) => c.rect.y));
  const busY = snap(parentBottom + (childTop - parentBottom) / 2);
  const xs = children.map((c) => center(c.rect).x);
  const minX = Math.min(...xs, tip.x);
  const maxX = Math.max(...xs, tip.x);
  const segments: Pt[][] = [
    [{ x: tip.x, y: tip.y + MARKER_LENGTH.triangle }, { x: tip.x, y: busY }],
    [{ x: minX, y: busY }, { x: maxX, y: busY }],
    ...children.map((c) => [
      { x: center(c.rect).x, y: busY },
      { x: center(c.rect).x, y: c.rect.y },
    ]),
  ];
  return {
    id: `tree:${parent.cls.id}:${kind}`,
    relIds: rels.map((r) => r.id),
    kind,
    dashed: isDashed(kind),
    segments,
    markers: [{ kind: 'triangle', tip, dir: { x: 0, y: -1 } }],
    labels: [],
    from: rels.map((r) => r.from).join(','),
    to: parent.cls.id,
    tree: {
      tip,
      busY,
      drops: rels.map((r, i) => {
        const child = children[i] as CardLayout;
        return { relId: r.id, x: center(child.rect).x, y: child.rect.y };
      }),
    },
  };
}

/** Spreads endpoints that land on the same point of the same side, so arrows never stack. */
function spreadPorts(edges: { rel: UmlRelation; fromSide: Side; toSide: Side; points: Pt[] }[], cards: Map<string, CardLayout>) {
  const seen = new Map<string, number>();
  for (const edge of edges) {
    for (const end of ['from', 'to'] as const) {
      const nodeId = end === 'from' ? edge.rel.from : edge.rel.to;
      const side = end === 'from' ? edge.fromSide : edge.toSide;
      const point = end === 'from' ? edge.points[0] : edge.points[edge.points.length - 1];
      const card = cards.get(nodeId);
      if (!point || !card) continue;
      const key = `${nodeId}|${side}|${Math.round(point.x)}|${Math.round(point.y)}`;
      const count = seen.get(key) ?? 0;
      seen.set(key, count + 1);
      if (count === 0) continue;
      const shift = (count % 2 === 1 ? 1 : -1) * Math.ceil(count / 2) * GRID * 2;
      const a = card.rect;
      const b = cards.get(end === 'from' ? edge.rel.to : edge.rel.from)?.rect;
      if (!b) continue;
      const fromRect = end === 'from' ? a : b;
      const toRect = end === 'from' ? b : a;
      const moved = routeBetween(
        shiftRect(fromRect, end === 'from' ? side : edge.fromSide, end === 'from' ? shift : 0),
        edge.fromSide,
        shiftRect(toRect, end === 'to' ? side : edge.toSide, end === 'to' ? shift : 0),
        edge.toSide,
      );
      edge.points = moved;
    }
  }
}

/** A zero-size trick: shrinking a rect toward one side's offset point moves its port. */
function shiftRect(r: Rect, side: Side, shift: number): Rect {
  if (shift === 0) return r;
  return isVertical(side) ? { ...r, x: r.x + shift } : { ...r, y: r.y + shift };
}

export type UmlLayout = {
  cards: CardLayout[];
  edges: RoutedEdge[];
  bounds: Rect;
};

/**
 * The room a straight horizontal arrow between two cards needs for its labels: the name centered
 * above the line, and each multiplicity just outside its card below the line.
 */
function labelRoom(rel: UmlRelation, measure: Measure): number {
  const name = rel.label ? measure(rel.label, DIAGRAM_FONTS.label) + 8 + 2 * GRID : 0;
  const mult = (text: string | undefined, marker: number) => (text ? measure(text, DIAGRAM_FONTS.label) + marker + 6 : 0);
  const ends = rel.fromMultiplicity || rel.toMultiplicity ? mult(rel.fromMultiplicity, 16) + mult(rel.toMultiplicity, 12) + GRID : 0;
  return Math.max(name, ends);
}

/**
 * Authors place cards for UML style, but Java-style members are longer, so cards grow wider, and a
 * label can need more room than the gap an author left. This pushes each later column right just
 * enough that every gap between cards that share rows survives the wider cards and fits the labels
 * of the arrow between them. A column that needs nothing stays where the author put it, and
 * columns move together, keeping cards aligned as drawn.
 */
function spreadColumns(cards: CardLayout[], umlCards: CardLayout[], relations: UmlRelation[], measure: Measure): CardLayout[] {
  const room = new Map<string, number>();
  for (const rel of relations) {
    const horizontal = !(rel.fromSide && isVertical(rel.fromSide)) && !(rel.toSide && isVertical(rel.toSide));
    const tree = (rel.kind === 'inheritance' || rel.kind === 'realization') && !rel.fromSide && !rel.toSide;
    if (!horizontal || tree) continue;
    for (const key of [`${rel.from}|${rel.to}`, `${rel.to}|${rel.from}`]) room.set(key, Math.max(room.get(key) ?? 0, labelRoom(rel, measure)));
  }
  const columns = [...new Set(cards.map((c) => c.rect.x))].sort((a, b) => a - b);
  const shift = new Map<number, number>();
  let carried = 0;
  for (const x of columns) {
    let need = carried;
    cards.forEach((b) => {
      if (b.rect.x !== x) return;
      cards.forEach((a, j) => {
        if (a.rect.x >= x) return;
        const sharesRows = a.rect.y < b.rect.y + b.rect.h && b.rect.y < a.rect.y + a.rect.h;
        if (!sharesRows) return;
        const uml = umlCards[j]!.rect;
        const gap = Math.max(GRID, x - (uml.x + uml.w), room.get(`${a.cls.id}|${b.cls.id}`) ?? 0);
        need = Math.max(need, a.rect.x + (shift.get(a.rect.x) ?? 0) + a.rect.w + gap - x);
      });
    });
    shift.set(x, need);
    carried = need;
  }
  return cards.map((c) => ({ ...c, rect: { ...c.rect, x: c.rect.x + (shift.get(c.rect.x) ?? 0) } }));
}

/**
 * The vertical counterpart: a card stacked under another in the same column keeps at least a grid
 * unit of space, so cards an author spaced a little too tightly never touch. Rows move together.
 */
function spreadRows(cards: CardLayout[]): CardLayout[] {
  const rows = [...new Set(cards.map((c) => c.rect.y))].sort((a, b) => a - b);
  const shift = new Map<number, number>();
  let carried = 0;
  for (const y of rows) {
    let need = carried;
    cards.forEach((b) => {
      if (b.rect.y !== y) return;
      cards.forEach((a) => {
        if (a.rect.y >= y) return;
        const sharesColumns = a.rect.x < b.rect.x + b.rect.w && b.rect.x < a.rect.x + a.rect.w;
        if (!sharesColumns) return;
        const gap = Math.max(GRID, y - (a.rect.y + a.rect.h));
        need = Math.max(need, a.rect.y + (shift.get(a.rect.y) ?? 0) + a.rect.h + gap - y);
      });
    });
    shift.set(y, need);
    carried = need;
  }
  return cards.map((c) => ({ ...c, rect: { ...c.rect, y: c.rect.y + (shift.get(c.rect.y) ?? 0) } }));
}

/** The box a label covers, as the panel draws it with its halo. */
function labelBox(label: EdgeLabel, measure: Measure): Rect {
  const w = measure(label.text, DIAGRAM_FONTS.label) + 8;
  const x = label.anchor === 'middle' ? label.at.x - w / 2 : label.anchor === 'end' ? label.at.x - w + 4 : label.at.x - 4;
  return { x, y: label.at.y - 12, w, h: 16 };
}

/**
 * A name label sits right of a vertical line or above a horizontal one. When a card is in the way,
 * it moves to the other side of the line if that side is clear.
 */
function placeLabels(edges: RoutedEdge[], cards: CardLayout[], measure: Measure): RoutedEdge[] {
  const blocked = (label: EdgeLabel) => {
    const box = labelBox(label, measure);
    return cards.some((c) => box.x + 1 < c.rect.x + c.rect.w && c.rect.x < box.x + box.w - 1 && box.y + 1 < c.rect.y + c.rect.h && c.rect.y < box.y + box.h - 1);
  };
  return edges.map((edge) => ({
    ...edge,
    labels: edge.labels.map((label) => {
      if (!label.halo || !blocked(label)) return label;
      const flipped: EdgeLabel =
        label.anchor === 'start' ? { ...label, anchor: 'end', at: { x: label.at.x - 16, y: label.at.y } } : { ...label, at: { x: label.at.x, y: label.at.y + 22 } };
      return blocked(flipped) ? label : flipped;
    }),
  }));
}

export function layoutDiagram(diagram: UmlDiagram, style: MemberStyle, measure: Measure): UmlLayout {
  const laidOut = diagram.classes.map((cls) => layoutCard(cls, style, measure));
  const umlCards = style === 'uml' ? laidOut : diagram.classes.map((cls) => layoutCard(cls, 'uml', measure));
  const cards = spreadRows(spreadColumns(laidOut, umlCards, diagram.relations, measure));
  const byId = new Map(cards.map((c) => [c.cls.id, c]));

  const edges: RoutedEdge[] = [];
  const grouped = new Set<string>();
  const generalizations = new Map<string, UmlRelation[]>();
  for (const rel of diagram.relations) {
    if ((rel.kind === 'realization' || rel.kind === 'inheritance') && !rel.fromSide && !rel.toSide) {
      const key = `${rel.to}|${rel.kind}`;
      generalizations.set(key, [...(generalizations.get(key) ?? []), rel]);
    }
  }
  for (const rels of generalizations.values()) {
    const tree = buildTree(rels, byId);
    if (tree) {
      edges.push(tree);
      rels.forEach((r) => grouped.add(r.id));
    }
  }

  const singles: { rel: UmlRelation; fromSide: Side; toSide: Side; points: Pt[] }[] = [];
  for (const rel of diagram.relations) {
    if (grouped.has(rel.id)) continue;
    const a = byId.get(rel.from);
    const b = byId.get(rel.to);
    if (!a || !b) continue;
    const [autoFrom, autoTo] = chooseSides(a.rect, b.rect);
    const fromSide = rel.fromSide ?? autoFrom;
    const toSide = rel.toSide ?? autoTo;
    singles.push({ rel, fromSide, toSide, points: routeBetween(a.rect, fromSide, b.rect, toSide) });
  }
  spreadPorts(singles, byId);
  for (const s of singles) edges.push(buildEdge(s.rel, s.points, s.fromSide, s.toSide));
  const placed = placeLabels(edges, cards, measure);

  const labelRects: Rect[] = placed.flatMap((e) =>
    e.labels.map((l) => ({ x: l.at.x - (l.anchor === 'middle' ? 40 : l.anchor === 'end' ? 80 : 0), y: l.at.y - 14, w: 80, h: 18 })),
  );
  const bounds = boundsOf([...cards.map((c) => c.rect), ...labelRects]);
  return { cards, edges: placed, bounds };
}

/**
 * What a reader would see as broken in a laid-out diagram: cards on top of each other, a label
 * hidden under a card, or an arrow running across a card it doesn't connect. The content tests run
 * this on every class diagram in both member styles.
 */
export function layoutIssues(layout: UmlLayout, measure: Measure): string[] {
  const issues: string[] = [];
  const inset = (r: Rect, d: number): Rect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });
  const meets = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const { cards, edges } = layout;
  cards.forEach((a, i) =>
    cards.slice(i + 1).forEach((b) => {
      if (meets(inset(a.rect, 1), inset(b.rect, 1))) issues.push(`${a.title} overlaps ${b.title}`);
    }),
  );
  for (const edge of edges) {
    for (const label of edge.labels) {
      const box = labelBox(label, measure);
      for (const card of cards) if (meets(inset(box, 1), card.rect)) issues.push(`the label "${label.text}" is under ${card.title}`);
    }
    for (const segment of edge.segments) {
      for (let k = 0; k + 1 < segment.length; k++) {
        const a = segment[k]!;
        const b = segment[k + 1]!;
        const box = { x: Math.min(a.x, b.x) - 0.5, y: Math.min(a.y, b.y) - 0.5, w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 };
        for (const card of cards) if (meets(box, inset(card.rect, 3))) issues.push(`the arrow ${edge.id} crosses ${card.title}`);
      }
    }
  }
  return [...new Set(issues)];
}

/** Bounds of only the cards and edge labels in `ids`, for a panel sized to one stage. */
export function boundsFor(layout: UmlLayout, ids: Set<string> | null): Rect {
  if (!ids) return layout.bounds;
  const cards = layout.cards.filter((c) => ids.has(c.cls.id)).map((c) => c.rect);
  const labels = layout.edges
    .filter((e) => e.relIds.some((id) => ids.has(id)))
    .flatMap((e) => e.labels.map((l) => ({ x: l.at.x - (l.anchor === 'middle' ? 40 : l.anchor === 'end' ? 80 : 0), y: l.at.y - 14, w: 80, h: 18 })));
  return cards.length > 0 ? boundsOf([...cards, ...labels]) : layout.bounds;
}

/** Ids visible at a stage: everything added up to and including that stage. */
export function visibleAtStage(diagram: UmlDiagram, stage: number | undefined): Set<string> | null {
  if (!diagram.stages || diagram.stages.length === 0 || stage === undefined) return null;
  const ids = new Set<string>();
  diagram.stages.slice(0, stage + 1).forEach((s) => s.add.forEach((id) => ids.add(id)));
  return ids;
}
