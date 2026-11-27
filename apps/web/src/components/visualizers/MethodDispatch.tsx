import { useMemo } from 'react';
import type { DispatchClass, MethodDispatchPreset } from '@content/types';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { measureText, useFontsReady } from '@/components/diagram/measure';
import { SignalDot } from '@/components/diagram/SignalDot';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { MarkerShape } from '@/components/diagram/UmlDiagram';
import type { Pt } from '@/components/diagram/geometry';

const ROW = 18;
const HEAD = 40;
const LEVEL_GAP = 64;
const CARD_GAP = 24;
const CALL_X_GAP = 40;
const CALL_W = 300;

type Card = { cls: DispatchClass; x: number; y: number; w: number; h: number };

function layoutHierarchy(classes: DispatchClass[]): { cards: Map<string, Card>; width: number; height: number } {
  const byName = new Map(classes.map((c) => [c.name, c]));
  const depth = (c: DispatchClass): number => (c.parent && byName.has(c.parent) ? depth(byName.get(c.parent) as DispatchClass) + 1 : 0);
  const levels: DispatchClass[][] = [];
  for (const c of classes) (levels[depth(c)] ??= []).push(c);
  const sizes = new Map(
    classes.map((c) => {
      const texts = [c.name, ...c.methods];
      const w = Math.max(...texts.map((t) => measureText(t, t === c.name ? '600 16px "Barlow Semi Condensed"' : '400 12.5px "Atkinson Hyperlegible Mono"'))) + 28;
      return [c.name, { w: Math.max(Math.ceil(w / 8) * 8, 112), h: HEAD + (c.kind && c.kind !== 'class' ? 12 : 0) + Math.max(c.methods.length, 1) * ROW + 10 }];
    }),
  );
  const rowWidths = levels.map((level) => level.reduce((sum, c) => sum + (sizes.get(c.name)?.w ?? 0), 0) + CARD_GAP * (level.length - 1));
  const width = Math.max(...rowWidths, 200);
  const cards = new Map<string, Card>();
  let y = 0;
  levels.forEach((level, i) => {
    let x = (width - (rowWidths[i] ?? 0)) / 2;
    const rowHeight = Math.max(...level.map((c) => sizes.get(c.name)?.h ?? 0));
    for (const c of level) {
      const size = sizes.get(c.name) as { w: number; h: number };
      cards.set(c.name, { cls: c, x: Math.round(x / 8) * 8, y, w: size.w, h: size.h });
      x += size.w + CARD_GAP;
    }
    y += rowHeight + LEVEL_GAP;
  });
  return { cards, width, height: y - LEVEL_GAP };
}

/** Which class in `from`'s ancestry (starting with itself) declares `signature`. */
function declarer(classes: Map<string, DispatchClass>, from: string, signature: string): string | null {
  let current = classes.get(from);
  while (current) {
    if (current.methods.includes(signature)) return current.name;
    current = current.parent ? classes.get(current.parent) : undefined;
  }
  return null;
}

/**
 * Method dispatch in two steps per call: at compile time the static type and the argument types
 * choose the signature (overloads); at run time the object's class chooses the code (overrides).
 */
