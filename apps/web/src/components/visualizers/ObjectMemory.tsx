import { BlueprintPanel, LINE, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { SignalDot } from '@/components/diagram/SignalDot';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { CodeLines } from '@/components/code/CodeLines';
import type { Pt } from '@/components/diagram/geometry';
import type { ObjectMemoryPreset } from '@content/types';

const FRAME = { x: 20, y: 44, w: 220 };
const VAR_H = 40;
const HEAP_X = 360;
const OBJ_W = 220;
const OBJ_GAP = 20;

function objectHeight(fields: number): number {
  return 34 + fields * 22 + 8;
}

/** Stack frames and heap objects, with references drawn as arrows. */
export function ObjectMemory({ preset: data }: { preset?: ObjectMemoryPreset }) {
  const stepper = useStepper(data?.steps.length ?? 0);
  if (!data) return null;
  const step = data.steps[Math.min(stepper.index, data.steps.length - 1)];
  if (!step) return null;

  const allHeap = data.steps.reduce((ids, s) => {
    s.heap.forEach((h) => {
      if (!ids.includes(h.id)) ids.push(h.id);
    });
    return ids;
  }, [] as string[]);
  const heapY = new Map<string, number>();
  let y = 44;
  for (const id of allHeap) {
    heapY.set(id, y);
    // Room for the most fields the object ever has, so a growing object never overlaps the next one.
    const fields = Math.max(1, ...data.steps.flatMap((s) => s.heap).filter((h) => h.id === id).map((h) => h.fields.length));
    y += objectHeight(fields) + OBJ_GAP;
  }
  const maxVars = Math.max(...data.steps.map((s) => s.stack.length), 1);
  const height = Math.max(y, FRAME.y + 34 + maxVars * VAR_H + 24) + 8;
  const width = HEAP_X + OBJ_W + 24;

  const comparing = new Set(step.compare ? [step.compare.left, step.compare.right] : []);
  const arrows = step.stack.flatMap((v, i) => {
    if (v.value.kind !== 'ref') return [];
    const targetY = heapY.get(v.value.to);
    if (targetY === undefined) return [];
    const fromY = FRAME.y + 34 + i * VAR_H + VAR_H / 2;
    const toY = targetY + 22;
    const midX = FRAME.x + FRAME.w + 36 + i * 10;
    const points: Pt[] = [
      { x: FRAME.x + FRAME.w - 12, y: fromY },
      { x: midX, y: fromY },
      { x: midX, y: toY },
      { x: HEAP_X, y: toY },
    ];
    return [{ name: v.name, points, hot: comparing.has(v.name) }];
  });

  return (
    <StepFrame
      stepper={stepper}
      label={data.title}
      caption={
        <>
          {step.caption}
          {step.compare && (
            <>
              {' '}
              <strong className={step.compare.result ? 'text-success' : 'text-alert'}>
                {step.compare.op === '==' ? `${step.compare.left} == ${step.compare.right}` : `${step.compare.left}.equals(${step.compare.right})`} is {String(step.compare.result)}.
              </strong>
            </>
          )}
        </>
      }
    >
      <div className="mb-3 overflow-x-auto rounded-node border border-rule bg-paper py-2">
        <CodeLines source={data.code.join('\n')} activeLine={step.line + 1} compact />
      </div>
      <BlueprintPanel
        viewBox={{ x: 0, y: 0, w: width, h: height }}
        label={data.title}
        description={`Object memory. Stack: ${step.stack.map((v) => `${v.name} = ${v.value.kind === 'ref' ? `reference to ${v.value.to}` : v.value.kind === 'null' ? 'null' : v.value.text}`).join(', ') || 'empty'}. Heap: ${step.heap.map((h) => `${h.id} ${h.type} ${h.fields.map((f) => `${f.name}=${f.text}`).join(' ')}`).join('; ') || 'empty'}.`}
      >
        <text x={FRAME.x} y={28} fill={LINE} fillOpacity={0.7} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          Stack: main()
        </text>
        <text x={HEAP_X} y={28} fill={LINE} fillOpacity={0.7} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          Heap
        </text>
        <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={34 + Math.max(step.stack.length, 1) * VAR_H} rx={8} fill="none" stroke={LINE} strokeOpacity={0.6} strokeWidth={1.25} />
        {step.stack.map((v, i) => {
          const rowY = FRAME.y + 34 + i * VAR_H;
          const hot = comparing.has(v.name);
          return (
            <g key={v.name}>
              {hot && <rect x={FRAME.x + 6} y={rowY + 2} width={FRAME.w - 12} height={VAR_H - 4} rx={6} fill="none" stroke={SIGNAL} strokeWidth={2} />}
              <rect x={FRAME.x + 10} y={rowY + 6} width={FRAME.w - 20} height={VAR_H - 12} rx={5} fill="#FFFFFF" />
              <text x={FRAME.x + 20} y={rowY + 25} fill="#13233A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
                {v.type} {v.name}
              </text>
              {v.value.kind === 'ref' && <circle cx={FRAME.x + FRAME.w - 22} cy={rowY + VAR_H / 2} r={4} fill="#13233A" />}
              {v.value.kind !== 'ref' && (
                <text x={FRAME.x + FRAME.w - 22} y={rowY + 25} textAnchor="end" fill="#0F6E7A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
                  {v.value.kind === 'null' ? 'null' : v.value.text}
                </text>
              )}
            </g>
          );
        })}
        <text x={FRAME.x + 12} y={FRAME.y + 22} fill={LINE} fillOpacity={0.75} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          local variables
        </text>
        {arrows.map((a) => (
          <g key={a.name}>
            <polyline points={a.points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={a.hot ? SIGNAL : LINE} strokeWidth={a.hot ? 2 : 1.5} />
            <polyline
              points={`${HEAP_X - 9},${(a.points[3] as Pt).y - 5} ${HEAP_X},${(a.points[3] as Pt).y} ${HEAP_X - 9},${(a.points[3] as Pt).y + 5}`}
              fill="none"
              stroke={a.hot ? SIGNAL : LINE}
              strokeWidth={1.5}
            />
            {a.hot && step.compare?.op === '==' && <SignalDot key={`${stepper.index}-${a.name}`} points={a.points} />}
          </g>
        ))}
        {step.heap.map((obj) => {
          const top = heapY.get(obj.id) ?? 0;
          const h = objectHeight(obj.fields.length);
          const fieldHot = step.compare?.op === 'equals';
          return (
            <g key={obj.id}>
              <rect x={HEAP_X} y={top} width={OBJ_W} height={h} rx={8} fill="#FFFFFF" />
              <text x={HEAP_X + 12} y={top + 22} fill="#13233A" style={{ font: '600 16px "Barlow Semi Condensed"' }}>
                {obj.type}
              </text>
              <text x={HEAP_X + OBJ_W - 12} y={top + 22} textAnchor="end" fill="#4E5D73" style={{ font: '400 11px "Atkinson Hyperlegible Next"' }}>
                {obj.id}
              </text>
              <line x1={HEAP_X} x2={HEAP_X + OBJ_W} y1={top + 32} y2={top + 32} stroke="#D9DEE6" />
              {obj.fields.map((f, i) => (
                <g key={f.name}>
                  {fieldHot && <rect x={HEAP_X + 6} y={top + 37 + i * 22} width={OBJ_W - 12} height={20} rx={3} fill="rgba(255,200,50,0.45)" />}
                  <text x={HEAP_X + 12} y={top + 52 + i * 22} fill="#13233A" style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
                    {f.name} = {f.text}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </BlueprintPanel>
    </StepFrame>
  );
}
