import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { PatternScenePreset, SceneSignal } from '@content/types';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { EdgeLabelView } from '@/components/diagram/UmlDiagram';
import { direction, labelAnchor, pathD, travelKeyframes, type Pt, type Rect } from '@/components/diagram/geometry';
import { useReducedMotion } from '@/lib/hooks';
import {
  SCENE_FONTS,
  badgeRect,
  describeScene,
  isRegion,
  linkPoints,
  sceneAt,
  sceneExtents,
  signalDuration,
  signalPoints,
  stepLabels,
  waveDelays,
  type ResolvedNode,
} from './scene';

const INK = '#13233A';
const MUTED = '#4E5D73';
const ACCENT = '#0F6E7A';
const EASE = [0.22, 1, 0.36, 1] as const;

function NodeShape({ node, focused }: { node: ResolvedNode; focused: boolean }) {
  const { w, h } = node.box;
  switch (node.kind) {
    case 'object':
    case 'item': {
      const big = node.kind === 'object';
      const pad = big ? 12 : 10;
      return (
        <g>
          <rect
            width={w}
            height={h}
            rx={big ? 8 : 6}
            fill={node.ghost ? 'none' : '#FFFFFF'}
            stroke={focused ? SIGNAL : node.ghost ? LINE : 'none'}
            strokeOpacity={focused ? 1 : 0.7}
            strokeWidth={focused ? 2.5 : 1.5}
            strokeDasharray={node.ghost && !focused ? '5 4' : undefined}
          />
          {big && !node.ghost && <rect width={w} height={3} rx={1.5} fill={ACCENT} />}
          <text x={pad} y={big ? 25 : 21} fill={node.ghost ? LINE : INK} style={{ font: big ? SCENE_FONTS.label : SCENE_FONTS.item }}>
            {node.label}
          </text>
          {node.lines.map((line, i) => (
            <text key={i} x={pad} y={(big ? 46 : 38) + i * (big ? 18 : 16)} fill={node.ghost ? LINE : MUTED} fillOpacity={node.ghost ? 0.8 : 1} style={{ font: SCENE_FONTS.line }}>
              {line}
            </text>
          ))}
        </g>
      );
    }
    case 'frame':
    case 'lane':
      return (
        <g>
          <rect
            width={w}
            height={h}
            rx={node.kind === 'frame' ? 12 : 8}
            fill={LINE}
            fillOpacity={node.kind === 'lane' ? 0.07 : 0.025}
            stroke={focused ? SIGNAL : node.kind === 'frame' ? LINE : 'none'}
            strokeOpacity={focused ? 1 : 0.55}
            strokeWidth={focused ? 2.5 : 1.5}
            strokeDasharray={node.ghost ? '6 5' : undefined}
          />
          <text x={12} y={17} fill={focused ? SIGNAL : LINE} fillOpacity={focused ? 1 : 0.9} style={{ font: SCENE_FONTS.region }}>
            {node.label}
          </text>
        </g>
      );
    case 'pointer':
      return (
        <g>
          <rect width={w} height={24} rx={4} fill={SIGNAL} stroke={focused ? LINE : 'none'} strokeWidth={2} />
          <polygon points={`${w / 2 - 6},24 ${w / 2 + 6},24 ${w / 2},30`} fill={SIGNAL} />
          <text x={w / 2} y={16} textAnchor="middle" fill={PANEL} style={{ font: SCENE_FONTS.pointer }}>
            {node.label}
          </text>
        </g>
      );
    case 'note':
      return (
        <g>
          {[node.label, ...node.lines].map((text, i) => (
            <text key={i} x={0} y={13 + i * 18} fill={focused ? SIGNAL : LINE} fillOpacity={focused ? 1 : 0.85} style={{ font: SCENE_FONTS.note }}>
              {text}
            </text>
          ))}
        </g>
      );
  }
}

function LinkLine({ points, label, dashed, focused }: { points: Pt[]; label?: string; dashed?: boolean; focused: boolean }) {
  const end = points[points.length - 1];
  const before = points[points.length - 2];
  if (!end || !before) return null;
  const dir = direction(before, end);
  const perp = { x: -dir.y, y: dir.x };
  const at = (along: number, side: number) => `${end.x - dir.x * along + perp.x * side},${end.y - dir.y * along + perp.y * side}`;
  const color = focused ? SIGNAL : LINE;
  const anchor = labelAnchor(points);
  return (
    <g>
      <path d={pathD(points)} fill="none" stroke={color} strokeOpacity={focused ? 1 : 0.85} strokeWidth={focused ? 2.5 : 1.5} strokeDasharray={dashed ? '6 5' : undefined} />
      <polyline points={`${at(10, 5)} ${at(0, 0)} ${at(10, -5)}`} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      {label && <EdgeLabelView text={label} x={anchor.pt.x} y={anchor.pt.y + 4} />}
    </g>
  );
}

function SignalLabel({ text, rect, delay, reduced }: { text: string; rect: Rect; delay: number; reduced: boolean }) {
  return (
    <motion.g initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: reduced ? 0 : delay }}>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={3} fill={PANEL} />
      <text x={rect.x + 5} y={rect.y + 13} fill={SIGNAL} style={{ font: SCENE_FONTS.signal }}>
        {text}
      </text>
    </motion.g>
  );
}

