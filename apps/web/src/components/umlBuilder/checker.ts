/**
 * The rule-based checker for UML builder drills. It matches the learner's classes to the target by
 * name and their arrows by the pair of classes they connect, then gives partial credit:
 *
 * - each class: 1 point for being there, 1 for the right kind (class, interface, …);
 * - each relationship: 1 for connecting the right pair, 1 for the right kind, 1 for the right
 *   direction (associations may point either way);
 * - each member, when the drill checks members: ½ for the name, ¼ for visibility, ¼ for the type;
 * - when the drill checks multiplicity: 1 for each multiplicity the target gives, and an
 *   association counts as right only if it is one-way or two-way as the target is.
 *
 * Classes and arrows that are not in the design cost a point each. Every problem comes back as a
 * specific sentence, such as "ParkingLot *has* its Floor objects and owns them: use composition,
 * not inheritance."
 */
import type { UmlBuilderTask, UmlClass, UmlDiagram, UmlField, UmlMethod, UmlRelation } from '@content/types';

export type CheckIssue = { kind: 'missing' | 'wrong' | 'extra'; message: string; learnerIds: string[] };

export type CheckResult = {
  score: number; // 0..1 after deductions
  earned: number;
  total: number;
  classes: { correct: number; total: number };
  relations: { correct: number; total: number };
  members: { correct: number; total: number } | null;
  issues: CheckIssue[];
  complete: boolean;
};

const CLASS_KIND: Record<UmlClass['kind'], string> = {
  class: 'a class',
  abstract: 'an abstract class',
  interface: 'an interface',
  enum: 'an enum',
  record: 'a record',
};

const VISIBILITY_WORD = { '+': 'public', '-': 'private', '#': 'protected', '~': 'package-private' } as const;

const DIRECTED = new Set<UmlRelation['kind']>(['inheritance', 'realization', 'aggregation', 'composition', 'dependency']);

const normalizeName = (name: string) => name.trim().replace(/<.*$/, '').trim().toLowerCase();
const normalizeType = (type: string) => type.replace(/\s+/g, '').toLowerCase();

function paramTypes(params: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of params) {
    if (ch === '<') depth += 1;
    if (ch === '>') depth -= 1;
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += ch;
  }
  parts.push(current);
  return parts
    .map((p) => (p.includes(':') ? p.slice(p.indexOf(':') + 1) : p))
    .map(normalizeType)
    .filter(Boolean);
}

/** Why the design uses this kind of arrow between the two classes. */
function reason(kind: UmlRelation['kind'], from: string, to: string): string {
  switch (kind) {
    case 'composition':
      return `${from} *has* its ${to} objects and owns them`;
    case 'aggregation':
      return `${from} *has* ${to} objects that also exist on their own`;
    case 'inheritance':
      return `${from} *is a* ${to}`;
    case 'realization':
      return `${from} *implements* ${to}`;
    case 'association':
      return `${from} *knows* ${to} through a field`;
    case 'dependency':
      return `${from} only *uses* ${to} inside a method`;
  }
}

function directionMessage(kind: UmlRelation['kind'], from: string, to: string): string {
  switch (kind) {
    case 'inheritance':
    case 'realization':
      return `The arrow between ${from} and ${to} points the wrong way: it goes from the child, ${from}, to the parent, ${to}.`;
    case 'composition':
    case 'aggregation':
      return `The diamond belongs at the whole: it sits at ${from}, which holds the ${to} objects.`;
    default:
      return `The arrow points the wrong way: ${from} uses ${to}, so it goes from ${from} to ${to}.`;
  }
}

/** Interface methods are abstract by definition, so only other classes are checked for it. */
function sameSignature(target: UmlMethod, learner: UmlMethod, inInterface: boolean): boolean {
  const a = paramTypes(target.params);
  const b = paramTypes(learner.params);
  return (
    a.length === b.length &&
    a.every((t, i) => t === b[i]) &&
    normalizeType(target.returns) === normalizeType(learner.returns) &&
    Boolean(target.isStatic) === Boolean(learner.isStatic) &&
    (inInterface || Boolean(target.isAbstract) === Boolean(learner.isAbstract))
  );
}

/** '*', '0..*' and '0..n' all mean zero or more; '1..1' means 1. */
function normalizeMultiplicity(m: string | undefined): string {
  const text = (m ?? '').replace(/\s+/g, '').toLowerCase().replace(/\bn\b/g, '*');
  if (text === '0..*') return '*';
  const exact = /^(\d+)\.\.(\d+)$/.exec(text);
  return exact && exact[1] === exact[2] ? (exact[1] as string) : text;
}

