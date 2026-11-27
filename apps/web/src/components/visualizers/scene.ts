/**
 * Pattern scenes, the pure half of the pattern animation player: card sizes, the state at a step,
 * link and signal geometry, timing, validation and the text description. The content tests run the
 * same code the browser draws with, so a scene that passes its checks lays out the same everywhere.
 */
import type { ConcurrencySceneId, PatternAnimationId, PatternScenePreset, SceneLink, SceneNodeKind, SceneSignal, SceneStep } from '@content/types';
import { estimateTextWidth } from '@/components/diagram/measure';
import { GRID, boundsOf, center, labelAnchor, snapUp, type Pt, type Rect } from '@/components/diagram/geometry';

export const SCENE_FONTS = {
  label: '600 16px "Barlow Semi Condensed"',
  line: '400 12px "Atkinson Hyperlegible Mono"',
  item: '400 13px "Atkinson Hyperlegible Mono"',
  region: '700 12px "Atkinson Hyperlegible Next"',
  pointer: '700 12px "Atkinson Hyperlegible Mono"',
  note: '400 12px "Atkinson Hyperlegible Next"',
  badge: '400 12px "Atkinson Hyperlegible Mono"',
  signal: '400 12px "Atkinson Hyperlegible Next"',
  code: '400 13px "Atkinson Hyperlegible Mono"',
} as const;

/** The pattern animations spec section 10 names (Strategy's is its own component), in curriculum order. */
export const PATTERN_ANIMATIONS: { id: PatternAnimationId; title: string; summary: string; lessonId: string | null }[] = [
  { id: 'singleton-race', title: 'Singleton: two threads racing', summary: 'Two threads run a lazy getInstance() at the same moment: unguarded they can make two instances, guarded they share one.', lessonId: 'singleton' },
  { id: 'builder-assembly', title: 'Builder assembly', summary: 'A builder collects parts one call at a time, then build() checks them and hands back one finished object.', lessonId: 'builder' },
  { id: 'adapter-convert', title: 'Adapter conversion', summary: 'A call in the shape your code expects is translated for an incompatible interface, and the answer is translated back.', lessonId: 'adapter' },
  { id: 'decorator-layers', title: 'Decorator layers', summary: 'Layers wrap a core object; a call passes inward through each one, and the price adds up on the way back out.', lessonId: 'decorator' },
  { id: 'proxy-cache', title: 'Proxy interception', summary: 'A proxy stands in front of a slow service: a cache miss goes through to it, a cache hit comes straight back.', lessonId: 'proxy' },
  { id: 'composite-recursion', title: 'Composite recursion', summary: 'One call on a group recurses through every child, and the totals add up on the way back.', lessonId: 'composite' },
  { id: 'flyweight-sharing', title: 'Flyweight sharing', summary: 'Many small objects share a few heavy ones instead of each carrying its own copy.', lessonId: 'flyweight' },
  { id: 'observer-broadcast', title: 'Observer broadcasting', summary: 'A subject tells every subscriber about a change without knowing what any of them does with it.', lessonId: 'observer' },
  { id: 'command-undo', title: 'Command queue and undo', summary: 'Requests become objects that wait in a queue, run, and land on an undo stack that can reverse them.', lessonId: 'command' },
  { id: 'state-transitions', title: 'State transitions', summary: 'An object hands each request to its current state object, and the state decides what happens and which state comes next.', lessonId: 'state' },
  { id: 'template-skeleton', title: 'Template Method skeleton', summary: 'A fixed sequence of steps always runs in the same order; subclasses fill in the highlighted steps and hooks.', lessonId: 'template-method' },
  { id: 'chain-pass', title: 'Chain of Responsibility', summary: 'A request passes along a chain of handlers until one of them takes it.', lessonId: 'chain-of-responsibility' },
  { id: 'iterator-cursor', title: 'Iterator cursor', summary: 'A cursor walks a collection one element at a time without showing how the elements are stored.', lessonId: 'iterator' },
  { id: 'mediator-hub', title: 'Mediator hub', summary: 'Objects send messages through one hub instead of holding references to each other.', lessonId: 'mediator' },
  { id: 'memento-timeline', title: 'Memento timeline', summary: 'Snapshots of an object are saved along a timeline and restored without exposing its fields.', lessonId: 'memento' },
  { id: 'visitor-dispatch', title: 'Visitor double dispatch', summary: 'accept() picks the element type, then visit() picks the operation: two calls, two choices.', lessonId: 'visitor' },
  { id: 'object-scene', title: 'Objects at work', summary: 'The objects of a pattern collaborating at run time, one call at a time.', lessonId: null },
];

