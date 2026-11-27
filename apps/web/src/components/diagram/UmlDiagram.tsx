import { useId, useMemo } from 'react';
import { motion } from 'motion/react';
import type { UmlClass, UmlDiagram as UmlDiagramData } from '@content/types';
import { useHighlight, useReducedMotion } from '@/lib/hooks';
import { useSettings } from '@/store/settings';
import { cn } from '@/lib/util';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from './BlueprintPanel';
import { describeUml } from './describe';
import { pathD, type Pt } from './geometry';
import { measureText, useFontsReady } from './measure';
import { CARD, boundsFor, layoutDiagram, visibleAtStage, type CardLayout, type Marker, type RoutedEdge } from './umlLayout';

/** Thin top edge that marks the kind of a class card (spec section 12). */
const KIND_EDGE: Record<UmlClass['kind'], string> = {
  class: '#13233A',
  abstract: '#4E5D73',
  interface: '#0F6E7A',
  enum: '#B35C00',
  record: '#1A7A4D',
};

const INK = '#13233A';
const GRAPHITE = '#4E5D73';
const RULE = '#D9DEE6';

type Props = {
  diagram: UmlDiagramData;
  stage?: number;
  title: string;
  caption?: React.ReactNode;
  controls?: React.ReactNode;
  /** Hide the toolbar (member style, describe, legend), e.g. in miniatures. */
  bare?: boolean;
  className?: string;
  maxWidth?: number;
  /** Size the panel to the classes visible at this stage instead of the whole diagram. */
  fitStage?: number;
  /** Class and relation ids to ring in signal yellow, e.g. what a hovered line of code creates. */
  highlight?: string[];
  /** Called when a class card is clicked, e.g. to open that class's file. */
  onClassClick?: (cls: UmlClass) => void;
};

export function UmlDiagram({ diagram, stage, title, caption, controls, bare, className, maxWidth, fitStage, highlight, onClassClick }: Props) {
  const fontsReady = useFontsReady();
  const memberStyle = useSettings((s) => s.memberStyle);
  const updateSettings = useSettings((s) => s.update);
  const reduced = useReducedMotion();
  const { symbol, setSymbol } = useHighlight();
  const uid = useId().replace(/:/g, '');

  const layout = useMemo(
    () => layoutDiagram(diagram, memberStyle, measureText),
    // fontsReady re-measures once the real fonts are available
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [diagram, memberStyle, fontsReady],
  );
  const visible = visibleAtStage(diagram, stage);
  const stageData = stage !== undefined ? diagram.stages?.[stage] : undefined;
  const fresh = new Set(!bare && stage !== undefined && stage > 0 ? (stageData?.add ?? []) : []);
  const focus = new Set([...(bare ? [] : (stageData?.focus ?? [])), ...(highlight ?? [])]);
  const isShown = (id: string) => !visible || visible.has(id);

  const pad = 24;
  const fit = fitStage !== undefined ? boundsFor(layout, visibleAtStage(diagram, fitStage)) : layout.bounds;
  const viewBox = {
    x: fit.x - pad,
    y: fit.y - pad,
    w: fit.w + pad * 2,
    h: fit.h + pad * 2,
  };
  const describe = describeUml(diagram, visible);
  const description = `UML class diagram. ${describe.join(' ')}`;

  const toolbar = bare ? undefined : (
    <>
      {controls}
      <button
        type="button"
        className="rounded-control px-2 py-1 text-ui text-blueprint hover:bg-blueprint-wash"
        onClick={() => updateSettings({ memberStyle: memberStyle === 'uml' ? 'java' : 'uml' })}
        aria-label={`Show members in ${memberStyle === 'uml' ? 'Java' : 'UML'} style`}
      >
        {memberStyle === 'uml' ? 'Java style' : 'UML style'}
      </button>
    </>
  );

  return (
    <BlueprintPanel
      viewBox={viewBox}
      label={title}
      description={description}
      minScale={bare ? 0 : undefined}
      maxWidth={maxWidth}
      caption={caption}
      controls={toolbar}
      describe={bare ? undefined : describe}
      legend={!bare}
      className={className}
    >
      <g>
        {layout.edges.map((edge) => (
          <EdgeView key={edge.id} edge={edge} isShown={isShown} fresh={fresh} focus={focus} reduced={reduced} />
        ))}
      </g>
      <g>
        {layout.cards.map((card) =>
          isShown(card.cls.id) ? (
            <CardView
              key={card.cls.id}
              card={card}
              uid={uid}
              fresh={fresh.has(card.cls.id)}
              focused={focus.has(card.cls.id)}
              symbol={symbol}
              reduced={reduced}
              onHover={setSymbol}
              onClick={onClassClick}
            />
          ) : null,
        )}
      </g>
    </BlueprintPanel>
  );
}