const oneWay = (r: UmlRelation) => r.navigable === true;

export function checkUmlBuilder(task: UmlBuilderTask, learner: UmlDiagram): CheckResult {
  const target = task.target;
  const issues: CheckIssue[] = [];
  let earned = 0;
  let total = 0;
  let deductions = 0;

  // Classes, matched by name; the first of two same-named classes wins.
  const learnerByName = new Map<string, UmlClass>();
  for (const c of learner.classes) {
    const key = normalizeName(c.name);
    if (key && !learnerByName.has(key)) learnerByName.set(key, c);
  }
  const match = new Map<string, UmlClass>();
  let classesCorrect = 0;
  for (const t of target.classes) {
    total += 2;
    const l = learnerByName.get(normalizeName(t.name));
    if (!l) {
      issues.push({ kind: 'missing', message: `The design needs ${CLASS_KIND[t.kind]} named ${t.name}.`, learnerIds: [] });
      continue;
    }
    match.set(t.id, l);
    earned += 1;
    if (l.kind === t.kind) {
      earned += 1;
      classesCorrect += 1;
    } else {
      issues.push({ kind: 'wrong', message: task.hints?.[t.id] ?? `${t.name} should be ${CLASS_KIND[t.kind]}, not ${CLASS_KIND[l.kind]}.`, learnerIds: [l.id] });
    }
  }
  const matchedIds = new Set([...match.values()].map((c) => c.id));
  for (const c of learner.classes) {
    if (matchedIds.has(c.id)) continue;
    deductions += 1;
    const name = c.name.trim();
    const twin = name && learnerByName.get(normalizeName(name));
    issues.push({
      kind: 'extra',
      message: !name ? 'A class has no name yet.' : twin && twin.id !== c.id ? `There are two classes named ${name}; keep one.` : `${name} is not part of this design.`,
      learnerIds: [c.id],
    });
  }

  // Relationships, matched by the pair of classes they connect.
  const targetName = (id: string) => target.classes.find((c) => c.id === id)?.name ?? id;
  const learnerName = (id: string) => learner.classes.find((c) => c.id === id)?.name.trim() || 'an unnamed class';
  const used = new Set<string>();
  let relationsCorrect = 0;
  for (const t of target.relations) {
    total += 3;
    const a = match.get(t.from);
    const b = match.get(t.to);
    const from = targetName(t.from);
    const to = targetName(t.to);
    const forward = (r: UmlRelation) => r.from === a?.id && r.to === b?.id;
    const candidates = a && b ? learner.relations.filter((r) => !used.has(r.id) && (forward(r) || (r.from === b.id && r.to === a.id))) : [];
    const best =
      candidates.find((r) => r.kind === t.kind && (forward(r) || !DIRECTED.has(t.kind))) ?? candidates.find((r) => r.kind === t.kind) ?? candidates[0];
    if (!best) {
      issues.push({ kind: 'missing', message: `Connect ${from} and ${to}: ${reason(t.kind, from, to)}.`, learnerIds: [] });
      continue;
    }
    used.add(best.id);
    earned += 1;
    const kindRight = best.kind === t.kind;
    const navigability = Boolean(task.checkMultiplicity) && t.kind === 'association' && kindRight;
    // With navigability checked, a one-way association must point the right way, and a two-way one has no arrowheads.
    const directionRight = navigability
      ? oneWay(t)
        ? oneWay(best) && forward(best)
        : !oneWay(best)
      : !DIRECTED.has(t.kind) || forward(best);
    if (kindRight) earned += 1;
    if (directionRight) earned += 1;
    let endsRight = true;
    if (task.checkMultiplicity) {
      const ends: { name: string; target: string | undefined; learner: string | undefined }[] = [
        { name: from, target: t.fromMultiplicity, learner: forward(best) ? best.fromMultiplicity : best.toMultiplicity },
        { name: to, target: t.toMultiplicity, learner: forward(best) ? best.toMultiplicity : best.fromMultiplicity },
      ];
      const wrong = ends.filter((e) => e.target !== undefined && normalizeMultiplicity(e.learner) !== normalizeMultiplicity(e.target));
      for (const e of ends) {
        if (e.target === undefined) continue;
        total += 1;
        if (!wrong.includes(e)) earned += 1;
      }
      if (wrong.length > 0) {
        endsRight = false;
        issues.push({
          kind: 'wrong',
          message: `${from} and ${to}: ${wrong.map((e) => `the ${e.name} end should say ${e.target}`).join(', and ')}.`,
          learnerIds: [best.id],
        });
      }
    }
    if (kindRight && directionRight && endsRight) relationsCorrect += 1;
    if (kindRight && directionRight) {
      // nothing more to say about this relationship
    } else if (!kindRight) {
      const why = reason(t.kind, from, to);
      issues.push({ kind: 'wrong', message: task.hints?.[t.id] ?? `${why}: use ${t.kind}, not ${best.kind}.`, learnerIds: [best.id] });
    } else if (navigability) {
      issues.push({
        kind: 'wrong',
        message: oneWay(t)
          ? oneWay(best)
            ? `The arrowhead belongs at ${to}: ${from} holds the reference, and nobody asks ${to} for its ${from} objects.`
            : `Only ${from} needs to reach ${to}, so make the association one-way, with an arrowhead at ${to}.`
          : `Both directions are used between ${from} and ${to}, so make the association two-way, with no arrowheads.`,
        learnerIds: [best.id],
      });
    } else {
      issues.push({ kind: 'wrong', message: directionMessage(t.kind, from, to), learnerIds: [best.id] });
    }
  }
  for (const r of learner.relations) {
    if (used.has(r.id)) continue;
    deductions += 1;
    issues.push({ kind: 'extra', message: `The ${r.kind} from ${learnerName(r.from)} to ${learnerName(r.to)} is not part of this design.`, learnerIds: [r.id] });
  }

  // Members: by name within the matched class, then visibility and type.
  let members: CheckResult['members'] = null;
  if (task.checkMembers) {
    let correct = 0;
    let count = 0;
    for (const t of target.classes) {
      const l = match.get(t.id);
      for (const f of t.fields) {
        count += 1;
        total += 1;
        if (!l) continue;
        const lf: UmlField | undefined = l.fields.find((x) => x.name.toLowerCase() === f.name.toLowerCase());
        if (!lf) {
          issues.push({ kind: 'missing', message: `${t.name} needs the field ${f.name}.`, learnerIds: [l.id] });
          continue;
        }
        earned += 0.5;
        const visibilityRight = lf.visibility === f.visibility;
        const typeRight = normalizeType(lf.type) === normalizeType(f.type) && Boolean(lf.isStatic) === Boolean(f.isStatic);
        if (visibilityRight) earned += 0.25;
        else issues.push({ kind: 'wrong', message: `${t.name}.${f.name} should be ${VISIBILITY_WORD[f.visibility]} (${f.visibility}).`, learnerIds: [l.id] });
        if (typeRight) earned += 0.25;
        else issues.push({ kind: 'wrong', message: `${t.name}.${f.name} should be ${f.isStatic ? 'a static field ' : ''}of type ${f.type}.`, learnerIds: [l.id] });
        if (visibilityRight && typeRight) correct += 1;
      }
      for (const m of t.methods) {
        count += 1;
        total += 1;
        if (!l) continue;
        const named = l.methods.filter((x) => x.name.toLowerCase() === m.name.toLowerCase());
        const inInterface = t.kind === 'interface';
        const lm = named.find((x) => sameSignature(m, x, inInterface)) ?? named[0];
        const label = m.returns === '' && m.name === t.name ? `the constructor ${m.name}(${m.params})` : `the method ${m.name}`;
        if (!lm) {
          issues.push({ kind: 'missing', message: `${t.name} needs ${label}.`, learnerIds: [l.id] });
          continue;
        }
        earned += 0.5;
        const visibilityRight = lm.visibility === m.visibility;
        const signatureRight = sameSignature(m, lm, inInterface);
        if (visibilityRight) earned += 0.25;
        else issues.push({ kind: 'wrong', message: `${t.name}.${m.name}() should be ${VISIBILITY_WORD[m.visibility]} (${m.visibility}).`, learnerIds: [l.id] });
        if (signatureRight) earned += 0.25;
        else {
          const modifiers = `${m.isStatic ? 'static ' : ''}${m.isAbstract && !inInterface ? 'abstract ' : ''}`;
          issues.push({ kind: 'wrong', message: `${t.name}.${m.name} should look like ${modifiers}${m.name}(${m.params})${m.returns ? `: ${m.returns}` : ''}.`, learnerIds: [l.id] });
        }
        if (visibilityRight && signatureRight) correct += 1;
      }
    }
    members = { correct, total: count };
  }

  const score = total === 0 ? 1 : Math.max(0, earned - deductions) / total;
  return {
    score,
    earned,
    total,
    classes: { correct: classesCorrect, total: target.classes.length },
    relations: { correct: relationsCorrect, total: target.relations.length },
    members,
    issues,
    complete: earned === total && deductions === 0,
  };
}