/** The concurrency animations of spec section 10 that suit the scene player (Module 9). */
export const CONCURRENCY_SCENES: { id: ConcurrencySceneId; title: string; summary: string; lessonId: string }[] = [
  { id: 'thread-pool', title: 'Thread pool', summary: 'Tasks wait in a queue, and a fixed team of worker threads takes them one at a time.', lessonId: 'threads-executors' },
  { id: 'cas-retry', title: 'Compare-and-set retry', summary: 'Two threads read the same value; one compare-and-set wins, the other sees the change and retries.', lessonId: 'atomics-cas' },
  { id: 'producer-consumer', title: 'Producer–consumer belt', summary: 'A producer fills a bounded queue and a consumer empties it; each one waits when the queue is full or empty.', lessonId: 'producer-consumer' },
  { id: 'deadlock-cycle', title: 'Deadlock cycle', summary: 'Each thread holds one lock and waits for the other: a cycle that never breaks on its own.', lessonId: 'deadlock' },
];

const SCENE_IDS = new Set<string>([...PATTERN_ANIMATIONS, ...CONCURRENCY_SCENES].map((a) => a.id));

export function isSceneId(id: string): id is PatternAnimationId | ConcurrencySceneId {
  return SCENE_IDS.has(id);
}

export type ResolvedNode = { id: string; kind: SceneNodeKind; label: string; lines: string[]; ghost: boolean; box: Rect };
export type SceneState = { visible: Set<string>; nodes: Map<string, ResolvedNode>; step: SceneStep };

export const isRegion = (kind: SceneNodeKind): boolean => kind === 'frame' || kind === 'lane';

/** Height of a region's label band: cards inside a frame or lane start at least this far below its top. */
export const REGION_LABEL = 24;
/** Room above the drawing for the line of code, when any step has one. */
export const CODE_BAND = 40;
const PAD = 16;
const MAX_W = 880;
const MAX_H = 640;
const KINDS: SceneNodeKind[] = ['object', 'item', 'frame', 'lane', 'pointer', 'note'];

const width = (text: string, font: string): number => estimateTextWidth(text, font);

function textWidth(kind: SceneNodeKind, label: string, lines: string[]): number {
  switch (kind) {
    case 'object':
      return Math.max(width(label, SCENE_FONTS.label), ...lines.map((l) => width(l, SCENE_FONTS.line))) + 24;
    case 'item':
      return Math.max(width(label, SCENE_FONTS.item), ...lines.map((l) => width(l, SCENE_FONTS.line))) + 20;
    case 'pointer':
      return width(label, SCENE_FONTS.pointer) + 16;
    case 'note':
      return Math.max(width(label, SCENE_FONTS.note), ...lines.map((l) => width(l, SCENE_FONTS.note)));
    case 'frame':
    case 'lane':
      return width(label, SCENE_FONTS.region) + 24;
  }
}

function naturalHeight(kind: SceneNodeKind, lines: string[]): number {
  switch (kind) {
    case 'object':
      return lines.length ? snapUp(36 + 18 * lines.length) : 40;
    case 'item':
      return lines.length ? snapUp(28 + 16 * lines.length) : 32;
    case 'pointer':
      return 24;
    case 'note':
      return snapUp(18 * (1 + lines.length));
    case 'frame':
    case 'lane':
      return 80;
  }
}

