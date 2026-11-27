import { useMemo, useState } from 'react';
import type { StateSpec, StateTransition } from '@content/types';
import { cn } from '@/lib/util';
import { BlueprintPanel, LINE, SIGNAL } from './BlueprintPanel';
import { describeState } from './describe';
import { direction, type Pt, type Rect } from './geometry';
import { DIAGRAM_FONTS, measureText, useFontsReady } from './measure';
import { SignalDot } from './SignalDot';
import { layoutState } from './stateLayout';
import { EdgeLabelView, MarkerShape } from './UmlDiagram';

type LogEntry = { event: string; ok: boolean; text: string };

/** A state diagram with an interactive runner: fire events, watch transitions, read rejections. */
export function StateDiagram({ spec, title, caption, interactive = true }: { spec: StateSpec; title: string; caption?: string; interactive?: boolean }) {
  const fontsReady = useFontsReady();
  // fontsReady re-measures once the real fonts are available
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => layoutState(spec, measureText), [spec, fontsReady]);
  const [current, setCurrent] = useState<string>(spec.initial);
  const [lastPath, setLastPath] = useState<{ key: number; points: Pt[] } | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  /** An event whose transitions have guards, waiting for the learner to say which guard holds. */
  const [pending, setPending] = useState<{ event: string; options: StateTransition[] } | null>(null);
  const labels = new Map(spec.states.map((s) => [s.id, s.label]));
  const ended = current.startsWith('final:');

  const take = (event: string, transition: StateTransition) => {
    const r = layout.routed.find((x) => x.id === transition.id);
    setPending(null);
    setCurrent(transition.to);
    setLastPath({ key: Date.now(), points: r?.points ?? [] });
    const guard = transition.guard ? ` because [${transition.guard}] holds` : '';
    setLog((l) => [{ event, ok: true, text: `${event}: ${labels.get(transition.from)} to ${labels.get(transition.to)}${guard}${transition.action ? `, then ${transition.action}` : ''}.` }, ...l].slice(0, 6));
  };

  /** No guard holds: the event is rejected and the state stays the same. */
  const noGuard = () => {
    if (!pending) return;
    const guards = pending.options.flatMap((t) => (t.guard ? [`[${t.guard}]`] : []));
    setLog((l) => [{ event: pending.event, ok: false, text: `${pending.event}: ${guards.join(' and ')} ${guards.length === 1 ? 'is' : 'are'} false, so the event is rejected and the state stays ${labels.get(current)}.` }, ...l].slice(0, 6));
    setPending(null);
  };

  const fire = (event: string) => {
    if (ended) return;
    const candidates = spec.transitions.filter((t) => t.from === current && t.event === event);
    // Guards depend on data the diagram cannot see, so the learner says which one holds.
    if (candidates.some((t) => t.guard)) {
      setPending({ event, options: candidates });
      return;
    }
    const transition = candidates[0];
    if (transition) {
      take(event, transition);
      return;
    }
    const final = layout.finals.find((f) => f.from === current && f.event === event);
    if (final) {
      setCurrent(`final:${final.id}`);
      setLastPath({ key: Date.now(), points: final.points });
      setLog((l) => [{ event, ok: true, text: `${event}: ${labels.get(final.from)} to the end state.` }, ...l].slice(0, 6));
      return;
    }
    const reason =
      spec.rejections?.[`${current}:${event}`] ??
      spec.rejections?.[`*:${event}`] ??
      `There is no ${event} transition out of ${labels.get(current)}, so the event is rejected and the state stays the same.`;
    setLog((l) => [{ event, ok: false, text: reason }, ...l].slice(0, 6));
  };

  const reset = () => {
    setCurrent(spec.initial);
    setLastPath(null);
    setLog([]);
    setPending(null);
  };

  const pad = 24;
  const b = layout.bounds;
  return (
    <div>
      <BlueprintPanel
        viewBox={{ x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2 }}
        label={title}
        description={`State diagram. ${describeState(spec).join(' ')}`}
        describe={describeState(spec)}
        caption={caption}
        legend
      >
        {layout.initialAt && (
          <g>
            <circle cx={layout.initialAt.x} cy={layout.initialAt.y} r={7} fill={LINE} />
            {layout.initialRoute.length > 1 && <Arrow points={layout.initialRoute} />}
          </g>
        )}
        {layout.routed.map((r) => (
          <g key={r.id}>
            <Arrow points={r.points} />
            <EdgeLabelView text={r.label} x={r.labelAt.x} y={r.labelAt.y} anchor={r.anchor} />
          </g>
        ))}
        {layout.finals.map((f) => (
          <g key={f.id}>
            <Arrow points={f.points} />
            <EdgeLabelView text={f.event} x={f.labelAt.x} y={f.labelAt.y} anchor={f.anchor} />
            <circle cx={f.at.x} cy={f.at.y} r={10} fill="none" stroke={current === `final:${f.id}` ? SIGNAL : LINE} strokeWidth={1.5} />
            <circle cx={f.at.x} cy={f.at.y} r={5.5} fill={current === `final:${f.id}` ? SIGNAL : LINE} />
          </g>
        ))}
        {spec.states.map((s) => {
          const r = layout.rects.get(s.id) as Rect;
          const isCurrent = interactive && current === s.id;
          return (
            <g key={s.id}>
              {isCurrent && <rect x={r.x - 4} y={r.y - 4} width={r.w + 8} height={r.h + 8} rx={18} fill="none" stroke={SIGNAL} strokeWidth={2.5} />}
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={14} fill="#FFFFFF" />
              <text x={r.x + r.w / 2} y={r.y + 25} textAnchor="middle" fill="#13233A" style={{ font: DIAGRAM_FONTS.state }}>
                {s.label}
              </text>
            </g>
          );
        })}
        {interactive && lastPath && lastPath.points.length > 1 && <SignalDot key={lastPath.key} points={lastPath.points} />}
      </BlueprintPanel>
      {interactive && (
        <div className="mt-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-ui text-graphite">Fire an event:</span>
            {spec.events.map((event) => (
              <button
                key={event}
                type="button"
                onClick={() => fire(event)}
                disabled={ended}
                className="h-8 rounded-control border border-rule bg-paper px-2.5 font-mono text-[13px] text-ink hover:border-graphite disabled:opacity-40"
              >
                {event}
              </button>
            ))}
            <button type="button" onClick={reset} className="h-8 rounded-control px-2.5 text-ui text-blueprint hover:bg-blueprint-wash">
              Reset
            </button>
          </div>
          {pending && (
            <div className="flex flex-wrap items-center gap-1.5 border-l-[3px] border-signal pl-3" role="group" aria-label={`Which guard holds for ${pending.event}?`}>
              <span className="mr-1 text-ui text-ink">
                <span className="font-mono text-[13px]">{pending.event}</span>: which guard is true right now?
              </span>
              {pending.options.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => take(pending.event, t)}
                  className="h-8 rounded-control border border-rule bg-paper px-2.5 font-mono text-[13px] text-ink hover:border-graphite"
                >
                  {t.guard ? `[${t.guard}]` : 'no guard'}
                </button>
              ))}
              {pending.options.every((t) => t.guard) && (
                <button type="button" onClick={noGuard} className="h-8 rounded-control px-2.5 text-ui text-blueprint hover:bg-blueprint-wash">
                  None of them
                </button>
              )}
            </div>
          )}
          <div className="text-ui" aria-live="polite">
            <p className="text-ink">
              Current state: <strong>{ended ? 'ended' : labels.get(current)}</strong>
            </p>
            {log.length > 0 && (
              <ul className="mt-2 space-y-1">
                {log.map((entry, i) => (
                  <li key={i} className={cn('border-l-[3px] pl-3', entry.ok ? 'border-success text-ink' : 'border-alert text-ink', i > 0 && 'opacity-60')}>
                    {entry.ok ? '' : 'Rejected. '}
                    {entry.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Arrow({ points }: { points: Pt[] }) {
  const tip = points[points.length - 1] as Pt;
  const prev = points[points.length - 2] as Pt;
  return (
    <g>
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={LINE} strokeWidth={1.5} />
      <MarkerShape marker={{ kind: 'arrowOpen', tip, dir: direction(prev, tip) }} />
    </g>
  );
}
