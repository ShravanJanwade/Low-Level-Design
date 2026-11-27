import { BaseEdge, Handle, Position, useConnection, useInternalNode, type Edge, type EdgeProps, type InternalNode, type Node, type NodeProps } from '@xyflow/react';
import type { UmlClass, UmlRelation } from '@content/types';
import { LINE, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { EdgeLabelView, MarkerShape } from '@/components/diagram/UmlDiagram';
import { stereotypeOf, type Marker } from '@/components/diagram/umlLayout';
import { cn } from '@/lib/util';
import { parseMemberLine, type BuilderClass } from './model';

export type ClassNodeData = { cls: BuilderClass; flagged: boolean };
export type ClassNodeType = Node<ClassNodeData, 'umlClass'>;
export type UmlEdgeData = { kind: UmlRelation['kind']; flagged: boolean; navigable?: boolean; fromMultiplicity?: string; toMultiplicity?: string };
export type UmlEdgeType = Edge<UmlEdgeData, 'uml'>;

/** Same top edge colors as the read-only diagrams (spec section 12). */
const KIND_EDGE: Record<UmlClass['kind'], string> = {
  class: '#13233A',
  abstract: '#4E5D73',
  interface: '#0F6E7A',
  enum: '#B35C00',
  record: '#1A7A4D',
};

const FLAG = '#FF8A80';

/** Member lines in UML notation: static members underlined, abstract ones in italics. */
function MemberRows({ text }: { text: string }) {
  const lines = text.split('\n').filter((l) => l.trim());
  if (lines.length === 0) return <div className="h-2.5" />;
  return (
    <>
      {lines.map((line, i) => {
        const parsed = parseMemberLine(line);
        if (parsed.kind === 'error') {
          return (
            <div key={i} className="text-[#B3261E] underline decoration-wavy" title="This line is not a field or a method yet">
              {parsed.text}
            </div>
          );
        }
        if (parsed.kind === 'field') {
          const f = parsed.field;
          return (
            <div key={i} className={cn(f.isStatic && 'underline')}>
              {`${f.visibility} ${f.name}: ${f.type}`}
            </div>
          );
        }
        const m = parsed.method;
        return (
          <div key={i} className={cn(m.isStatic && 'underline', m.isAbstract && 'italic')}>
            {`${m.visibility} ${m.name}(${m.params})${m.returns ? `: ${m.returns}` : ''}`}
          </div>
        );
      })}
    </>
  );
}

/** A class card on the builder canvas. Drag it to move; drag its yellow dot to start an arrow. */
export function ClassNode({ id, data, selected }: NodeProps<ClassNodeType>) {
  const connection = useConnection();
  const dropTarget = connection.inProgress && connection.fromNode.id !== id;
  const { cls, flagged } = data;
  const stereotype = stereotypeOf({ kind: cls.kind } as UmlClass);
  return (
    <div
      className={cn(
        'uml-builder-card relative min-w-[140px] max-w-[320px] rounded-[8px] bg-[#ffffff] text-[#13233A] shadow-[0_1px_2px_rgba(0,0,0,0.25)]',
        selected && 'outline-[3px] outline-offset-[3px] outline-[#FFC832] outline-solid',
        flagged && !selected && 'outline-2 outline-offset-[3px] outline-dashed',
        dropTarget && 'outline-2 outline-offset-[3px] outline-[#FFC832] outline-dashed',
      )}
      style={flagged && !selected && !dropTarget ? { outlineColor: FLAG } : undefined}
    >
      <div className="h-[3px] rounded-t-[8px]" style={{ background: KIND_EDGE[cls.kind] }} />
      <div className="px-3 pt-1.5 pb-2 text-center">
        {stereotype && <div className="text-[12px] leading-4 text-[#4E5D73]">{stereotype}</div>}
        <div className={cn('font-display text-[17px] leading-6 font-semibold', cls.kind === 'abstract' && 'italic', !cls.name.trim() && 'text-[#4E5D73]')}>
          {cls.name.trim() || 'Unnamed'}
        </div>
      </div>
      <div className="border-t border-[#D9DEE6] px-3 py-1.5 font-mono text-[13px] leading-5 whitespace-pre">
        <MemberRows text={cls.fieldsText} />
      </div>
      <div className="border-t border-[#D9DEE6] px-3 py-1.5 font-mono text-[13px] leading-5 whitespace-pre">
        <MemberRows text={cls.methodsText} />
      </div>
      <Handle type="source" position={Position.Right} className="uml-builder-source" title="Drag to another class to draw an arrow" />
      {/* While an arrow is being dragged, the whole card accepts it. */}
      <Handle type="target" position={Position.Left} className={cn('uml-builder-target', dropTarget && 'is-open')} isConnectableStart={false} />
    </div>
  );
}

type Box = { x: number; y: number; w: number; h: number };

function boxOf(node: InternalNode): Box {
  return { x: node.internals.positionAbsolute.x, y: node.internals.positionAbsolute.y, w: node.measured.width ?? 0, h: node.measured.height ?? 0 };
}

/** Where the line from a box's center toward a point leaves the box. */
function exitPoint(box: Box, toward: { x: number; y: number }) {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scale = Math.min(Math.abs(box.w / 2 / (dx || 1e-9)), Math.abs(box.h / 2 / (dy || 1e-9)));
  return { x: cx + dx * scale, y: cy + dy * scale };
}

/** A UML relationship drawn straight between the two cards, with the notation from spec section 10. */
export function UmlEdge({ id, source, target, data, selected }: EdgeProps<UmlEdgeType>) {
  const from = useInternalNode(source);
  const to = useInternalNode(target);
  if (!from || !to || !data) return null;
  const a = boxOf(from);
  const b = boxOf(to);
  if (!a.w || !b.w) return null;
  const start = exitPoint(a, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  const end = exitPoint(b, { x: a.x + a.w / 2, y: a.y + a.h / 2 });
  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1;
  const dir = { x: (end.x - start.x) / length, y: (end.y - start.y) / length };
  const back = { x: -dir.x, y: -dir.y };
  const markers: Marker[] = [];
  switch (data.kind) {
    case 'inheritance':
    case 'realization':
      markers.push({ kind: 'triangle', tip: end, dir });
      break;
    case 'association':
      // A two-way association has no arrowheads.
      if (data.navigable !== false) markers.push({ kind: 'arrowOpen', tip: end, dir });
      break;
    case 'dependency':
      markers.push({ kind: 'arrowOpen', tip: end, dir });
      break;
    case 'aggregation':
      markers.push({ kind: 'diamondHollow', tip: start, dir: back });
      break;
    case 'composition':
      markers.push({ kind: 'diamondFilled', tip: start, dir: back });
      break;
  }
  const stroke = selected ? SIGNAL : data.flagged ? FLAG : LINE;
  const dashed = data.kind === 'realization' || data.kind === 'dependency';
  return (
    <>
      <BaseEdge
        id={id}
        path={`M ${start.x} ${start.y} L ${end.x} ${end.y}`}
        style={{ stroke, strokeWidth: selected ? 2.5 : 1.5, strokeDasharray: dashed ? '6 5' : undefined }}
        interactionWidth={18}
      />
      {markers.map((m, i) => (
        <MarkerShape key={i} marker={m} stroke={stroke} />
      ))}
      {/* Multiplicities sit just inside each end, on the same side of the line. */}
      {[
        { text: data.fromMultiplicity, at: start, along: dir },
        { text: data.toMultiplicity, at: end, along: back },
      ].map(({ text, at, along }, i) =>
        text ? <EdgeLabelView key={i} text={text} x={at.x + along.x * 26 - dir.y * 12} y={at.y + along.y * 26 + dir.x * 12 + 4} anchor="middle" /> : null,
      )}
    </>
  );
}
