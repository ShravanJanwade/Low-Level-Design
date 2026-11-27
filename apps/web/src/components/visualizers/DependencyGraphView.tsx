import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { DependencyGraphPreset } from '@content/types';
import { BlueprintPanel, LINE, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { measureText, useFontsReady } from '@/components/diagram/measure';
import type { Pt } from '@/components/diagram/geometry';
import { CodeBlock } from '@/components/code/CodeBlock';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/util';
import { buildDependencyGraph, layerRanks } from './dependencies';

const WIDTH = 760;
const ROW_H = 76;
const CARD_H = 44;

type Box = { x: number; y: number; w: number; h: number };

/** Where the line from a box's center toward `toward` leaves the box. */
function exitPoint(box: Box, toward: Pt): Pt {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scale = Math.min(Math.abs(box.w / 2 / (dx || 1e-9)), Math.abs(box.h / 2 / (dy || 1e-9)));
  return { x: cx + dx * scale, y: cy + dy * scale };
}

/**
 * Classes and the dependencies found in their code, for each version of a design. Nodes keep their
 * place across versions, so switching versions redraws exactly what the change added or removed.
 */
export function DependencyGraphView({ preset }: { preset: DependencyGraphPreset }) {
  const fontsReady = useFontsReady();
  const reduced = useReducedMotion();
  const [version, setVersion] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const graphs = useMemo(() => preset.versions.map((v) => buildDependencyGraph(v.files)), [preset]);
  const current = graphs[version] ?? graphs[0];

  // One stable position per class across all versions: columns by how far down the chain of
  // dependencies a class sits (users on the left, what they use to the right).
  const { boxes: layout, height } = useMemo(() => {
    const names = [...new Set(graphs.flatMap((g) => g.nodes.map((n) => n.name)))];
    const edges = graphs.flatMap((g) => g.edges);
    const rank = layerRanks(names, edges);
    const columns: string[][] = [];
    for (const name of names) (columns[rank.get(name) ?? 0] ??= []).push(name);
    const filled = columns.filter((c) => c && c.length > 0);
    const rows = Math.max(...filled.map((c) => c.length), 1);
    const panelHeight = Math.max(200, rows * ROW_H + 48);
    const boxes = new Map<string, Box>();
    filled.forEach((column, c) => {
      const cx = (WIDTH * (c + 0.5)) / filled.length;
      column.forEach((name, r) => {
        const w = Math.max(Math.ceil((measureText(name, '600 16px "Barlow Semi Condensed"') + 28) / 8) * 8, 112);
        const cy = (panelHeight * (r + 0.5)) / column.length;
        boxes.set(name, { x: Math.round((cx - w / 2) / 8) * 8, y: Math.round((cy - CARD_H / 2) / 8) * 8, w, h: CARD_H });
      });
    });
    return { boxes, height: panelHeight };
    // fontsReady re-measures once fonts load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphs, fontsReady]);

  if (!current) return null;
  const v = preset.versions[version];
  const shown = new Set(current.nodes.map((n) => n.name));
  const touchesHover = (from: string, to: string) => hover !== null && (from === hover || to === hover);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1" role="tablist" aria-label="Versions of the code">
        {preset.versions.map((ver, i) => (
          <button
            key={ver.label}
            type="button"
            role="tab"
            aria-selected={version === i}
            onClick={() => setVersion(i)}
            className={cn('rounded-control border px-2.5 py-1 text-ui', version === i ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite')}
          >
            {ver.label}
          </button>
        ))}
      </div>
      <BlueprintPanel
        viewBox={{ x: 0, y: 0, w: WIDTH, h: height }}
        label={preset.title}
        description={`Dependency graph, ${v?.label}: ${current.edges.map((e) => `${e.from} depends on ${e.to}`).join('; ') || 'no dependencies'}.`}
        describe={[
          ...current.nodes.map((n) => `${n.name}: depends on ${n.fanOut}, used by ${n.fanIn}.`),
          ...current.edges.map((e) => `${e.from} depends on ${e.to}.`),
        ]}
        caption={v?.caption}
      >
        {current.edges.map((e) => {
          const a = layout.get(e.from);
          const b = layout.get(e.to);
          if (!a || !b) return null;
          const rawStart = exitPoint(a, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
          const rawEnd = exitPoint(b, { x: a.x + a.w / 2, y: a.y + a.h / 2 });
          const len = Math.hypot(rawEnd.x - rawStart.x, rawEnd.y - rawStart.y) || 1;
          const d = { x: (rawEnd.x - rawStart.x) / len, y: (rawEnd.y - rawStart.y) / len };
          const perp = { x: -d.y, y: d.x };
          // Two classes that use each other get two side-by-side arrows instead of one on top of the other.
          const mutual = current.edges.some((o) => o.from === e.to && o.to === e.from);
          const shift = mutual ? 5 : 0;
          const start = { x: rawStart.x + perp.x * shift, y: rawStart.y + perp.y * shift };
          const end = { x: rawEnd.x + perp.x * shift, y: rawEnd.y + perp.y * shift };
          const hot = touchesHover(e.from, e.to);
          const color = hot ? SIGNAL : LINE;
          return (
            <motion.g key={`${e.from}->${e.to}`} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: hover && !hot ? 0.25 : 1 }} transition={{ duration: 0.3 }}>
              <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={color} strokeWidth={1.5} strokeDasharray="6 5" />
              <polyline
                points={`${end.x - d.x * 10 + perp.x * 5},${end.y - d.y * 10 + perp.y * 5} ${end.x},${end.y} ${end.x - d.x * 10 - perp.x * 5},${end.y - d.y * 10 - perp.y * 5}`}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
              />
            </motion.g>
          );
        })}
        {[...layout.entries()].map(([name, box]) => {
          const node = current.nodes.find((n) => n.name === name);
          const visible = shown.has(name);
          return (
            <motion.g
              key={name}
              initial={false}
              animate={{ opacity: visible ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.35 }}
              onMouseEnter={() => visible && setHover(name)}
              onMouseLeave={() => setHover(null)}
              style={{ pointerEvents: visible ? 'auto' : 'none' }}
            >
              <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} fill="#FFFFFF" stroke={hover === name ? SIGNAL : 'none'} strokeWidth={2.5} />
              <text x={box.x + box.w / 2} y={box.y + 20} textAnchor="middle" fill="#13233A" style={{ font: '600 16px "Barlow Semi Condensed"' }}>
                {name}
              </text>
              <text x={box.x + box.w / 2} y={box.y + 36} textAnchor="middle" fill="#4E5D73" style={{ font: '400 11px "Atkinson Hyperlegible Next"' }}>
                uses {node?.fanOut ?? 0}, used by {node?.fanIn ?? 0}
              </text>
            </motion.g>
          );
        })}
      </BlueprintPanel>
      <p className="mt-2 text-ui text-ink">
        <strong className="tabular-nums">{current.edges.length}</strong> dependenc{current.edges.length === 1 ? 'y' : 'ies'} between{' '}
        <strong className="tabular-nums">{current.nodes.length}</strong> classes. Hover a class to see what it uses and what uses it.
      </p>
      {v && (
        <div className="mt-4">
          <CodeBlock key={version} files={v.files} label={`Code for ${v.label}`} />
        </div>
      )}
    </div>
  );
}