/** A node's size in pixels. Cards and notes fit their text unless w or h is given. */
export function nodeSize(kind: SceneNodeKind, label: string, lines: string[], w?: number, h?: number): { w: number; h: number } {
  const minimum = kind === 'object' ? 96 : kind === 'item' ? 48 : kind === 'pointer' ? 32 : 0;
  const natural = isRegion(kind) ? 160 : Math.max(snapUp(textWidth(kind, label, lines)), minimum);
  return { w: w !== undefined ? w * GRID : natural, h: kind === 'pointer' ? 24 : h !== undefined ? h * GRID : naturalHeight(kind, lines) };
}

/** Everything a step adds is hidden before it; everything else is on the panel from the start. */
export function sceneAt(preset: PatternScenePreset, index: number): SceneState {
  const later = new Set(preset.steps.flatMap((s) => s.add ?? []));
  const visible = new Set([...preset.nodes.map((n) => n.id), ...(preset.links ?? []).map((l) => l.id)].filter((id) => !later.has(id)));
  const current = new Map(preset.nodes.map((n) => [n.id, { label: n.label, lines: n.lines ?? [], x: n.x, y: n.y, ghost: n.ghost ?? false }]));
  const last = Math.max(0, Math.min(index, preset.steps.length - 1));
  for (let i = 0; i <= last; i += 1) {
    const step = preset.steps[i];
    if (!step) break;
    step.add?.forEach((id) => visible.add(id));
    step.remove?.forEach((id) => visible.delete(id));
    for (const [id, u] of Object.entries(step.update ?? {})) {
      const node = current.get(id);
      if (node) current.set(id, { label: u.label ?? node.label, lines: u.lines ?? node.lines, x: u.x ?? node.x, y: u.y ?? node.y, ghost: u.ghost ?? node.ghost });
    }
  }
  const nodes = new Map<string, ResolvedNode>();
  for (const n of preset.nodes) {
    const c = current.get(n.id);
    if (!c) continue;
    const kind = n.kind ?? 'object';
    const size = nodeSize(kind, c.label, c.lines, n.w, n.h);
    nodes.set(n.id, { id: n.id, kind, label: c.label, lines: c.lines, ghost: c.ghost, box: { x: c.x * GRID, y: c.y * GRID, w: size.w, h: size.h } });
  }
  return { visible, nodes, step: preset.steps[last] ?? { caption: '' } };
}

// ---------------------------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------------------------

export function contains(outer: Rect, inner: Rect): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

/** True when two rectangles share area; touching edges do not count. */
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Where the line from a rectangle's center toward a point leaves the rectangle. */
export function borderPoint(r: Rect, toward: Pt): Pt {
  const c = center(r);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return c;
  const sx = Math.abs(dx) > 1e-6 ? r.w / 2 / Math.abs(dx) : Number.POSITIVE_INFINITY;
  const sy = Math.abs(dy) > 1e-6 ? r.h / 2 / Math.abs(dy) : Number.POSITIVE_INFINITY;
  const s = Math.min(sx, sy);
  return { x: c.x + dx * s, y: c.y + dy * s };
}

/** A straight hop between two nodes; into or out of a containing region it runs between their label corners. */
function hop(a: Rect, b: Rect): Pt[] {
  if (contains(a, b) || contains(b, a)) return [{ x: a.x + 12, y: a.y + 12 }, { x: b.x + 12, y: b.y + 12 }];
  return [borderPoint(a, center(b)), borderPoint(b, center(a))];
}

export function linkPoints(link: SceneLink, state: SceneState): Pt[] {
  const from = state.nodes.get(link.from)?.box;
  const to = state.nodes.get(link.to)?.box;
  if (!from || !to) return [];
  const via = (link.via ?? []).map(([x, y]) => ({ x: x * GRID, y: y * GRID }));
  const first = via[0];
  const last = via[via.length - 1];
  if (!first || !last) return hop(from, to);
  return [borderPoint(from, first), ...via, borderPoint(to, last)];
}

