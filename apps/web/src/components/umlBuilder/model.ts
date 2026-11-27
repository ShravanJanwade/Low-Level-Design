/**
 * The learner's diagram in the UML builder. Members are kept as the text the learner typed, one per
 * line in UML style ("- items: List<LineItem>", "+ total(): long"), and parsed when needed, so a
 * half-typed line is never lost.
 */
import type { UmlBuilderTask, UmlClass, UmlDiagram, UmlField, UmlMethod, UmlRelation, Visibility } from '@content/types';

export type BuilderClass = {
  id: string;
  name: string;
  kind: UmlClass['kind'];
  x: number; // pixels on the canvas
  y: number;
  fieldsText: string;
  methodsText: string;
};

export type BuilderRelation = {
  id: string;
  from: string;
  to: string;
  kind: UmlRelation['kind'];
  fromMultiplicity?: string;
  toMultiplicity?: string;
  /** Associations only: false makes it two-way (no arrowheads); otherwise one-way, pointing at `to`. */
  navigable?: boolean;
};

/** Kinds whose ends can carry multiplicities. */
export const HAS_MULTIPLICITY = new Set<UmlRelation['kind']>(['association', 'aggregation', 'composition']);

export type BuilderDiagram = { classes: BuilderClass[]; relations: BuilderRelation[] };

export type ParsedLine = { kind: 'field'; field: UmlField } | { kind: 'method'; method: UmlMethod } | { kind: 'error'; text: string };

export const RELATION_KINDS: UmlRelation['kind'][] = ['association', 'dependency', 'inheritance', 'realization', 'aggregation', 'composition'];
export const CLASS_KINDS: UmlClass['kind'][] = ['class', 'abstract', 'interface', 'enum', 'record'];

export const RELATION_LABEL: Record<UmlRelation['kind'], string> = {
  association: 'Association',
  dependency: 'Dependency',
  inheritance: 'Inheritance',
  realization: 'Realization',
  aggregation: 'Aggregation',
  composition: 'Composition',
};

export const CLASS_KIND_LABEL: Record<UmlClass['kind'], string> = {
  class: 'Class',
  abstract: 'Abstract class',
  interface: 'Interface',
  enum: 'Enum',
  record: 'Record',
};

/** Which way each kind of arrow goes, so the direction comes out right. */
export const DIRECTION_HINT: Record<UmlRelation['kind'], { from: string; to: string; note?: string }> = {
  association: { from: 'the class that keeps the reference', to: 'the class it refers to' },
  dependency: { from: 'the class that uses the other', to: 'the class it uses' },
  inheritance: { from: 'the child class', to: 'its parent' },
  realization: { from: 'the class', to: 'the interface it implements' },
  aggregation: { from: 'the whole', to: 'the part', note: 'The hollow diamond sits at the whole.' },
  composition: { from: 'the whole', to: 'the part', note: 'The filled diamond sits at the whole.' },
};

export function directionText(kind: UmlRelation['kind'], lead: string): string {
  const hint = DIRECTION_HINT[kind];
  return `${lead} ${hint.from} to ${hint.to}.${hint.note ? ` ${hint.note}` : ''}`;
}

/**
 * One member line in UML style. No visibility symbol means package-private (~), as in Java.
 * Modifiers may follow the symbol: "+ static count: int", "+ abstract area(): double".
 */