function CardView({
  card,
  uid,
  fresh,
  focused,
  symbol,
  reduced,
  onHover,
  onClick,
}: {
  card: CardLayout;
  uid: string;
  fresh: boolean;
  focused: boolean;
  symbol: string | null;
  reduced: boolean;
  onHover: (symbol: string | null) => void;
  onClick?: (cls: UmlClass) => void;
}) {
  const { rect, cls } = card;
  const clipId = `${uid}-clip-${cls.id}`;
  const memberHit = symbol !== null && card.sections.some((s) => s.rows.some((r) => r.name === symbol));
  const highlighted = symbol === cls.name || memberHit;
  const ring = highlighted || focused;
  const animate = fresh && !reduced;
  return (
    <motion.g
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => onHover(cls.name)}
      onMouseLeave={() => onHover(null)}
      onClick={onClick ? () => onClick(cls) : undefined}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <g transform={`translate(${rect.x} ${rect.y})`}>
        {ring && (
          <rect x={-4} y={-4} width={rect.w + 8} height={rect.h + 8} rx={11} fill="none" stroke={SIGNAL} strokeWidth={2.5} />
        )}
        <clipPath id={clipId}>
          <rect width={rect.w} height={rect.h} rx={8} />
        </clipPath>
        <rect width={rect.w} height={rect.h} rx={8} fill="#FFFFFF" />
        <rect width={rect.w} height={3} fill={KIND_EDGE[cls.kind]} clipPath={`url(#${clipId})`} />
        {card.stereotype && (
          <text x={rect.w / 2} y={card.stereoY} textAnchor="middle" fill={GRAPHITE} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
            {card.stereotype}
          </text>
        )}
        <text
          x={rect.w / 2}
          y={card.nameY}
          textAnchor="middle"
          fill={INK}
          style={{ font: `${cls.kind === 'abstract' ? 'italic ' : ''}600 17px "Barlow Semi Condensed"` }}
        >
          {card.title}
        </text>
        {card.sections.map((section, si) => (
          <g key={si}>
            <line x1={0} x2={rect.w} y1={section.y} y2={section.y} stroke={RULE} strokeWidth={1} />
            {section.rows.map((row, ri) => {
              const y = section.y + CARD.compPad + ri * CARD.memberLine + 14;
              const hit = symbol !== null && row.name === symbol;
              return (
                <g key={ri}>
                  {hit && <rect x={4} y={y - 14} width={rect.w - 8} height={19} rx={3} fill="rgba(255,200,50,0.45)" />}
                  <text
                    x={CARD.padX}
                    y={y}
                    fill={INK}
                    textDecoration={row.isStatic ? 'underline' : undefined}
                    style={{ font: `${row.isAbstract ? 'italic ' : ''}400 13px "Atkinson Hyperlegible Mono"` }}
                  >
                    {row.text}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </g>
    </motion.g>
  );
}

function EdgeView({
  edge,
  isShown,
  fresh,
  focus,
  reduced,
}: {
  edge: RoutedEdge;
  isShown: (id: string) => boolean;
  fresh: Set<string>;
  focus: Set<string>;
  reduced: boolean;
}) {
  const visibleRels = edge.relIds.filter(isShown);
  if (visibleRels.length === 0) return null;
  const endpointsShown = edge.tree ? isShown(edge.to) : isShown(edge.from) && isShown(edge.to);
  if (!endpointsShown) return null;
  const isFresh = visibleRels.some((id) => fresh.has(id)) && !reduced;
  const focused = edge.relIds.some((id) => focus.has(id));
  const stroke = focused ? SIGNAL : LINE;
  const dash = edge.dashed ? '6 5' : undefined;

  // A shared inheritance tree lights only the branches of the focused relations, drawn last.
  let segments: { points: Pt[]; stroke: string }[] = edge.segments.map((points) => ({ points, stroke }));
  if (edge.tree) {
    const { tip, busY } = edge.tree;
    const drops = edge.tree.drops.filter((d) => isShown(d.relId));
    const xs = [tip.x, ...drops.map((d) => d.x)];
    const lit = drops.filter((d) => focus.has(d.relId));
    segments = [
      { points: edge.segments[0] as Pt[], stroke },
      {
        points: [
          { x: Math.min(...xs), y: busY },
          { x: Math.max(...xs), y: busY },
        ],
        stroke: LINE,
      },
      ...drops.map((d) => ({
        points: [
          { x: d.x, y: busY },
          { x: d.x, y: d.y },
        ],
        stroke: focus.has(d.relId) ? SIGNAL : LINE,
      })),
      ...lit.map((d) => ({
        points: [
          { x: d.x, y: busY },
          { x: tip.x, y: busY },
        ],
        stroke: SIGNAL,
      })),
    ];
  }

  return (
    <g>
      {segments.map(({ points, stroke: segmentStroke }, i) => (
        <motion.path
          key={i}
          d={pathD(points)}
          fill="none"
          stroke={segmentStroke}
          strokeWidth={1.5}
          strokeDasharray={dash}
          initial={isFresh ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.2, ease: 'easeOut' }}
        />
      ))}
      {edge.markers.map((m, i) => (
        <MarkerShape key={i} marker={m} stroke={stroke} />
      ))}
      {edge.labels.map((label, i) => (
        <EdgeLabelView key={i} text={label.text} x={label.at.x} y={label.at.y} anchor={label.anchor} halo={label.halo} />
      ))}
    </g>
  );
}

export function MarkerShape({ marker, stroke = LINE }: { marker: Marker; stroke?: string }) {
  const { tip, dir } = marker;
  const perp = { x: -dir.y, y: dir.x };
  const at = (along: number, side: number) => `${tip.x - dir.x * along + perp.x * side},${tip.y - dir.y * along + perp.y * side}`;
  switch (marker.kind) {
    case 'triangle':
      return <polygon points={`${at(0, 0)} ${at(12, 7)} ${at(12, -7)}`} fill={PANEL} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" />;
    case 'diamondHollow':
    case 'diamondFilled':
      return (
        <polygon
          points={`${at(0, 0)} ${at(8, 5.5)} ${at(16, 0)} ${at(8, -5.5)}`}
          fill={marker.kind === 'diamondFilled' ? stroke : PANEL}
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      );
    case 'arrowOpen':
      return <polyline points={`${at(10, 5)} ${at(0, 0)} ${at(10, -5)}`} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />;
  }
}

export function EdgeLabelView({ text, x, y, anchor = 'middle', halo = true }: { text: string; x: number; y: number; anchor?: 'start' | 'middle' | 'end'; halo?: boolean }) {
  const width = measureText(text, '400 12px "Atkinson Hyperlegible Next"') + 8;
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width + 4 : x - 4;
  return (
    <g>
      {halo && <rect x={left} y={y - 12} width={width} height={16} rx={3} fill={PANEL} />}
      <text x={x} y={y} textAnchor={anchor} fill={LINE} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
        {text}
      </text>
    </g>
  );
}

/** A small stage switcher for diagrams that build up in parts. */
export function StageTabs({ stages, stage, onChange, label = 'Stage' }: { stages: { caption: string }[]; stage: number; onChange: (stage: number) => void; label?: string }) {
  return (
    <div className="flex flex-wrap gap-1" role="tablist" aria-label="Diagram stages">
      {stages.map((s, i) => (
        <button
          key={s.caption}
          type="button"
          role="tab"
          aria-selected={i === stage}
          onClick={() => onChange(i)}
          className={cn(
            'rounded-control border px-2.5 py-1 text-ui',
            i === stage ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite',
          )}
        >
          {label} {i + 1}
        </button>
      ))}
    </div>
  );
}