/** The route of a signal: each hop follows the link between its two nodes when one is shown. */
export function signalPoints(signal: SceneSignal, state: SceneState, links: SceneLink[]): Pt[] {
  const points: Pt[] = [];
  for (let i = 1; i < signal.path.length; i += 1) {
    const a = signal.path[i - 1] as string;
    const b = signal.path[i] as string;
    const forward = links.find((l) => state.visible.has(l.id) && l.from === a && l.to === b);
    const backward = forward ? undefined : links.find((l) => state.visible.has(l.id) && l.from === b && l.to === a);
    let segment: Pt[] = [];
    if (forward) segment = linkPoints(forward, state);
    else if (backward) segment = [...linkPoints(backward, state)].reverse();
    else {
      const ra = state.nodes.get(a)?.box;
      const rb = state.nodes.get(b)?.box;
      if (ra && rb) segment = hop(ra, rb);
    }
    for (const p of segment) {
      const prev = points[points.length - 1];
      if (!prev || Math.abs(prev.x - p.x) > 0.5 || Math.abs(prev.y - p.y) > 0.5) points.push(p);
    }
  }
  return points;
}

export const HOP_SECONDS = 0.5;

export function signalDuration(signal: SceneSignal): number {
  return Math.max(0.6, HOP_SECONDS * (signal.path.length - 1));
}

/** When each signal starts: waves run in order, and a wave waits for the slowest signal before it. */
export function waveDelays(signals: SceneSignal[]): number[] {
  const waves = [...new Set(signals.map((s) => s.wave ?? 0))].sort((a, b) => a - b);
  const start = new Map<number, number>();
  let t = 0;
  for (const w of waves) {
    start.set(w, t);
    t += Math.max(...signals.filter((s) => (s.wave ?? 0) === w).map(signalDuration)) + 0.15;
  }
  return signals.map((s) => start.get(s.wave ?? 0) ?? 0);
}

/** A badge sits above a card's top-right corner, or inside a region's top-right corner. */
export function badgeRect(node: ResolvedNode, text: string): Rect {
  const w = Math.ceil(width(text, SCENE_FONTS.badge) + 16);
  const h = 22;
  if (isRegion(node.kind)) return { x: node.box.x + node.box.w - w - 8, y: node.box.y + 6, w, h };
  return { x: node.box.x + node.box.w - w, y: node.box.y - h - 6, w, h };
}

/** The band a frame's or lane's label occupies at its top left. */
export function regionLabelRect(node: ResolvedNode): Rect {
  return { x: node.box.x + 4, y: node.box.y + 2, w: Math.ceil(width(node.label, SCENE_FONTS.region) + 16), h: 20 };
}

/** Everything a label must not cover at this step: cards and the labels of frames and lanes. */
function obstacles(state: SceneState): Rect[] {
  const visible = [...state.nodes.values()].filter((n) => state.visible.has(n.id));
  return visible.map((n) => (isRegion(n.kind) ? regionLabelRect(n) : n.box));
}

/**
 * Where a signal's label goes: the first spot around its path that covers no card, region label,
 * badge or label placed before it. Returns `clear: false` (and the first spot) when every spot is taken.
 */
export function signalLabelRect(points: Pt[], text: string, state: SceneState, taken: Rect[]): { rect: Rect; clear: boolean } {
  const w = Math.ceil(width(text, SCENE_FONTS.signal) + 10);
  const h = 17;
  const { pt } = labelAnchor(points);
  const start = points[0] ?? pt;
  const spots: Rect[] = [
    { x: pt.x - w / 2, y: pt.y - h - 6, w, h },
    { x: pt.x - w / 2, y: pt.y + 6, w, h },
    { x: start.x + 6, y: start.y - h - 6, w, h },
    { x: start.x + 6, y: start.y + 6, w, h },
    { x: pt.x + 10, y: pt.y - h / 2, w, h },
    { x: pt.x - w - 10, y: pt.y - h / 2, w, h },
  ];
  const blocked = [...obstacles(state), ...taken];
  const free = spots.find((s) => !blocked.some((b) => overlaps(s, b)));
  return { rect: free ?? (spots[0] as Rect), clear: free !== undefined };
}

