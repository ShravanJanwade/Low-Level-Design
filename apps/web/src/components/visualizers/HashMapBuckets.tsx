import { useMemo, useState } from 'react';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { SignalDot } from '@/components/diagram/SignalDot';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { cn } from '@/lib/util';
import { buildHashSteps, type HashOp, type KeyBehavior } from './hashmapSteps';

const BEHAVIORS: { id: KeyBehavior; label: string; summary: string }[] = [
  { id: 'correct', label: 'equals and hashCode', summary: 'Both methods are overridden and agree.' },
  { id: 'noHashCode', label: 'No hashCode', summary: 'equals is overridden, hashCode is not.' },
  { id: 'noEquals', label: 'No equals', summary: 'hashCode is overridden, equals is not.' },
  { id: 'constantHashCode', label: 'Constant hashCode', summary: 'hashCode returns 42 for every key.' },
];

const DEFAULT_OPS: HashOp[] = [
  { op: 'put', key: 'C-42', value: 1 },
  { op: 'put', key: 'C-18', value: 1 },
  { op: 'get', key: 'C-42' },
];

const BUCKETS = 8;
const SLOT_X = 236;
const SLOT_W = 44;
const ROW_H = 40;
const TOP = 28;
const ENTRY_W = 112;

function opText(op: HashOp): string {
  return op.op === 'put' ? `put(new CustomerId("${op.key}"), ${op.value})` : `get(new CustomerId("${op.key}"))`;
}

/**
 * Shows put and get walking through a HashMap's buckets, and what breaks when equals or hashCode
 * is missing. Every hash shown for the correct case is the real String.hashCode value.
 */
export function HashMapBuckets({ preset }: { preset?: Record<string, unknown> }) {
  const initial = (preset?.behavior as KeyBehavior | undefined) ?? 'correct';
  const ops = (preset?.ops as HashOp[] | undefined) ?? DEFAULT_OPS;
  const [behavior, setBehavior] = useState<KeyBehavior>(initial);
  const steps = useMemo(() => buildHashSteps(ops, behavior, BUCKETS), [ops, behavior]);
  const stepper = useStepper(steps.length);
  const step = steps[Math.min(stepper.index, steps.length - 1)];
  if (!step) return null;

  const rowY = (i: number) => TOP + 52 + i * ROW_H;
  const probe = { x: 20, y: TOP + 52, w: 176, h: 88 };
  const width = SLOT_X + SLOT_W + 16 + 3 * (ENTRY_W + 16) + 8;
  const height = rowY(BUCKETS) + 8;
  const showBucket = step.phase !== 'hash';
  const dotPath =
    step.phase === 'index'
      ? [
          { x: probe.x + probe.w, y: probe.y + 60 },
          { x: SLOT_X - 20, y: probe.y + 60 },
          { x: SLOT_X - 20, y: rowY(step.bucket) + ROW_H / 2 },
          { x: SLOT_X, y: rowY(step.bucket) + ROW_H / 2 },
        ]
      : null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1" role="tablist" aria-label="Key class behavior">
        {BEHAVIORS.map((b) => (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={behavior === b.id}
            onClick={() => {
              setBehavior(b.id);
              stepper.restart();
            }}
            className={cn(
              'rounded-control border px-2.5 py-1 text-ui',
              behavior === b.id ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite',
            )}
          >
            {b.label}
          </button>
        ))}
      </div>
      <StepFrame
        stepper={stepper}
        label="HashMap bucket visualizer"
        caption={
          <>
            <span className="font-mono text-[13px] text-graphite">{opText(step.op)}</span>
            <br />
            {step.caption}
            {step.result && (
              <>
                {' '}
                <strong className={step.outcome === 'bad' ? 'text-alert' : 'text-success'}>Result: {step.result}.</strong>
              </>
            )}
          </>
        }
      >
        <BlueprintPanel
          viewBox={{ x: 0, y: 0, w: width, h: height }}
          label="A HashMap with eight buckets"
          description={`HashMap visualizer, ${BEHAVIORS.find((b) => b.id === behavior)?.summary} Current step: ${step.caption}`}
          caption={`${BEHAVIORS.find((b) => b.id === behavior)?.summary} Simplification: Java starts with 16 buckets; this map shows 8.`}
        >
          <text x={20} y={TOP + 10} fill={LINE} fillOpacity={0.7} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
            Key being looked up
          </text>
          <text x={SLOT_X} y={TOP + 10} fill={LINE} fillOpacity={0.7} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
            Buckets
          </text>
          <g>
            <rect x={probe.x} y={probe.y} width={probe.w} height={probe.h} rx={8} fill="#FFFFFF" />
            <text x={probe.x + 12} y={probe.y + 22} fill="#4E5D73" style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
              object #{step.objectId}
            </text>
            <text x={probe.x + 12} y={probe.y + 42} fill="#13233A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
              CustomerId("{step.op.key}")
            </text>
            <text x={probe.x + 12} y={probe.y + 64} fill="#13233A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
              hash {step.hash}
            </text>
            {showBucket && (
              <text x={probe.x + 12} y={probe.y + 80} fill="#0F6E7A" style={{ font: '700 12px "Atkinson Hyperlegible Next"' }}>
                bucket {step.bucket}
              </text>
            )}
          </g>
          {Array.from({ length: BUCKETS }, (_, i) => {
            const y = rowY(i);
            const active = showBucket && i === step.bucket;
            const chain = step.buckets[i] ?? [];
            return (
              <g key={i}>
                <rect x={SLOT_X} y={y + 4} width={SLOT_W} height={ROW_H - 8} rx={4} fill={PANEL} stroke={active ? SIGNAL : LINE} strokeWidth={active ? 2.5 : 1.25} />
                <text x={SLOT_X + SLOT_W / 2} y={y + 25} textAnchor="middle" fill={LINE} style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
                  {i}
                </text>
                {chain.map((entry, j) => {
                  const x = SLOT_X + SLOT_W + 16 + j * (ENTRY_W + 16);
                  const comparing = active && step.phase === 'compare' && step.compareIndex === j;
                  return (
                    <g key={`${entry.objectId}-${j}`}>
                      <line x1={x - 16} x2={x} y1={y + ROW_H / 2} y2={y + ROW_H / 2} stroke={LINE} strokeWidth={1.25} />
                      {comparing && <rect x={x - 4} y={y} width={ENTRY_W + 8} height={ROW_H} rx={9} fill="none" stroke={SIGNAL} strokeWidth={2.5} />}
                      <rect x={x} y={y + 4} width={ENTRY_W} height={ROW_H - 8} rx={6} fill="#FFFFFF" />
                      <text x={x + 10} y={y + 25} fill="#13233A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
                        "{entry.key}" = {entry.value}
                      </text>
                      <text x={x + ENTRY_W - 8} y={y + 25} textAnchor="end" fill="#4E5D73" style={{ font: '400 11px "Atkinson Hyperlegible Next"' }}>
                        #{entry.objectId}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
          {dotPath && <SignalDot key={`dot-${stepper.index}-${behavior}`} points={dotPath} />}
        </BlueprintPanel>
      </StepFrame>
    </div>
  );
}