export function parseMemberLine(raw: string): ParsedLine {
  let text = raw.trim();
  let visibility: Visibility = '~';
  const vis = /^([+\-#~])\s*/.exec(text);
  if (vis) {
    visibility = vis[1] as Visibility;
    text = text.slice(vis[0].length);
  }
  let isStatic = false;
  let isAbstract = false;
  let isFinal = false;
  for (let mod = /^(static|abstract|final)\s+/.exec(text); mod; mod = /^(static|abstract|final)\s+/.exec(text)) {
    if (mod[1] === 'static') isStatic = true;
    else if (mod[1] === 'abstract') isAbstract = true;
    else isFinal = true;
    text = text.slice(mod[0].length);
  }
  const method = /^([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*(?::\s*(.+))?$/.exec(text);
  if (method) {
    return {
      kind: 'method',
      method: {
        visibility,
        name: method[1] as string,
        params: (method[2] ?? '').trim().replace(/\s*,\s*/g, ', '),
        returns: (method[3] ?? '').trim(),
        ...(isStatic ? { isStatic } : {}),
        ...(isAbstract ? { isAbstract } : {}),
      },
    };
  }
  const field = /^([A-Za-z_$][\w$]*)\s*:\s*(.+)$/.exec(text);
  if (field) {
    return {
      kind: 'field',
      field: { visibility, name: field[1] as string, type: (field[2] as string).trim(), ...(isStatic ? { isStatic } : {}), ...(isFinal ? { isFinal } : {}) },
    };
  }
  return { kind: 'error', text: raw.trim() };
}

/** Parses a members box; blank lines are skipped and unreadable lines reported by line number. */
export function parseMembers(text: string): { fields: UmlField[]; methods: UmlMethod[]; errors: { line: number; text: string }[] } {
  const fields: UmlField[] = [];
  const methods: UmlMethod[] = [];
  const errors: { line: number; text: string }[] = [];
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const parsed = parseMemberLine(line);
    if (parsed.kind === 'field') fields.push(parsed.field);
    else if (parsed.kind === 'method') methods.push(parsed.method);
    else errors.push({ line: i + 1, text: parsed.text });
  });
  return { fields, methods, errors };
}

export function formatField(f: UmlField): string {
  return `${f.visibility} ${f.isStatic ? 'static ' : ''}${f.name}: ${f.type}`;
}

export function formatMethod(m: UmlMethod): string {
  return `${m.visibility} ${m.isStatic ? 'static ' : ''}${m.isAbstract ? 'abstract ' : ''}${m.name}(${m.params})${m.returns ? `: ${m.returns}` : ''}`;
}

/** The learner's work as a plain class diagram, for the checker and the read-only renderer. */
export function toUmlDiagram(diagram: BuilderDiagram): UmlDiagram {
  return {
    classes: diagram.classes.map((c) => {
      const fields = parseMembers(c.fieldsText);
      const methods = parseMembers(c.methodsText);
      return {
        id: c.id,
        name: c.name.trim(),
        kind: c.kind,
        // A member typed in the wrong box still counts as the member it is.
        fields: [...fields.fields, ...methods.fields],
        methods: [...methods.methods, ...fields.methods],
        x: Math.round(c.x / 8),
        y: Math.round(c.y / 8),
      };
    }),
    relations: diagram.relations.map((r) => ({
      id: r.id,
      from: r.from,
      to: r.to,
      kind: r.kind,
      ...(r.kind === 'association' ? { navigable: r.navigable !== false } : {}),
      ...(HAS_MULTIPLICITY.has(r.kind) && r.fromMultiplicity?.trim() ? { fromMultiplicity: r.fromMultiplicity.trim() } : {}),
      ...(HAS_MULTIPLICITY.has(r.kind) && r.toMultiplicity?.trim() ? { toMultiplicity: r.toMultiplicity.trim() } : {}),
    })),
  };
}

const CARD_STEP_X = 232;
const CARD_STEP_Y = 176;

/** Where the next new card goes: the first free spot on a loose grid. */
export function nextPosition(classes: BuilderClass[], columns = 3): { x: number; y: number } {
  for (let i = 0; ; i += 1) {
    const x = 24 + (i % columns) * CARD_STEP_X;
    const y = 24 + Math.floor(i / columns) * CARD_STEP_Y;
    if (!classes.some((c) => Math.abs(c.x - x) < 120 && Math.abs(c.y - y) < 80)) return { x, y };
  }
}

/** The starting canvas for a drill: one card per palette name, in a grid. */
export function initialDiagram(task: UmlBuilderTask): BuilderDiagram {
  const classes: BuilderClass[] = [];
  for (const [i, name] of (task.palette ?? []).entries()) {
    const at = nextPosition(classes);
    classes.push({ id: `c${i + 1}`, name, kind: 'class', ...at, fieldsText: '', methodsText: '' });
  }
  return { classes, relations: [] };
}

export function newId(prefix: string, taken: { id: string }[]): string {
  const used = new Set(taken.map((t) => t.id));
  for (let n = taken.length + 1; ; n += 1) if (!used.has(`${prefix}${n}`)) return `${prefix}${n}`;
}