/** Badges first, then each labeled signal in order, so labels never land on each other. */
export function stepLabels(preset: PatternScenePreset, index: number): { signal: number; rect: Rect; clear: boolean }[] {
  const state = sceneAt(preset, index);
  const step = state.step;
  const taken: Rect[] = Object.entries(step.badges ?? {}).flatMap(([id, text]) => {
    const node = state.nodes.get(id);
    return node ? [badgeRect(node, text)] : [];
  });
  const placed: { signal: number; rect: Rect; clear: boolean }[] = [];
  (step.signals ?? []).forEach((s, i) => {
    if (!s.label) return;
    const spot = signalLabelRect(signalPoints(s, state, preset.links ?? []), s.label, state, taken);
    taken.push(spot.rect);
    placed.push({ signal: i, ...spot });
  });
  return placed;
}

/** The view box that holds every step: all nodes and badges, a margin, and the code band. */
export function sceneExtents(preset: PatternScenePreset): Rect {
  const rects: Rect[] = [];
  preset.steps.forEach((step, i) => {
    const state = sceneAt(preset, i);
    for (const id of state.visible) {
      const n = state.nodes.get(id);
      if (n) rects.push(n.kind === 'pointer' ? { ...n.box, h: n.box.h + 6 } : n.box);
    }
    for (const [id, text] of Object.entries(step.badges ?? {})) {
      const n = state.nodes.get(id);
      if (n) rects.push(badgeRect(n, text));
    }
    for (const label of stepLabels(preset, i)) rects.push(label.rect);
  });
  const b = boundsOf(rects);
  const x = Math.floor((b.x - PAD) / GRID) * GRID;
  const y = Math.floor((b.y - PAD) / GRID) * GRID - (preset.steps.some((s) => s.code) ? CODE_BAND : 0);
  return { x, y, w: Math.ceil((b.x + b.w + PAD - x) / GRID) * GRID, h: Math.ceil((b.y + b.h + PAD - y) / GRID) * GRID };
}

// ---------------------------------------------------------------------------------------------
// Validation and description
// ---------------------------------------------------------------------------------------------

function sentences(text: string): number {
  return (text.trim().match(/[.?!](?=\s|$)/g) ?? []).length;
}

const isGridValue = (v: number): boolean => Number.isInteger(v) && v >= 0;

