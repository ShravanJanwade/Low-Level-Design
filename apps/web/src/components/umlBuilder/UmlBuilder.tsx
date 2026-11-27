import '@xyflow/react/dist/base.css';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
} from '@xyflow/react';
import { ArrowLeftRight, Check, CircleDashed, CircleMinus, CircleX, Trash2 } from 'lucide-react';
import type { UmlBuilderTask, UmlRelation } from '@content/types';
import { CodeBlock } from '@/components/code/CodeBlock';
import { PANEL } from '@/components/diagram/BlueprintPanel';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { buttonClass } from '@/components/ui/primitives';
import { Md, MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';
import { useHydrated } from '@/store/hydration';
import { useUmlBuilder } from '@/store/umlBuilder';
import { ClassNode, UmlEdge, type ClassNodeType, type UmlEdgeType } from './canvas';
import { checkUmlBuilder, type CheckResult } from './checker';
import {
  CLASS_KIND_LABEL,
  CLASS_KINDS,
  directionText,
  RELATION_KINDS,
  RELATION_LABEL,
  HAS_MULTIPLICITY,
  initialDiagram,
  newId,
  nextPosition,
  parseMembers,
  toUmlDiagram,
  type BuilderClass,
  type BuilderDiagram,
} from './model';

const nodeTypes = { umlClass: ClassNode };
const edgeTypes = { uml: UmlEdge };

const field = 'h-9 rounded-control border border-rule bg-paper px-2.5 text-ui text-ink';
const iconButton = 'inline-flex h-8 w-8 items-center justify-center rounded-control text-graphite hover:bg-ink-wash hover:text-ink';

/** What the checker compares: everything except where the cards sit. */
function signature(d: BuilderDiagram): string {
  return JSON.stringify([d.classes.map((c) => [c.id, c.name, c.kind, c.fieldsText, c.methodsText]), d.relations]);
}

function toNode(c: BuilderClass, flagged: boolean): ClassNodeType {
  return {
    id: c.id,
    type: 'umlClass',
    position: { x: c.x, y: c.y },
    data: { cls: c, flagged },
    ariaLabel: `${CLASS_KIND_LABEL[c.kind]} ${c.name.trim() || 'with no name'}`,
  };
}

/**
 * The UML builder: drag classes, add members, connect relationships, then check the diagram
 * against the drill's target for partial credit and specific feedback. The canvas is for the
 * mouse; the class and relationship lists under it do everything from the keyboard.
 */
export default function UmlBuilder({ task, mode = 'drill' }: { task: UmlBuilderTask; mode?: 'drill' | 'free' }) {
  const hydrated = useHydrated(useUmlBuilder);
  if (!hydrated) return <div className="h-[440px] rounded-panel bg-panel" aria-busy="true" aria-label="Loading the UML builder" />;
  return (
    <ReactFlowProvider>
      <Builder task={task} mode={mode} />
    </ReactFlowProvider>
  );
}

/** In "free" mode (mock interviews) there is no checking and no model answer until the round ends. */
function Builder({ task, mode }: { task: UmlBuilderTask; mode: 'drill' | 'free' }) {
  const uid = useId();
  const flow = useReactFlow<ClassNodeType, UmlEdgeType>();
  const starting = useMemo(() => initialDiagram(task), [task]);
  const saved = useUmlBuilder((s) => s.drills[task.id]);
  const saveDiagram = useUmlBuilder((s) => s.saveDiagram);
  const recordCheck = useUmlBuilder((s) => s.recordCheck);
  const resetDrill = useUmlBuilder((s) => s.resetDrill);
  const diagram = saved?.diagram ?? starting;

  const update = useCallback(
    (change: (d: BuilderDiagram) => BuilderDiagram) => {
      const current = useUmlBuilder.getState().drills[task.id]?.diagram ?? starting;
      saveDiagram(task.id, change(current));
    },
    [saveDiagram, starting, task.id],
  );

  const [result, setResult] = useState<{ check: CheckResult; signature: string } | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [tool, setTool] = useState<UmlRelation['kind']>('association');
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [openClass, setOpenClass] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [draft, setDraft] = useState<{ from: string; kind: UmlRelation['kind']; to: string }>({ from: '', kind: 'association', to: '' });

  const current = signature(diagram);
  const fresh = result !== null && result.signature === current;
  const flagged = useMemo(() => new Set(fresh ? result.check.issues.flatMap((i) => i.learnerIds) : []), [fresh, result]);
  const nameOf = useCallback((id: string) => diagram.classes.find((c) => c.id === id)?.name.trim() || 'Unnamed', [diagram.classes]);

  // Cards live in React Flow's state so it can measure and drag them; their content and saved
  // positions come from the diagram.
  const [nodes, setNodes] = useState<ClassNodeType[]>(() => diagram.classes.map((c) => toNode(c, false)));
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;
  useEffect(() => {
    setNodes((previous) => {
      const byId = new Map(previous.map((n) => [n.id, n]));
      return diagram.classes.map((c) => {
        const old = byId.get(c.id);
        if (!old) return toNode(c, flagged.has(c.id));
        const moved = !old.dragging && (old.position.x !== c.x || old.position.y !== c.y);
        return { ...toNode(c, flagged.has(c.id)), ...old, data: { cls: c, flagged: flagged.has(c.id) }, position: moved ? { x: c.x, y: c.y } : old.position, ariaLabel: toNode(c, false).ariaLabel };
      });
    });
  }, [diagram.classes, flagged]);

  const edges: UmlEdgeType[] = diagram.relations.map((r) => ({
    id: r.id,
    source: r.from,
    target: r.to,
    type: 'uml',
    data: {
      kind: r.kind,
      flagged: flagged.has(r.id),
      navigable: r.navigable,
      fromMultiplicity: HAS_MULTIPLICITY.has(r.kind) ? r.fromMultiplicity : undefined,
      toMultiplicity: HAS_MULTIPLICITY.has(r.kind) ? r.toMultiplicity : undefined,
    },
    selected: r.id === selectedEdge,
    ariaLabel: `${RELATION_LABEL[r.kind]} from ${nameOf(r.from)} to ${nameOf(r.to)}`,
  }));

  const onNodesChange = useCallback(
    (changes: NodeChangeset<ClassNodeType>) => {
      setNodes((previous) => changes.applyTo(previous));
      const removed = new Set<string>();
      const moves = new Map<string, { x: number; y: number }>();
      for (const change of changes) {
        if (change.type === 'remove') removed.add(change.id);
        if (change.type === 'select' && change.selected) setOpenClass(change.id);
        if (change.type === 'position' && !change.dragging) {
          const at = change.position ?? nodesRef.current.find((n) => n.id === change.id)?.position;
          if (at) moves.set(change.id, { x: Math.round(at.x), y: Math.round(at.y) });
        }
      }
      if (removed.size === 0 && moves.size === 0) return;
      update((d) => ({
        classes: d.classes.filter((c) => !removed.has(c.id)).map((c) => ({ ...c, ...(moves.get(c.id) ?? {}) })),
        relations: d.relations.filter((r) => !removed.has(r.from) && !removed.has(r.to)),
      }));
    },
    [update],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChangeset<UmlEdgeType>) => {
      const removed = new Set<string>();
      for (const change of changes) {
        if (change.type === 'select') setSelectedEdge((s) => (change.selected ? change.id : s === change.id ? null : s));
        if (change.type === 'remove') removed.add(change.id);
      }
      if (removed.size > 0) update((d) => ({ ...d, relations: d.relations.filter((r) => !removed.has(r.id)) }));
    },
    [update],
  );

  const addRelation = useCallback(
    (from: string, to: string, kind: UmlRelation['kind']) => {
      if (!from || !to || from === to) return;
      update((d) => ({ ...d, relations: [...d.relations, { id: newId('r', d.relations), from, to, kind, ...(kind === 'association' ? { navigable: true } : {}) }] }));
    },
    [update],
  );

  const onConnect = useCallback((c: Connection) => addRelation(c.source, c.target, tool), [addRelation, tool]);

  const addClass = (event: FormEvent) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const id = newId('c', diagram.classes);
    update((d) => ({ ...d, classes: [...d.classes, { id, name, kind: 'class', ...nextPosition(d.classes), fieldsText: '', methodsText: '' }] }));
    setNewName('');
    setOpenClass(id);
    window.setTimeout(() => void flow.fitView({ padding: 0.2, maxZoom: 1, duration: 250 }), 60);
  };

  const editClass = (id: string, patch: Partial<BuilderClass>) => update((d) => ({ ...d, classes: d.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const removeClass = (id: string) =>
    update((d) => ({ classes: d.classes.filter((c) => c.id !== id), relations: d.relations.filter((r) => r.from !== id && r.to !== id) }));
  const editRelation = (id: string, patch: Partial<BuilderDiagram['relations'][number]>) =>
    update((d) => ({ ...d, relations: d.relations.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const removeRelation = (id: string) => update((d) => ({ ...d, relations: d.relations.filter((r) => r.id !== id) }));

  const check = () => {
    const outcome = checkUmlBuilder(task, toUmlDiagram(diagram));
    if (!saved) saveDiagram(task.id, diagram);
    recordCheck(task.id, outcome.score, outcome.complete);
    setResult({ check: outcome, signature: current });
  };

  const reset = () => {
    resetDrill(task.id);
    setResult(null);
    setShowAnswer(false);
    setConfirmReset(false);
    setNodes(starting.classes.map((c) => toNode(c, false)));
    window.setTimeout(() => void flow.fitView({ padding: 0.2, maxZoom: 1 }), 60);
  };

  const submitDraft = (event: FormEvent) => {
    event.preventDefault();
    addRelation(draft.from, draft.to, draft.kind);
  };

  const classOptions = diagram.classes.map((c) => (
    <option key={c.id} value={c.id}>
      {c.name.trim() || 'Unnamed'}
    </option>
  ));

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-[70ch]">
        <p className="text-[17px] font-bold text-ink">{task.title}</p>
        <Md text={task.prompt} className="prose-lld mt-1" />
      </div>
      {task.given && task.given.length > 0 && <CodeBlock files={task.given} label="Code to draw" />}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex items-center gap-2 text-ui text-ink">
          New arrows
          <select className={field} value={tool} onChange={(e) => setTool(e.target.value as UmlRelation['kind'])}>
            {RELATION_KINDS.map((k) => (
              <option key={k} value={k}>
                {RELATION_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <p className="text-ui text-graphite">{directionText(tool, 'Drag the yellow dot from')}</p>
      </div>

      <div className="uml-builder h-[440px] overflow-hidden rounded-panel" style={{ background: PANEL }}>
        <ReactFlow<ClassNodeType, UmlEdgeType>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          isValidConnection={(c) => c.source !== c.target}
          snapToGrid
          snapGrid={[8, 8]}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
          minZoom={0.25}
          maxZoom={1.5}
          zoomOnScroll={false}
          preventScrolling={false}
          deleteKeyCode={['Backspace', 'Delete']}
          aria-label={`Canvas for ${task.title}. The lists under the canvas edit the same diagram with the keyboard.`}
        >
          <Background id={`${uid}-minor`} variant={BackgroundVariant.Lines} gap={8} color="rgba(255,255,255,0.055)" />
          <Background id={`${uid}-major`} variant={BackgroundVariant.Lines} gap={40} color="rgba(255,255,255,0.11)" />
          <Controls showInteractive={false} className="uml-builder-controls" />
        </ReactFlow>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby={`${uid}-classes`} className="flex min-w-0 flex-col gap-3">
          <h3 id={`${uid}-classes`} className="text-ui font-bold text-ink">
            Classes
          </h3>
          <form onSubmit={addClass} className="flex gap-2">
            <input className={cn(field, 'min-w-0 flex-1')} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Class name" aria-label="Name of a new class" />
            <button type="submit" className={buttonClass.secondary} disabled={!newName.trim()}>
              Add class
            </button>
          </form>
          {diagram.classes.length === 0 && <p className="text-ui text-graphite">No classes yet.</p>}
          <ul className="flex flex-col gap-2">
            {diagram.classes.map((c) => {
              const fieldErrors = parseMembers(c.fieldsText).errors;
              const methodErrors = parseMembers(c.methodsText).errors;
              const problems = fieldErrors.length + methodErrors.length;
              return (
                <li key={c.id}>
                  <details
                    open={openClass === c.id}
                    onToggle={(e) => {
                      const open = (e.currentTarget as HTMLDetailsElement).open;
                      setOpenClass((o) => (open ? c.id : o === c.id ? null : o));
                    }}
                    className={cn('rounded-panel border bg-paper', flagged.has(c.id) ? 'border-alert' : 'border-rule')}
                  >
                    <summary className="cursor-pointer px-3 py-2 text-ui text-ink">
                      <span className="font-bold">{c.name.trim() || 'Unnamed'}</span>
                      <span className="text-graphite">, {CLASS_KIND_LABEL[c.kind]}</span>
                      {problems > 0 && <span className="text-alert">, {problems} line{problems === 1 ? '' : 's'} to fix</span>}
                    </summary>
                    <div className="flex flex-col gap-3 border-t border-rule px-3 py-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1 text-small text-graphite">
                          Name
                          <input className={field} value={c.name} onChange={(e) => editClass(c.id, { name: e.target.value })} />
                        </label>
                        <label className="flex flex-col gap-1 text-small text-graphite">
                          Kind
                          <select className={field} value={c.kind} onChange={(e) => editClass(c.id, { kind: e.target.value as BuilderClass['kind'] })}>
                            {CLASS_KINDS.map((k) => (
                              <option key={k} value={k}>
                                {CLASS_KIND_LABEL[k]}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <label className="flex flex-col gap-1 text-small text-graphite">
                        Fields, one per line
                        <textarea
                          className="min-h-[64px] rounded-control border border-rule bg-paper px-2.5 py-1.5 font-mono text-[13px] leading-5 text-ink"
                          value={c.fieldsText}
                          onChange={(e) => editClass(c.id, { fieldsText: e.target.value })}
                          placeholder="- items: List<LineItem>"
                          spellCheck={false}
                        />
                      </label>
                      {fieldErrors.map((e) => (
                        <p key={`f${e.line}`} className="text-small text-alert">
                          Line {e.line} is not a field yet. Write it like <code className="font-mono">- name: Type</code>.
                        </p>
                      ))}
                      <label className="flex flex-col gap-1 text-small text-graphite">
                        Methods, one per line
                        <textarea
                          className="min-h-[64px] rounded-control border border-rule bg-paper px-2.5 py-1.5 font-mono text-[13px] leading-5 text-ink"
                          value={c.methodsText}
                          onChange={(e) => editClass(c.id, { methodsText: e.target.value })}
                          placeholder="+ total(): long"
                          spellCheck={false}
                        />
                      </label>
                      {methodErrors.map((e) => (
                        <p key={`m${e.line}`} className="text-small text-alert">
                          Line {e.line} is not a method yet. Write it like <code className="font-mono">+ name(param: Type): Result</code>.
                        </p>
                      ))}
                      <p className="text-small text-graphite">
                        Start a line with + public, - private, # protected or ~ package-private. Add <code className="font-mono">static</code> or{' '}
                        <code className="font-mono">abstract</code> after the symbol when you need them.
                      </p>
                      <button type="button" className={cn(buttonClass.ghost, 'self-start text-alert')} onClick={() => removeClass(c.id)}>
                        <Trash2 size={15} strokeWidth={1.5} aria-hidden />
                        Delete {c.name.trim() || 'this class'}
                      </button>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby={`${uid}-relations`} className="flex min-w-0 flex-col gap-3">
          <h3 id={`${uid}-relations`} className="text-ui font-bold text-ink">
            Relationships
          </h3>
          <form onSubmit={submitDraft} className="flex flex-col gap-2">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <select className={field} aria-label="From" value={draft.from} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}>
                <option value="">From…</option>
                {classOptions}
              </select>
              <select className={field} aria-label="Kind of relationship" value={draft.kind} onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value as UmlRelation['kind'] }))}>
                {RELATION_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {RELATION_LABEL[k]}
                  </option>
                ))}
              </select>
              <select className={field} aria-label="To" value={draft.to} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}>
                <option value="">To…</option>
                {classOptions}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="submit" className={buttonClass.secondary} disabled={!draft.from || !draft.to || draft.from === draft.to}>
                Add relationship
              </button>
              <span className="text-small text-graphite">{directionText(draft.kind, 'From')}</span>
            </div>
          </form>
          {diagram.relations.length === 0 && <p className="text-ui text-graphite">No relationships yet.</p>}
          {diagram.relations.some((r) => HAS_MULTIPLICITY.has(r.kind)) && (
            <p className="text-small text-graphite">The small box at each end is that end's multiplicity: how many of that class take part, such as 1, 0..1, * or 1..*.</p>
          )}
          <ul className="flex flex-col gap-2">
            {diagram.relations.map((r) => (
              <li
                key={r.id}
                className={cn(
                  'flex flex-wrap items-center gap-2 rounded-panel border bg-paper px-3 py-2 text-ui text-ink',
                  flagged.has(r.id) ? 'border-alert' : r.id === selectedEdge ? 'border-blueprint' : 'border-rule',
                )}
              >
                {HAS_MULTIPLICITY.has(r.kind) && (
                  <input
                    className={cn(field, 'h-8 w-14 px-1 text-center font-mono text-[13px]')}
                    value={r.fromMultiplicity ?? ''}
                    placeholder="–"
                    aria-label={`Multiplicity at the ${nameOf(r.from)} end`}
                    onChange={(e) => editRelation(r.id, { fromMultiplicity: e.target.value })}
                  />
                )}
                <span className="font-bold">{nameOf(r.from)}</span>
                <select
                  className={cn(field, 'h-8')}
                  value={r.kind}
                  aria-label={`Kind of the relationship from ${nameOf(r.from)} to ${nameOf(r.to)}`}
                  onChange={(e) => {
                    const kind = e.target.value as UmlRelation['kind'];
                    editRelation(r.id, { kind, ...(kind === 'association' && r.navigable === undefined ? { navigable: true } : {}) });
                  }}
                >
                  {RELATION_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {RELATION_LABEL[k]}
                    </option>
                  ))}
                </select>
                <span className="font-bold">{nameOf(r.to)}</span>
                {HAS_MULTIPLICITY.has(r.kind) && (
                  <input
                    className={cn(field, 'h-8 w-14 px-1 text-center font-mono text-[13px]')}
                    value={r.toMultiplicity ?? ''}
                    placeholder="–"
                    aria-label={`Multiplicity at the ${nameOf(r.to)} end`}
                    onChange={(e) => editRelation(r.id, { toMultiplicity: e.target.value })}
                  />
                )}
                {r.kind === 'association' && (
                  <select
                    className={cn(field, 'h-8')}
                    value={r.navigable === false ? 'two' : 'one'}
                    aria-label={`Direction of the association between ${nameOf(r.from)} and ${nameOf(r.to)}`}
                    onChange={(e) => editRelation(r.id, { navigable: e.target.value === 'one' })}
                  >
                    <option value="one">One-way, to {nameOf(r.to)}</option>
                    <option value="two">Two-way</option>
                  </select>
                )}
                <span className="ml-auto flex">
                  <button type="button" className={iconButton} onClick={() => editRelation(r.id, { from: r.to, to: r.from })} aria-label={`Swap direction: ${nameOf(r.to)} to ${nameOf(r.from)}`} title="Swap direction">
                    <ArrowLeftRight size={16} strokeWidth={1.5} aria-hidden />
                  </button>
                  <button type="button" className={iconButton} onClick={() => removeRelation(r.id)} aria-label={`Delete the relationship from ${nameOf(r.from)} to ${nameOf(r.to)}`} title="Delete">
                    <Trash2 size={16} strokeWidth={1.5} aria-hidden />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-4">
        {mode === 'drill' && (
          <button type="button" className={buttonClass.primary} onClick={check}>
            Check my diagram
          </button>
        )}
        {mode === 'drill' && saved?.checkedAt && (
          <button type="button" className={buttonClass.secondary} aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>
            {showAnswer ? 'Hide the model answer' : 'Show the model answer'}
          </button>
        )}
        {confirmReset ? (
          <span className="flex items-center gap-2 text-ui text-ink">
            Clear your diagram?
            <button type="button" className={cn(buttonClass.ghost, 'text-alert')} onClick={reset}>
              Clear it
            </button>
            <button type="button" className={buttonClass.ghost} onClick={() => setConfirmReset(false)}>
              Keep it
            </button>
          </span>
        ) : (
          <button type="button" className={buttonClass.ghost} onClick={() => setConfirmReset(true)}>
            Start over
          </button>
        )}
        {saved?.bestScore != null && <span className="ml-auto text-ui text-graphite tabular-nums">Best so far: {Math.round(saved.bestScore * 100)}%</span>}
      </div>

      {result && <CheckReport result={result.check} stale={!fresh} />}
      {showAnswer && <UmlDiagram diagram={task.target} title={`Model answer: ${task.title}`} caption="One correct diagram. Where the cards sit does not matter." />}
    </div>
  );
}

const ISSUE_ICON = { missing: CircleDashed, wrong: CircleX, extra: CircleMinus } as const;

function CheckReport({ result, stale }: { result: CheckResult; stale: boolean }) {
  const percent = Math.round(result.score * 100);
  return (
    <div className={cn('rounded-panel border p-4', result.complete ? 'border-success bg-success-wash' : 'border-rule bg-paper', stale && 'opacity-60')} aria-live="polite">
      <p className="flex items-center gap-2 text-[17px] font-bold text-ink">
        {result.complete && <Check size={18} strokeWidth={1.5} className="text-success" aria-hidden />}
        {result.complete ? 'Every class and relationship matches.' : `${percent}% of the design is right.`}
      </p>
      <p className="mt-1 text-ui text-graphite tabular-nums">
        Classes: {result.classes.correct} of {result.classes.total}. Relationships: {result.relations.correct} of {result.relations.total}.
        {result.members && ` Members: ${result.members.correct} of ${result.members.total}.`}
        {stale && ' You have changed the diagram since this check.'}
      </p>
      {result.issues.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {result.issues.map((issue, i) => {
            const Icon = ISSUE_ICON[issue.kind];
            return (
              <li key={i} className="flex gap-2 text-ui text-ink">
                <Icon size={16} strokeWidth={1.5} className={cn('mt-0.5 shrink-0', issue.kind === 'missing' ? 'text-graphite' : 'text-alert')} aria-hidden />
                <span>
                  <span className="sr-only">{issue.kind === 'missing' ? 'Missing: ' : issue.kind === 'wrong' ? 'Wrong: ' : 'Not in the design: '}</span>
                  <MdInline text={issue.message} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
