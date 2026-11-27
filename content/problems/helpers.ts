/**
 * Helpers for problem modules in content/problems/bank/. A part's Java comes from its verified
 * exercise folder, java-content/problems/<problem>/p<n>, so the code on screen is the code CI ran.
 * See docs/CONTENT-GUIDE.md, section 13.
 */
import type { JavaFileRef, ProblemPart, UmlDiagram } from '../types';
import { exerciseBundle } from '../java';

const PART_IDS = ['P1', 'P2', 'P3'] as const;

type PartFields = Pick<ProblemPart, 'requirement' | 'brief' | 'hints' | 'solutionNotes'> & { openFirst?: string };

const copy = (files: { path: string; source: string }[]): JavaFileRef[] => files.map((f) => ({ path: f.path, source: f.source }));

/**
 * One part of a problem. Its Java, main class, repeat count and unchanged files come from
 * java-content/problems/<problemId>/p<part>, and its diagram is the problem's staged class diagram
 * cut at this part's stage.
 */
export function problemPart(problemId: string, part: 1 | 2 | 3, diagram: UmlDiagram, fields: PartFields): ProblemPart {
  const exerciseId = `${problemId}-p${part}`;
  const bundle = exerciseBundle(exerciseId);
  return {
    id: PART_IDS[part - 1]!,
    requirement: fields.requirement,
    brief: fields.brief,
    solutionNotes: fields.solutionNotes,
    exerciseId,
    mainClass: bundle.meta.mainClass ?? bundle.solutionMainClass ?? '',
    ...(fields.openFirst ? { openFirst: fields.openFirst } : {}),
    starter: copy(bundle.starter),
    visibleTests: copy(bundle.visibleTests),
    hiddenTests: copy(bundle.hiddenTests),
    designChecks: copy(bundle.designChecks),
    solution: copy(bundle.solution),
    ...(bundle.meta.repeat ? { repeatRuns: bundle.meta.repeat.runs } : {}),
    ...(bundle.meta.unchangedFiles?.length ? { unchangedFiles: bundle.meta.unchangedFiles } : {}),
    hints: fields.hints,
    diagram: diagramAtStage(diagram, part - 1),
  };
}

/** What the last part's demo printed when CI ran it. */
export function demoOutput(exerciseId: string): string | null {
  return exerciseBundle(exerciseId).solutionStdout;
}

/**
 * The class diagram as it stands at the end of a stage: classes and relations added by that stage or
 * earlier, with members marked `since` a later stage left out. The result has no stages.
 */
export function diagramAtStage(diagram: UmlDiagram, stage: number): UmlDiagram {
  const stages = diagram.stages ?? [];
  const staged = new Set(stages.flatMap((s) => s.add));
  const shown = new Set(stages.slice(0, stage + 1).flatMap((s) => s.add));
  const visible = (id: string) => !staged.has(id) || shown.has(id);
  const upTo = <T extends { since?: number }>(members: T[]) => members.filter((m) => (m.since ?? 0) <= stage);
  const classes = diagram.classes.filter((c) => visible(c.id)).map((c) => ({ ...c, fields: upTo(c.fields), methods: upTo(c.methods) }));
  const ids = new Set(classes.map((c) => c.id));
  return { classes, relations: diagram.relations.filter((r) => visible(r.id) && ids.has(r.from) && ids.has(r.to)) };
}

/** The files with these names or paths, in the order given; for an extension's "before" and "after". */
export function pickFiles(files: JavaFileRef[], names: string[]): JavaFileRef[] {
  const matches = (f: JavaFileRef, name: string) => f.path === name || f.path.endsWith(`/${name}`);
  return names.flatMap((name) => files.filter((f) => matches(f, name)).map((f) => ({ path: f.path, source: f.source })));
}