/** Everything that would make a scene draw wrongly, as plain-English problems; empty when it is fine. */
export function checkScene(preset: PatternScenePreset): string[] {
  const problems: string[] = [];
  const say = (p: string) => problems.push(p);
  const links = preset.links ?? [];
  if (!preset.title?.trim()) say('the scene needs a title');
  if (preset.steps.length < 3 || preset.steps.length > 12) say(`a scene has 3 to 12 steps; this one has ${preset.steps.length}`);

  const ids = new Set<string>();
  const nodeIds = new Set(preset.nodes.map((n) => n.id));
  for (const id of [...preset.nodes.map((n) => n.id), ...links.map((l) => l.id)]) {
    if (!id) say('every node and link needs an id');
    if (ids.has(id)) say(`the id "${id}" is used twice`);
    ids.add(id);
  }
  for (const n of preset.nodes) {
    const kind = n.kind ?? 'object';
    if (!KINDS.includes(kind)) say(`node "${n.id}" has an unknown kind "${kind}"`);
    if (!n.label?.trim()) say(`node "${n.id}" needs a label`);
    for (const [name, v] of [['x', n.x], ['y', n.y], ['w', n.w], ['h', n.h]] as const) {
      if (v !== undefined && !isGridValue(v)) say(`node "${n.id}": ${name} must be a whole number of grid units`);
    }
    if (isRegion(kind) && (n.w === undefined || n.h === undefined)) say(`node "${n.id}" is a ${kind}, so it needs w and h`);
    if ((isRegion(kind) || kind === 'pointer') && n.lines?.length) say(`node "${n.id}" is a ${kind}, which shows only its label; put the text in the label or in a note`);
    if (n.w !== undefined && kind !== 'note' && textWidth(kind, n.label, n.lines ?? []) > n.w * GRID) {
      say(`node "${n.id}" is ${n.w} units wide, but its text needs ${Math.ceil(textWidth(kind, n.label, n.lines ?? []) / GRID)}`);
    }
    if (n.h !== undefined && (kind === 'object' || kind === 'item') && naturalHeight(kind, n.lines ?? []) > n.h * GRID) {
      say(`node "${n.id}" is ${n.h} units tall, but its lines need ${naturalHeight(kind, n.lines ?? []) / GRID}`);
    }
  }
  for (const l of links) {
    if (!nodeIds.has(l.from)) say(`link "${l.id}" starts at an unknown node "${l.from}"`);
    if (!nodeIds.has(l.to)) say(`link "${l.id}" ends at an unknown node "${l.to}"`);
    if (l.from === l.to) say(`link "${l.id}" joins a node to itself`);
    if ((l.via ?? []).some((p) => !p.every(isGridValue))) say(`link "${l.id}" bends through a point that is not on the grid`);
  }
  preset.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    if (!step.caption?.trim()) say(`${at} needs a caption`);
    else if (sentences(step.caption) > 3) say(`${at}: keep the caption to three sentences`);
    if (step.code && step.code.length > 72) say(`${at}: the code line is longer than 72 characters`);
    for (const id of [...(step.add ?? []), ...(step.remove ?? []), ...(step.focus ?? [])]) if (!ids.has(id)) say(`${at} names an unknown id "${id}"`);
    for (const id of [...Object.keys(step.update ?? {}), ...Object.keys(step.badges ?? {})]) if (!nodeIds.has(id)) say(`${at} names an unknown node "${id}"`);
    for (const [id, text] of Object.entries(step.badges ?? {})) if (text.length > 28) say(`${at}: the badge on "${id}" is longer than 28 characters`);
    for (const [id, u] of Object.entries(step.update ?? {})) {
      if ((u.x !== undefined && !isGridValue(u.x)) || (u.y !== undefined && !isGridValue(u.y))) say(`${at}: "${id}" moves to a point that is not on the grid`);
    }
    (step.signals ?? []).forEach((s, j) => {
      const which = `${at}, signal ${j + 1}`;
      if (s.path.length < 2) say(`${which}: a path needs at least two nodes`);
      s.path.forEach((id, k) => {
        if (!nodeIds.has(id)) say(`${which} passes an unknown node "${id}"`);
        if (k > 0 && s.path[k - 1] === id) say(`${which} names "${id}" twice in a row`);
      });
      if (s.label && s.label.length > 40) say(`${which}: the label is longer than 40 characters`);
      if (s.wave !== undefined && !isGridValue(s.wave)) say(`${which}: wave must be a whole number`);
    });
    const changes = (step.add?.length ?? 0) + (step.remove?.length ?? 0) + Object.keys(step.update ?? {}).length + (step.focus?.length ?? 0) + Object.keys(step.badges ?? {}).length + (step.signals?.length ?? 0);
    if (changes === 0) say(`${at} changes nothing on the panel`);
  });
  // The layout checks below rely on every reference being valid.
  if (problems.length > 0) return [...new Set(problems)];

  preset.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    const state = sceneAt(preset, i);
    const shown = (id: string) => state.visible.has(id);
    const box = (id: string) => (state.nodes.get(id) as ResolvedNode).box;
    for (const l of links) {
      if (!shown(l.id)) continue;
      if (!shown(l.from) || !shown(l.to)) say(`${at}: link "${l.id}" is shown, but one of its ends is hidden`);
      else if (contains(box(l.from), box(l.to)) || contains(box(l.to), box(l.from))) say(`link "${l.id}" joins a region to something inside it; nesting already shows that`);
    }
    for (const s of step.signals ?? []) for (const id of s.path) if (!shown(id)) say(`${at}: a signal passes "${id}", which is hidden at that step`);
    for (const id of Object.keys(step.badges ?? {})) if (!shown(id)) say(`${at}: the badge on "${id}" belongs to a hidden node`);
    for (const id of step.focus ?? []) if (!shown(id)) say(`${at}: "${id}" is in focus but hidden`);

    const visible = [...state.nodes.values()].filter((n) => shown(n.id));
    const cards = visible.filter((n) => !isRegion(n.kind));
    for (let a = 0; a < cards.length; a += 1) {
      for (let b = a + 1; b < cards.length; b += 1) {
        const first = cards[a] as ResolvedNode;
        const second = cards[b] as ResolvedNode;
        if (overlaps(first.box, second.box)) say(`${at}: "${first.id}" and "${second.id}" overlap`);
      }
    }
    for (const region of visible.filter((n) => isRegion(n.kind))) {
      for (const n of visible) {
        if (n === region || !overlaps(region.box, n.box)) continue;
        if (contains(region.box, n.box)) {
          if (n.box.y < region.box.y + REGION_LABEL) say(`${at}: "${n.id}" covers the label of "${region.id}"; start it at least 3 units below the top`);
        } else if (!(isRegion(n.kind) && contains(n.box, region.box))) {
          say(`${at}: "${n.id}" sits half inside "${region.id}"`);
        }
      }
    }
    for (const [id, text] of Object.entries(step.badges ?? {})) {
      const rect = badgeRect(state.nodes.get(id) as ResolvedNode, text);
      for (const c of cards) if (c.id !== id && overlaps(rect, c.box)) say(`${at}: the badge on "${id}" covers "${c.id}"`);
      for (const r of visible.filter((n) => isRegion(n.kind))) {
        if (overlaps(rect, regionLabelRect(r))) say(`${at}: the badge on "${id}" covers the label of "${r.id}"; widen the region or shorten the badge`);
      }
    }
    for (const label of stepLabels(preset, i)) {
      if (!label.clear) say(`${at}: the label of signal ${label.signal + 1} has no free spot beside its path; shorten it or give the cards more room`);
    }
  });
  const extents = sceneExtents(preset);
  if (extents.w > MAX_W) say(`the scene is ${extents.w} px wide; keep it within ${MAX_W} px (about 106 units of content)`);
  if (extents.h > MAX_H) say(`the scene is ${extents.h} px tall; keep it within ${MAX_H} px`);
  return [...new Set(problems)];
}

const KIND_WORD: Partial<Record<SceneNodeKind, string>> = { frame: 'group', lane: 'lane', pointer: 'marker' };

/** "Describe this diagram": every node, every reference, then every step as text. */
export function describeScene(preset: PatternScenePreset): string[] {
  const label = (id: string) => preset.nodes.find((n) => n.id === id)?.label ?? id;
  const lines = preset.nodes.map((n) => {
    const kind = n.kind ?? 'object';
    if (kind === 'note') return `Note: ${n.label}${n.lines?.length ? ` ${n.lines.join(' ')}` : ''}`;
    const word = KIND_WORD[kind];
    return `${n.label}${word ? ` (${word})` : ''}${n.lines?.length ? `: ${n.lines.join(', ')}` : ''}`;
  });
  for (const l of preset.links ?? []) lines.push(`${label(l.from)} refers to ${label(l.to)}${l.label ? ` (${l.label})` : ''}`);
  preset.steps.forEach((s, i) => lines.push(`Step ${i + 1}: ${s.code ? `${s.code}. ` : ''}${s.caption}`));
  return lines;
}
