import { useMemo } from 'react';
import type { SequenceSpec } from '@content/types';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from './BlueprintPanel';
import { describeSequence } from './describe';
import { snapUp, type Pt } from './geometry';
import { DIAGRAM_FONTS, measureText, useFontsReady } from './measure';
import { SignalDot } from './SignalDot';
import { StepFrame, useStepper } from './StepPlayer';
import { EdgeLabelView } from './UmlDiagram';

const BOX_H = 40;
const TOP = 16;
const ROW = 46;
const GAP = 48;
const BAR = 10;

export type SequenceLayout = {
  boxes: { id: string; label: string; x: number; w: number; cx: number }[];
  rows: number[];
  activations: { participant: string; start: number; end: number; depth: number }[];
  width: number;
  height: number;
};

export function layoutSequence(spec: SequenceSpec, measure: (text: string, font: string) => number): SequenceLayout {
  let x = 24;
  const boxes = spec.participants.map((p) => {
    const w = Math.max(snapUp(measure(p.label, DIAGRAM_FONTS.participant) + 28), 120);
    const box = { id: p.id, label: p.label, x, w, cx: x + w / 2 };
    x += w + GAP;
    return box;
  });
  const first = TOP + BOX_H + 40;
  const rows = spec.messages.map((_, i) => first + i * ROW);

  const open = new Map<string, { start: number; depth: number }[]>();
  const activations: SequenceLayout['activations'] = [];
  const initiator = spec.messages[0]?.from;
  if (initiator) open.set(initiator, [{ start: -0.6, depth: 0 }]);
  spec.messages.forEach((m, i) => {
    if (m.kind === 'sync' || m.kind === 'create') {
      const stack = open.get(m.to) ?? [];
      stack.push({ start: i, depth: stack.length });
      open.set(m.to, stack);
    } else if (m.kind === 'return') {
      const top = open.get(m.from)?.pop();
      if (top) activations.push({ participant: m.from, start: top.start, end: i, depth: top.depth });
    }
  });
  for (const [participant, stack] of open) {
    for (const a of stack) activations.push({ participant, start: a.start, end: spec.messages.length - 0.4, depth: a.depth });
  }

  const selfExtra = spec.messages.some((m) => m.from === m.to) ? 120 : 0;
  return { boxes, rows, activations, width: x - GAP + 24 + selfExtra, height: first + spec.messages.length * ROW };
}

type Props = { spec: SequenceSpec; title: string; caption?: string };

/** A sequence diagram that plays one message per step, with the call travelling as a yellow dot. */
export function SequenceDiagram({ spec, title, caption }: Props) {
  const fontsReady = useFontsReady();
  // fontsReady re-measures once the real fonts are available
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => layoutSequence(spec, measureText), [spec, fontsReady]);
  const stepper = useStepper(spec.messages.length);
  const step = stepper.index;
  const cx = new Map(layout.boxes.map((b) => [b.id, b.cx]));
  const rowY = (i: number) => (i < 0 ? TOP + BOX_H + 16 : (layout.rows[Math.min(Math.floor(i), layout.rows.length - 1)] ?? 0) + (i % 1) * ROW);
  const active = spec.messages[step];

  return (
    <StepFrame stepper={stepper} label={title} caption={active ? active.caption : ''}>
      <BlueprintPanel
        viewBox={{ x: 0, y: 0, w: layout.width, h: layout.height }}
        label={title}
        description={`Sequence diagram. ${describeSequence(spec).join(' ')}`}
        describe={describeSequence(spec)}
        caption={caption}
        legend
      >
        {layout.boxes.map((b) => (
          <g key={b.id}>
            <line x1={b.cx} x2={b.cx} y1={TOP + BOX_H} y2={layout.height - 8} stroke={LINE} strokeOpacity={0.7} strokeWidth={1.25} strokeDasharray="5 5" />
            <rect x={b.x} y={TOP} width={b.w} height={BOX_H} rx={8} fill="#FFFFFF" />
            <text x={b.cx} y={TOP + 25} textAnchor="middle" fill="#13233A" style={{ font: DIAGRAM_FONTS.participant }}>
              {b.label}
            </text>
          </g>
        ))}
        {layout.activations
          .filter((a) => a.start <= step)
          .map((a, i) => {
            const x = (cx.get(a.participant) ?? 0) - BAR / 2 + a.depth * 4;
            const top = rowY(a.start);
            const bottom = a.end <= step ? rowY(a.end) : rowY(Math.max(step, a.start)) + ROW * 0.55;
            return <rect key={i} x={x} y={top} width={BAR} height={Math.max(bottom - top, 8)} fill="#FFFFFF" stroke={PANEL} strokeWidth={1} />;
          })}
        {spec.messages.map((m, i) => {
          const y = layout.rows[i] ?? 0;
          const fromX = cx.get(m.from) ?? 0;
          const toX = cx.get(m.to) ?? 0;
          const state = i < step ? 'past' : i === step ? 'current' : 'future';
          const color = state === 'current' ? SIGNAL : LINE;
          const opacity = state === 'future' ? 0.18 : 1;
          const self = m.from === m.to;
          const dir = toX >= fromX ? 1 : -1;
          const start: Pt = { x: fromX + (BAR / 2) * dir, y };
          const end: Pt = { x: toX - (BAR / 2) * dir, y };
          const points: Pt[] = self
            ? [
                { x: fromX + BAR / 2, y },
                { x: fromX + 44, y },
                { x: fromX + 44, y: y + 20 },
                { x: fromX + BAR / 2 + 4, y: y + 20 },
              ]
            : [start, end];
          const tip = points[points.length - 1] as Pt;
          const prev = points[points.length - 2] as Pt;
          const len = Math.hypot(tip.x - prev.x, tip.y - prev.y) || 1;
          const d = { x: (tip.x - prev.x) / len, y: (tip.y - prev.y) / len };
          const perp = { x: -d.y, y: d.x };
          const wing = (side: number) => `${tip.x - d.x * 10 + perp.x * side * 5},${tip.y - d.y * 10 + perp.y * side * 5}`;
          // A return with nothing to say (a void method) keeps its arrow but gets no label.
          const label = m.label.trim() ? `${i + 1}. ${m.label}` : '';
          return (
            <g key={i} opacity={opacity}>
              <polyline
                points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray={m.kind === 'return' || m.kind === 'create' ? '6 5' : undefined}
              />
              {m.kind === 'sync' ? (
                <polygon points={`${tip.x},${tip.y} ${wing(1)} ${wing(-1)}`} fill={color} />
              ) : (
                <polyline points={`${wing(1)} ${tip.x},${tip.y} ${wing(-1)}`} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
              )}
              {label && self && <EdgeLabelView text={label} x={fromX + 52} y={y + 14} anchor="start" />}
              {label && !self && <EdgeLabelView text={label} x={(start.x + end.x) / 2} y={y - 8} />}
              {state === 'current' && <SignalDot key={`dot-${i}`} points={points} />}
            </g>
          );
        })}
      </BlueprintPanel>
    </StepFrame>
  );
}
