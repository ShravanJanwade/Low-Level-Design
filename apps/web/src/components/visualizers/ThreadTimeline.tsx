import { useMemo } from 'react';
import { motion } from 'motion/react';
import type { ThreadState, ThreadTimelinePreset } from '@content/types';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { measureText } from '@/components/diagram/measure';
import { useReducedMotion } from '@/lib/hooks';
import { TL, describeTimeline, timelineColumns, timelineRows, timelineSize, type TimelineColumn, type TimelineRow } from './timeline';

const FONT = {
  head: '600 16px "Barlow Semi Condensed"',
  small: '400 12px "Atkinson Hyperlegible Next"',
  smallBold: '700 12px "Atkinson Hyperlegible Next"',
  mono: '400 12px "Atkinson Hyperlegible Mono"',
  monoBold: '700 12px "Atkinson Hyperlegible Mono"',
} as const;

const STATE_WORD: Partial<Record<ThreadState, string>> = { blocked: 'blocked', waiting: 'waiting' };

/** One thread's slice of one row: a lane line styled by its state, and its action when it acts. */
function ThreadCell({ col, y, state, action, current }: { col: TimelineColumn; y: number; state: ThreadState; action?: string; current: boolean }) {
  const lane = col.x + 14;
  const text = action ?? STATE_WORD[state];
  return (
    <g>
      {state === 'running' && <rect x={lane - 2} y={y} width={4} height={TL.row} fill={current ? SIGNAL : LINE} />}
      {state === 'blocked' && <line x1={lane} x2={lane} y1={y + 2} y2={y + TL.row - 2} stroke={LINE} strokeWidth={2} strokeDasharray="5 4" strokeOpacity={0.8} />}
      {state === 'waiting' && <line x1={lane} x2={lane} y1={y + 2} y2={y + TL.row - 2} stroke={LINE} strokeWidth={2} strokeDasharray="1 4" strokeLinecap="round" />}
      {state === 'idle' && <line x1={lane} x2={lane} y1={y} y2={y + TL.row} stroke={LINE} strokeOpacity={0.22} />}
      {text && (
        <text x={lane + 14} y={y + 23} fill={current ? SIGNAL : LINE} fillOpacity={action ? 1 : 0.7} style={{ font: action ? FONT.mono : FONT.small }}>
          {text}
        </text>
      )}
    </g>
  );
}

function LockCell({ col, y, row, label, current }: { col: TimelineColumn; y: number; row: TimelineRow; label: (id: string) => string; current: boolean }) {
  const owner = row.owner[col.id];
  const lane = col.x + 14;
  const handed = row.handedOver.has(col.id);
  return (
    <g>
      {owner ? <rect x={lane - 3} y={y} width={6} height={TL.row} fill={SIGNAL} fillOpacity={current ? 1 : 0.7} /> : <line x1={lane} x2={lane} y1={y} y2={y + TL.row} stroke={LINE} strokeOpacity={0.15} />}
      {handed && (
        <text x={lane + 14} y={y + 23} fill={owner ? SIGNAL : LINE} fillOpacity={owner ? 1 : 0.7} style={{ font: FONT.small }}>
          {owner ? `${label(owner)} holds it` : 'free'}
        </text>
      )}
    </g>
  );
}

function NotePill({ col, y, text }: { col: TimelineColumn; y: number; text: string }) {
  const w = Math.min(col.w - 12, measureText(text, FONT.mono) + 16);
  return (
    <g>
      <rect x={col.x + 4} y={y + 7} width={w} height={22} rx={11} fill={PANEL} stroke={SIGNAL} strokeWidth={1.5} />
      <text x={col.x + 4 + w / 2} y={y + 22} textAnchor="middle" fill={SIGNAL} style={{ font: FONT.mono }}>
        {text}
      </text>
    </g>
  );
}

/**
 * A thread timeline: one column per thread with time running down, one row per step. Locks show who
 * holds them, shared variables show their value changing, and blocked or waiting threads draw a
 * dashed or dotted lane. Used for the interleaving stepper and the lock timelines of Module 9.
 */
