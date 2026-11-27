import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { DecisionLeaf, DecisionNode } from '@content/types';
import { useReducedMotion } from '@/lib/hooks';
import { MdInline } from '@/lib/markdown';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from './BlueprintPanel';
import { useFontsReady, wrapText } from './measure';

type Item = DecisionNode | DecisionLeaf;
const isLeaf = (item: Item): item is DecisionLeaf => 'recommendation' in item;

const QUESTION_FONT = '700 13px "Atkinson Hyperlegible Next"';
const LEAF_FONT = '600 16px "Barlow Semi Condensed"';
const LABEL_FONT = '400 12px "Atkinson Hyperlegible Next"';
const QUESTION_W = 160;
const LEAF_W = 136;
const GAP = 112; // room between columns for the option labels
const TRUNK = 20; // where a question's branches split, measured from its right edge
const PAD_X = 12;
const PAD_Y = 11;
const QUESTION_LINE = 17;
const LEAF_LINE = 20;
const LABEL_LINE = 14;
const SLOT_GAP = 16;
const INK = '#13233A';

export type PlacedNode = {
  key: string; // 'r' for the root, then the option indexes: 'r.0.1'
  item: Item;
  parentKey: string | null;
  x: number;
  y: number;
  w: number;
  h: number;
  cy: number;
  lines: string[];
  label: string[]; // the wrapped option label on the arrow into this node
};

type Draft = Omit<PlacedNode, 'x' | 'y' | 'cy'> & { depth: number; children: Draft[] };

/** Left-to-right tree: one column per depth, one row slot per leaf, parents centered on children. */
export function layoutDecisionTree(tree: DecisionNode): { nodes: PlacedNode[]; width: number; top: number; height: number } {
  const build = (item: Item, depth: number, key: string, parentKey: string | null, optionLabel: string | null): Draft => {
    const leaf = isLeaf(item);
    const w = leaf ? LEAF_W : QUESTION_W;
    const lines = wrapText(leaf ? item.recommendation : item.question, leaf ? LEAF_FONT : QUESTION_FONT, w - PAD_X * 2);
    const h = Math.max(40, Math.ceil((PAD_Y * 2 + lines.length * (leaf ? LEAF_LINE : QUESTION_LINE)) / 8) * 8);
    const label = optionLabel ? wrapText(optionLabel, LABEL_FONT, GAP - TRUNK - 22) : [];
    const children = leaf ? [] : item.options.map((o, i) => build(o.next, depth + 1, `${key}.${i}`, key, o.label));
    return { key, item, parentKey, w, h, lines, label, depth, children };
  };
  const root = build(tree, 0, 'r', null, null);
  const drafts: Draft[] = [];
  const collect = (d: Draft) => {
    drafts.push(d);
    d.children.forEach(collect);
  };
  collect(root);

  // Positions in rows first: leaves on rows 0.5, 1.5, …; a question at the middle of its first and
  // last answer. Then pick the smallest row height that keeps every column clear.
  const unit = new Map<string, number>();
  let rows = 0;
  const placeUnit = (d: Draft): number => {
    let u: number;
    if (d.children.length === 0) {
      u = rows + 0.5;
      rows += 1;
    } else {
      const centers = d.children.map(placeUnit);
      u = ((centers[0] ?? 0) + (centers[centers.length - 1] ?? 0)) / 2;
    }
    unit.set(d.key, u);
    return u;
  };
  placeUnit(root);
  const u = (d: Draft) => unit.get(d.key) ?? 0;
  const labelHeight = (d: Draft) => (d.label.length > 0 ? d.label.length * LABEL_LINE + 8 : 0);
  let slot = Math.max(...drafts.filter((d) => d.children.length === 0).map((d) => d.h + SLOT_GAP));
  const columns = new Map<number, Draft[]>();
  for (const d of drafts) columns.set(d.depth, [...(columns.get(d.depth) ?? []), d]);
  for (const column of columns.values()) {
    column.sort((a, b) => u(a) - u(b));
    for (let i = 1; i < column.length; i += 1) {
      const above = column[i - 1] as Draft;
      const below = column[i] as Draft;
      const rowsApart = u(below) - u(above);
      if (rowsApart <= 0) continue;
      // Cards in one column must not touch, and an option label must clear the arrow above it.
      slot = Math.max(slot, ((above.h + below.h) / 2 + SLOT_GAP) / rowsApart, (labelHeight(below) + 12) / rowsApart);
    }
  }
  slot = Math.ceil(slot / 16) * 16;

  const nodes: PlacedNode[] = drafts.map((d) => {
    const cy = Math.round(u(d) * slot);
    return { key: d.key, item: d.item, parentKey: d.parentKey, x: d.depth * (QUESTION_W + GAP), y: cy - d.h / 2, w: d.w, h: d.h, cy, lines: d.lines, label: d.label };
  });
  const top = Math.min(...nodes.map((n) => Math.min(n.y, n.cy - (n.label.length > 0 ? n.label.length * LABEL_LINE + 8 : 0))));
  const bottom = Math.max(...nodes.map((n) => n.y + n.h));
  return { nodes, width: Math.max(...nodes.map((n) => n.x + n.w)), top, height: bottom - top };
}