function SignalPath({ points, signal, delay, reduced, labelRect }: { points: Pt[]; signal: SceneSignal; delay: number; reduced: boolean; labelRect?: Rect }) {
  const end = points[points.length - 1];
  if (!end || points.length < 2) return null;
  const duration = signalDuration(signal);
  const { xs, ys, times } = travelKeyframes(points);
  const hollow = signal.back === true;
  return (
    <g>
      <path d={pathD(points)} fill="none" stroke={SIGNAL} strokeOpacity={0.45} strokeWidth={2} strokeDasharray={hollow ? '4 4' : undefined} />
      {reduced ? (
        <circle cx={end.x} cy={end.y} r={5} fill={hollow ? PANEL : SIGNAL} stroke={SIGNAL} strokeWidth={hollow ? 2 : 0} />
      ) : (
        <motion.circle
          r={5}
          fill={hollow ? PANEL : SIGNAL}
          stroke={SIGNAL}
          strokeWidth={hollow ? 2 : 0}
          initial={{ cx: xs[0], cy: ys[0], opacity: 0 }}
          animate={{ cx: xs, cy: ys, opacity: 1 }}
          transition={{
            cx: { duration, delay, times, ease: 'easeInOut' },
            cy: { duration, delay, times, ease: 'easeInOut' },
            opacity: { duration: 0.15, delay },
          }}
        />
      )}
      {signal.label && labelRect && <SignalLabel text={signal.label} rect={labelRect} delay={delay} reduced={reduced} />}
    </g>
  );
}

function Badge({ rect, text }: { rect: Rect; text: string }) {
  return (
    <g>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={11} fill={PANEL} stroke={SIGNAL} strokeWidth={1.5} />
      <text x={rect.x + rect.w / 2} y={rect.y + 15} textAnchor="middle" fill={SIGNAL} style={{ font: SCENE_FONTS.badge }}>
        {text}
      </text>
    </g>
  );
}

/**
 * The pattern animation player: objects on the blueprint panel, the references between them, and
 * steps that move signal dots, rewrite state and show badges. Every pattern animation except
 * Strategy's is a preset for this one component (see scene.ts for the rules).
 */
export function PatternScene({ preset }: { preset: PatternScenePreset }) {
  const stepper = useStepper(preset.steps.length);
  const reduced = useReducedMotion();
  const index = Math.min(stepper.index, Math.max(preset.steps.length - 1, 0));
  const state = useMemo(() => sceneAt(preset, index), [preset, index]);
  const extents = useMemo(() => sceneExtents(preset), [preset]);
  const describe = useMemo(() => describeScene(preset), [preset]);
  const step = state.step;
  const links = preset.links ?? [];
  const focus = new Set(step.focus ?? []);
  const shown = preset.nodes.map((n) => state.nodes.get(n.id)).filter((n): n is ResolvedNode => n !== undefined && state.visible.has(n.id));
  const layers = [shown.filter((n) => isRegion(n.kind)), shown.filter((n) => !isRegion(n.kind) && n.kind !== 'pointer'), shown.filter((n) => n.kind === 'pointer')];
  const signals = step.signals ?? [];
  const delays = waveDelays(signals);
  const labelSpots = useMemo(() => new Map(stepLabels(preset, index).map((l) => [l.signal, l.rect])), [preset, index]);
  const move = reduced ? { duration: 0 } : { duration: 0.5, ease: EASE, opacity: { duration: 0.25 } };

  const nodeLayer = (nodes: ResolvedNode[]) => (
    <AnimatePresence initial={false}>
      {nodes.map((n) => (
        <motion.g key={n.id} initial={{ opacity: 0, x: n.box.x, y: n.box.y }} animate={{ opacity: 1, x: n.box.x, y: n.box.y }} exit={{ opacity: 0 }} transition={move}>
          <NodeShape node={n} focused={focus.has(n.id)} />
        </motion.g>
      ))}
    </AnimatePresence>
  );

  return (
    <StepFrame stepper={stepper} label={preset.title} caption={step.caption}>
      <BlueprintPanel
        viewBox={extents}
        label={preset.title}
        description={`Step ${index + 1} of ${preset.steps.length}. ${step.code ? `${step.code}. ` : ''}${step.caption}`}
        describe={describe}
        caption={preset.title}
      >
        {step.code && (
          <text x={extents.x + 16} y={extents.y + 26} fill={LINE} style={{ font: SCENE_FONTS.code }}>
            {step.code}
          </text>
        )}
        {nodeLayer(layers[0] ?? [])}
        {links
          .filter((l) => state.visible.has(l.id) && state.visible.has(l.from) && state.visible.has(l.to))
          .map((l) => (
            <LinkLine key={l.id} points={linkPoints(l, state)} label={l.label} dashed={l.dashed} focused={focus.has(l.id)} />
          ))}
        {nodeLayer(layers[1] ?? [])}
        {nodeLayer(layers[2] ?? [])}
        {signals.map((s, i) => (
          <SignalPath key={`${index}-${i}`} points={signalPoints(s, state, links)} signal={s} delay={delays[i] ?? 0} reduced={reduced} labelRect={labelSpots.get(i)} />
        ))}
        {Object.entries(step.badges ?? {}).map(([id, text]) => {
          const node = state.nodes.get(id);
          return node ? (
            <motion.g key={`${index}-${id}`} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: reduced ? 0 : 0.15 }}>
              <Badge rect={badgeRect(node, text)} text={text} />
            </motion.g>
          ) : null;
        })}
      </BlueprintPanel>
    </StepFrame>
  );
}
