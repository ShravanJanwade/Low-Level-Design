import type { SequenceSpec, StateSpec, UmlClass, UmlDiagram, UmlRelation } from '@content/types';
import { fieldText, methodText } from './umlLayout';

const KIND_WORD: Record<UmlClass['kind'], string> = {
  class: 'class',
  abstract: 'abstract class',
  interface: 'interface',
  enum: 'enum',
  record: 'record',
};

function relationSentence(rel: UmlRelation, name: (id: string) => string): string {
  const from = name(rel.from);
  const to = name(rel.to);
  const many = (m?: string) => (m ? ` (${m})` : '');
  switch (rel.kind) {
    case 'inheritance':
      return `${from} extends ${to}: inheritance, a solid line with a hollow triangle at ${to}.`;
    case 'realization':
      return `${from} implements ${to}: realization, a dashed line with a hollow triangle at ${to}.`;
    case 'dependency':
      return `${from} depends on ${to}${rel.label ? ` (${rel.label})` : ''}: dependency, a dashed line with an open arrowhead at ${to}.`;
    case 'composition':
      return `${from}${many(rel.fromMultiplicity)} owns ${to}${many(rel.toMultiplicity)}: composition, a filled diamond at ${from}; the parts live and die with it.`;
    case 'aggregation':
      return `${from}${many(rel.fromMultiplicity)} has ${to}${many(rel.toMultiplicity)}: aggregation, a hollow diamond at ${from}; the parts can exist on their own.`;
    case 'association':
      return `${from}${many(rel.fromMultiplicity)} is associated with ${to}${many(rel.toMultiplicity)}${rel.label ? ` (${rel.label})` : ''}${
        rel.navigable ? `; ${from} holds a reference to ${to}, shown by the open arrowhead` : ''
      }.`;
  }
}

export function describeUml(diagram: UmlDiagram, visible: Set<string> | null): string[] {
  const shown = (id: string) => !visible || visible.has(id);
  const byId = new Map(diagram.classes.map((c) => [c.id, c]));
  const name = (id: string) => byId.get(id)?.name ?? id;
  const classes = diagram.classes.filter((c) => shown(c.id)).map((c) => {
    const members = [...c.fields.map((f) => fieldText(f, 'uml')), ...c.methods.map((m) => methodText(m, 'uml', c))];
    const constants = c.constants?.length ? ` Constants: ${c.constants.join(', ')}.` : '';
    return `${c.name} (${KIND_WORD[c.kind]}).${constants}${members.length ? ` Members: ${members.join('; ')}.` : ' No members shown.'}`;
  });
  const relations = diagram.relations.filter((r) => shown(r.id)).map((r) => relationSentence(r, name));
  return [...classes, ...relations];
}

export function describeSequence(spec: SequenceSpec): string[] {
  const label = new Map(spec.participants.map((p) => [p.id, p.label]));
  return spec.messages.map((m, i) => {
    const from = label.get(m.from) ?? m.from;
    const to = label.get(m.to) ?? m.to;
    const kind = m.kind === 'sync' ? 'calls' : m.kind === 'async' ? 'sends an asynchronous message to' : m.kind === 'create' ? 'creates' : 'returns to';
    return `${i + 1}. ${from} ${kind} ${to}: ${m.label}.`;
  });
}

export function describeState(spec: StateSpec): string[] {
  const label = new Map(spec.states.map((s) => [s.id, s.label]));
  const lines = [`The machine starts in ${label.get(spec.initial) ?? spec.initial}.`];
  for (const t of spec.transitions) {
    const guard = t.guard ? ` if ${t.guard}` : '';
    const action = t.action ? `, doing ${t.action}` : '';
    lines.push(`From ${label.get(t.from)} on ${t.event}${guard}, go to ${label.get(t.to)}${action}.`);
  }
  for (const f of spec.finals ?? []) lines.push(`From ${label.get(f.from)} on ${f.event}, the machine ends.`);
  return lines;
}