/** The keys along a path of chosen option indexes, starting with the root. */
function keysOf(path: number[]): string[] {
  const keys = ['r'];
  for (const choice of path) keys.push(`${keys[keys.length - 1]}.${choice}`);
  return keys;
}

function describeTree(item: Item, depth = 0): string[] {
  if (isLeaf(item)) return [];
  return item.options.flatMap((o) => [
    `${'  '.repeat(depth)}${item.question} ${o.label}: ${isLeaf(o.next) ? `use ${o.next.recommendation}.` : `next, ${o.next.question}`}`,
    ...describeTree(o.next, depth + 1),
  ]);
}

/**
 * A decision flowchart drawn left to right. The whole tree is visible; answering the questions
 * (with the buttons under the panel, or by clicking an answer on the chart) lights up the path to
 * a recommendation.
 */
export function DecisionFlowchart({ tree, title, caption }: { tree: DecisionNode; title: string; caption?: string }) {
  const fontsReady = useFontsReady();
  const reduced = useReducedMotion();
  const [path, setPath] = useState<number[]>([]);
  // fontsReady re-measures once fonts load
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => layoutDecisionTree(tree), [tree, fontsReady]);
  const byKey = useMemo(() => new Map(layout.nodes.map((n) => [n.key, n])), [layout]);

  const trail: { node: DecisionNode; choice: number }[] = [];
  let current: Item = tree;
  for (const choice of path) {
    if (isLeaf(current)) break;
    trail.push({ node: current, choice });
    current = current.options[choice]?.next ?? current;
  }
  const onPath = new Set(keysOf(path.slice(0, trail.length)));
  const currentKey = keysOf(path.slice(0, trail.length)).at(-1) ?? 'r';
  const started = trail.length > 0;
  const choose = (index: number) => setPath((p) => [...p.slice(0, trail.length), index]);

  const pad = 24;
  return (
    <div>
      <BlueprintPanel
        viewBox={{ x: -pad, y: layout.top - pad, w: layout.width + pad * 2, h: layout.height + pad * 2 }}
        label={title}
        description={`Decision flowchart: ${title}. ${tree.question}`}
        describe={describeTree(tree)}
        caption={caption}
      >
        {layout.nodes.map((node) => {
          if (!node.parentKey) return null;
          const parent = byKey.get(node.parentKey);
          if (!parent) return null;
          const lit = onPath.has(node.key);
          const offered = node.parentKey === currentKey && !isLeaf(current);
          const trunkX = parent.x + parent.w + TRUNK;
          const end = { x: node.x, y: node.cy };
          return (
            <motion.g
              key={`edge-${node.key}`}
              initial={false}
              animate={{ opacity: started && !lit && !offered ? 0.4 : 1 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
              onClick={offered ? () => choose(Number(node.key.split('.').at(-1))) : undefined}
              style={{ cursor: offered ? 'pointer' : 'default' }}
            >
              <polyline
                points={`${parent.x + parent.w},${parent.cy} ${trunkX},${parent.cy} ${trunkX},${node.cy} ${end.x - 1},${end.y}`}
                fill="none"
                stroke={lit ? SIGNAL : LINE}
                strokeWidth={lit ? 2.5 : 1.5}
                strokeLinejoin="round"
              />
              <polyline points={`${end.x - 10},${end.y - 5} ${end.x - 1},${end.y} ${end.x - 10},${end.y + 5}`} fill="none" stroke={lit ? SIGNAL : LINE} strokeWidth={1.5} />
              {node.label.map((text, i) => (
                <text
                  key={i}
                  x={trunkX + 10}
                  y={node.cy - 7 - (node.label.length - 1 - i) * LABEL_LINE}
                  fill={lit ? SIGNAL : LINE}
                  style={{ font: lit ? '700 12px "Atkinson Hyperlegible Next"' : LABEL_FONT }}
                >
                  {text}
                </text>
              ))}
            </motion.g>
          );
        })}
        {layout.nodes.map((node) => {
          const leaf = isLeaf(node.item);
          const lit = onPath.has(node.key);
          const isCurrent = node.key === currentKey;
          const offered = node.parentKey === currentKey && !isLeaf(current);
          const dim = started && !lit && !offered;
          const rewind = lit && !isCurrent && !leaf ? () => setPath((p) => p.slice(0, keysOf(p).indexOf(node.key))) : undefined;
          const lineH = leaf ? LEAF_LINE : QUESTION_LINE;
          const textTop = node.cy - (node.lines.length * lineH) / 2;
          return (
            <motion.g
              key={node.key}
              initial={false}
              animate={{ opacity: dim ? 0.4 : 1 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
              onClick={offered ? () => choose(Number(node.key.split('.').at(-1))) : rewind}
              style={{ cursor: offered || rewind ? 'pointer' : 'default' }}
            >
              {(lit || isCurrent) && (
                <rect
                  x={node.x - 4}
                  y={node.y - 4}
                  width={node.w + 8}
                  height={node.h + 8}
                  rx={leaf ? Math.min(node.h / 2, 20) + 4 : 11}
                  fill="none"
                  stroke={SIGNAL}
                  strokeWidth={isCurrent ? 3 : 2}
                />
              )}
              <rect x={node.x} y={node.y} width={node.w} height={node.h} rx={leaf ? Math.min(node.h / 2, 20) : 8} fill={leaf && lit ? SIGNAL : leaf ? PANEL : '#FFFFFF'} stroke={leaf ? (lit ? SIGNAL : LINE) : 'none'} strokeWidth={1.5} />
              {node.lines.map((text, i) => (
                <text
                  key={i}
                  x={node.x + node.w / 2}
                  y={textTop + (i + 1) * lineH - (leaf ? 5 : 4)}
                  textAnchor="middle"
                  fill={leaf ? (lit ? INK : LINE) : INK}
                  style={{ font: leaf ? LEAF_FONT : QUESTION_FONT }}
                >
                  {text}
                </text>
              ))}
            </motion.g>
          );
        })}
      </BlueprintPanel>
      <div className="mt-4 flex max-w-[70ch] flex-col gap-3">
        {trail.map(({ node, choice }, i) => (
          <div key={`${node.id}-${i}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-[3px] border-signal pl-4 text-ui">
            <span className="text-graphite">{node.question}</span>
            <span className="font-bold text-ink">{node.options[choice]?.label}</span>
            <button type="button" className="text-blueprint underline underline-offset-2" onClick={() => setPath(path.slice(0, i))}>
              Change
            </button>
          </div>
        ))}
        {isLeaf(current) ? (
          <div className="rounded-panel border border-success bg-success-wash p-4" aria-live="polite">
            <p className="font-display text-[22px] leading-tight font-semibold text-ink">{current.recommendation}</p>
            <p className="mt-1 text-ui text-ink">
              <MdInline text={current.reason} />
            </p>
            <button type="button" className="mt-3 text-ui text-blueprint underline underline-offset-2" onClick={() => setPath([])}>
              Start over
            </button>
          </div>
        ) : (
          <fieldset>
            <legend className="text-ui font-bold text-ink">{current.question}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {current.options.map((option, i) => (
                <button key={option.label} type="button" className="rounded-control border border-rule bg-paper px-3 py-1.5 text-ui text-ink hover:border-blueprint" onClick={() => choose(i)}>
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  );
}