export function MethodDispatch({ preset }: { preset: MethodDispatchPreset }) {
  const fontsReady = useFontsReady();
  // fontsReady re-measures once fonts load
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { cards, width, height } = useMemo(() => layoutHierarchy(preset.classes), [preset, fontsReady]);
  const classes = useMemo(() => new Map(preset.classes.map((c) => [c.name, c])), [preset]);
  const stepper = useStepper(preset.steps.length * 2);
  const step = preset.steps[Math.floor(stepper.index / 2)];
  const phase: 'compile' | 'run' = stepper.index % 2 === 0 ? 'compile' : 'run';
  if (!step) return null;

  const pad = 24;
  const callX = width + CALL_X_GAP;
  const totalW = callX + CALL_W;
  const totalH = Math.max(height, 220);
  const compileOwner = declarer(classes, step.staticType, step.compileTime);
  const pathUp: string[] = [];
  if (phase === 'run') {
    let current: string | undefined = step.runtimeType;
    while (current) {
      pathUp.push(current);
      if (current === step.runTime) break;
      current = classes.get(current)?.parent;
    }
  }
  const ring = phase === 'compile' ? new Set([step.staticType]) : new Set(pathUp);
  const rowOwner = phase === 'compile' ? compileOwner : step.runTime;
  const target = rowOwner ? cards.get(rowOwner) : undefined;
  const dotPath: Pt[] | null =
    phase === 'run' && target
      ? [
          { x: callX, y: 120 },
          { x: callX - CALL_X_GAP / 2, y: 120 },
          { x: callX - CALL_X_GAP / 2, y: target.y + target.h / 2 },
          { x: target.x + target.w, y: target.y + target.h / 2 },
        ]
      : null;

  const caption =
    phase === 'compile'
      ? `Compile time: the variable is declared as ${step.staticType}, so the compiler looks only at what ${step.staticType} offers and picks ${step.compileTime}${compileOwner && compileOwner !== step.staticType ? `, inherited from ${compileOwner}` : ''}. It never looks at the object.`
      : `Run time: the object is really a ${step.runtimeType}${step.runTime === step.runtimeType ? `, and ${step.runtimeType} has its own ${step.compileTime}, so that version runs.` : `. ${step.runtimeType} does not override ${step.compileTime}, so Java walks up to ${step.runTime} and runs its version.`} ${step.caption}`;

  return (
    <StepFrame stepper={stepper} label={preset.title} caption={caption}>
      <BlueprintPanel
        viewBox={{ x: -pad, y: -pad, w: totalW + pad * 2, h: totalH + pad * 2 }}
        label={preset.title}
        description={`Method dispatch. ${step.variable}; ${step.code}. Static type ${step.staticType}, runtime type ${step.runtimeType}; the compiler picks ${step.compileTime} and ${step.runTime}'s version runs.`}
        describe={[
          ...preset.classes.map((c) => `${c.name}${c.parent ? ` extends or implements ${c.parent}` : ''}: ${c.methods.join(', ') || 'no methods'}.`),
          ...preset.steps.map((s) => `${s.variable}; ${s.code} picks ${s.compileTime} at compile time and runs ${s.runTime}'s version.`),
        ]}
      >
        {[...cards.values()].map((card) => {
          if (!card.cls.parent) return null;
          const parent = cards.get(card.cls.parent);
          if (!parent) return null;
          const dashed = classes.get(card.cls.parent)?.kind === 'interface';
          const from = { x: card.x + card.w / 2, y: card.y };
          const tip = { x: parent.x + parent.w / 2, y: parent.y + parent.h };
          const midY = (from.y + tip.y + 12) / 2;
          const hot = ring.has(card.cls.name) && ring.has(card.cls.parent);
          return (
            <g key={`edge-${card.cls.name}`}>
              <polyline
                points={`${from.x},${from.y} ${from.x},${midY} ${tip.x},${midY} ${tip.x},${tip.y + 12}`}
                fill="none"
                stroke={hot ? SIGNAL : LINE}
                strokeWidth={1.5}
                strokeDasharray={dashed ? '6 5' : undefined}
              />
              <MarkerShape marker={{ kind: 'triangle', tip, dir: { x: 0, y: -1 } }} stroke={hot ? SIGNAL : LINE} />
            </g>
          );
        })}
        {[...cards.values()].map((card) => {
          const stereo = card.cls.kind === 'interface' ? '«interface»' : card.cls.kind === 'abstract' ? '«abstract»' : null;
          const top = stereo ? 12 : 0;
          return (
            <g key={card.cls.name}>
              {ring.has(card.cls.name) && <rect x={card.x - 4} y={card.y - 4} width={card.w + 8} height={card.h + 8} rx={11} fill="none" stroke={SIGNAL} strokeWidth={2.5} />}
              <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={8} fill="#FFFFFF" />
              {stereo && (
                <text x={card.x + card.w / 2} y={card.y + 16} textAnchor="middle" fill="#4E5D73" style={{ font: '400 11px "Atkinson Hyperlegible Next"' }}>
                  {stereo}
                </text>
              )}
              <text
                x={card.x + card.w / 2}
                y={card.y + 26 + top}
                textAnchor="middle"
                fill="#13233A"
                style={{ font: `${card.cls.kind === 'abstract' ? 'italic ' : ''}600 16px "Barlow Semi Condensed"` }}
              >
                {card.cls.name}
              </text>
              <line x1={card.x} x2={card.x + card.w} y1={card.y + HEAD - 4 + top} y2={card.y + HEAD - 4 + top} stroke="#D9DEE6" />
              {card.cls.methods.map((m, i) => {
                const y = card.y + HEAD + top + i * ROW + 10;
                const hit = card.cls.name === rowOwner && m === step.compileTime;
                return (
                  <g key={m}>
                    {hit && <rect x={card.x + 4} y={y - 12} width={card.w - 8} height={17} rx={3} fill="rgba(255,200,50,0.45)" />}
                    <text x={card.x + 12} y={y} fill="#13233A" style={{ font: '400 12.5px "Atkinson Hyperlegible Mono"' }}>
                      {m}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
        <g>
          <text x={callX} y={12} fill={LINE} fillOpacity={0.75} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
            The call
          </text>
          <rect x={callX} y={24} width={CALL_W} height={136} rx={8} fill="#FFFFFF" />
          <text x={callX + 12} y={50} fill="#13233A" style={{ font: '400 12.5px "Atkinson Hyperlegible Mono"' }}>
            {step.variable};
          </text>
          <text x={callX + 12} y={74} fill="#13233A" style={{ font: '700 12.5px "Atkinson Hyperlegible Mono"' }}>
            {step.code};
          </text>
          <line x1={callX} x2={callX + CALL_W} y1={88} y2={88} stroke="#D9DEE6" />
          <text x={callX + 12} y={108} fill={phase === 'compile' ? '#B35C00' : '#4E5D73'} style={{ font: '700 12px "Atkinson Hyperlegible Next"' }}>
            Static type: {step.staticType}
          </text>
          <text x={callX + 12} y={128} fill={phase === 'run' ? '#B35C00' : '#4E5D73'} style={{ font: '700 12px "Atkinson Hyperlegible Next"' }}>
            Runtime type: {step.runtimeType}
          </text>
          <text x={callX + 12} y={148} fill="#4E5D73" style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
            Picked: {step.compileTime}
          </text>
          {phase === 'run' && step.output && (
            <g>
              <rect x={callX} y={176} width={CALL_W} height={32} rx={6} fill={PANEL} stroke={SIGNAL} strokeWidth={1.5} />
              <text x={callX + 12} y={197} fill={SIGNAL} style={{ font: '400 12.5px "Atkinson Hyperlegible Mono"' }}>
                prints {step.output}
              </text>
            </g>
          )}
        </g>
        {dotPath && <SignalDot key={`dot-${stepper.index}`} points={dotPath} />}
      </BlueprintPanel>
    </StepFrame>
  );
}