export function ThreadTimeline({ preset }: { preset: ThreadTimelinePreset }) {
  const stepper = useStepper(preset.steps.length);
  const reduced = useReducedMotion();
  const index = Math.min(stepper.index, Math.max(preset.steps.length - 1, 0));
  const rows = useMemo(() => timelineRows(preset), [preset]);
  const columns = useMemo(() => timelineColumns(preset), [preset]);
  const size = useMemo(() => timelineSize(preset), [preset]);
  const describe = useMemo(() => describeTimeline(preset), [preset]);
  const labels = useMemo(() => new Map(preset.threads.map((t) => [t.id, t.label])), [preset]);
  const sharedStart = useMemo(() => new Map((preset.shared ?? []).map((s) => [s.id, s.value])), [preset]);
  const step = preset.steps[index];
  const top = TL.pad + TL.header;

  return (
    <StepFrame stepper={stepper} label={preset.title} caption={step?.caption ?? ''}>
      <BlueprintPanel
        viewBox={{ x: 0, y: 0, w: size.w, h: size.h }}
        label={preset.title}
        description={`Step ${index + 1} of ${preset.steps.length}. ${step?.thread ? `${labels.get(step.thread)}: ${step.action ?? ''}. ` : ''}${step?.caption ?? ''}`}
        describe={describe}
        caption={preset.title}
      >
        {columns.map((col) => (
          <g key={`head-${col.id}`}>
            {col.kind !== 'note' && <line x1={col.x} x2={col.x} y1={TL.pad} y2={size.h - TL.pad} stroke={LINE} strokeOpacity={0.08} />}
            <text x={col.x + 14} y={TL.pad + 22} fill={LINE} style={{ font: col.kind === 'thread' ? FONT.head : FONT.smallBold }}>
              {col.label}
            </text>
            {col.kind === 'lock' && (
              <text x={col.x + 14} y={TL.pad + 40} fill={LINE} fillOpacity={0.7} style={{ font: FONT.small }}>
                lock
              </text>
            )}
            {col.kind === 'shared' && (
              <text x={col.x + 14} y={TL.pad + 40} fill={LINE} fillOpacity={0.8} style={{ font: FONT.mono }}>
                = {sharedStart.get(col.id)}
              </text>
            )}
          </g>
        ))}
        <line x1={TL.pad} x2={size.w - TL.pad} y1={top - 6} y2={top - 6} stroke={LINE} strokeOpacity={0.35} />
        <rect x={TL.pad} y={top + index * TL.row} width={size.w - TL.pad * 2} height={TL.row} fill={SIGNAL} fillOpacity={0.09} />
        <rect x={TL.pad} y={top + index * TL.row} width={3} height={TL.row} fill={SIGNAL} />
        {preset.steps.map((s, i) => {
          const y = top + i * TL.row;
          const row = rows[i] as TimelineRow;
          const shown = i <= index;
          const current = i === index;
          return (
            <g key={i}>
              <text x={TL.pad + TL.stepCol / 2} y={y + 23} textAnchor="middle" fill={current ? SIGNAL : LINE} fillOpacity={shown ? (current ? 1 : 0.6) : 0.2} style={{ font: FONT.mono }}>
                {i + 1}
              </text>
              {shown && (
                <motion.g initial={reduced || !current ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                  {columns.map((col) => {
                    if (col.kind === 'thread') return <ThreadCell key={col.id} col={col} y={y} state={row.states[col.id] ?? 'idle'} action={s.thread === col.id ? s.action : undefined} current={current} />;
                    if (col.kind === 'lock') return <LockCell key={col.id} col={col} y={y} row={row} label={(id) => labels.get(id) ?? id} current={current} />;
                    if (col.kind === 'shared')
                      return row.written.has(col.id) ? (
                        <text key={col.id} x={col.x + 14} y={y + 23} fill={current ? SIGNAL : LINE} style={{ font: FONT.monoBold }}>
                          {row.shared[col.id]}
                        </text>
                      ) : null;
                    return s.note ? <NotePill key="note" col={col} y={y} text={s.note} /> : null;
                  })}
                </motion.g>
              )}
            </g>
          );
        })}
      </BlueprintPanel>
    </StepFrame>
  );
}
