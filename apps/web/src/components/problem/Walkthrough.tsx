import { Link } from 'react-router';
import type { Problem } from '@content/types';
import { lessonPath } from '@content/index';
import { catalogItemByName } from '@content/pattern-catalog';
import { DESIGN_TECHNIQUES } from '@content/problems/rubric';
import { CodeBlock } from '@/components/code/CodeBlock';
import { SnapshotDiff } from '@/components/code/DiffView';
import { SequenceDiagram } from '@/components/diagram/SequenceDiagram';
import { StateDiagram } from '@/components/diagram/StateDiagram';
import { ImportanceChip } from '@/components/interview/AskInterviewer';
import { FollowUp, Section, type SectionLink } from '@/components/lesson/pageParts';
import { StagedUml } from '@/components/lesson/StagedUml';
import { DataTable } from '@/components/ui/primitives';
import { Md, MdInline } from '@/lib/markdown';
import { problemProgress, useProblems } from '@/store/problems';
import { RubricCheck } from './RubricCheck';

/** The sixteen walkthrough sections, always in this order (spec section 7). */
export const WALKTHROUGH_SECTIONS: SectionLink[] = [
  { id: 'w-clarify', label: 'Clarifying questions' },
  { id: 'w-requirements', label: 'Requirements' },
  { id: 'w-api', label: 'Use cases and the API' },
  { id: 'w-entities', label: 'Entities and relationships' },
  { id: 'w-diagram', label: 'The class diagram' },
  { id: 'w-patterns', label: 'Patterns' },
  { id: 'w-flow', label: 'How it runs' },
  { id: 'w-solution', label: 'The full solution' },
  { id: 'w-concurrency', label: 'Concurrency' },
  { id: 'w-edges', label: 'Edge cases and validation' },
  { id: 'w-tests', label: 'Tests' },
  { id: 'w-extensions', label: 'Extensions and follow-ups' },
  { id: 'w-cost', label: 'Cost of the core operations' },
  { id: 'w-mistakes', label: 'Common mistakes' },
  { id: 'w-levels', label: 'What each level shows' },
  { id: 'w-rubric', label: 'Score yourself' },
];

const title = (id: string) => WALKTHROUGH_SECTIONS.find((s) => s.id === id)?.label ?? id;

/** A pattern or technique name, linked to its catalog page or to the lesson that teaches it. */
export function PatternName({ name }: { name: string }) {
  const item = catalogItemByName(name);
  const lesson = DESIGN_TECHNIQUES[name];
  const to = item ? `/patterns/${item.id}` : lesson ? lessonPath(lesson) : null;
  return to ? (
    <Link to={to} className="font-bold text-blueprint underline underline-offset-2">
      {name}
    </Link>
  ) : (
    <span className="font-bold">{name}</span>
  );
}

function BulletList({ items, tone }: { items: string[]; tone?: 'alert' }) {
  if (tone === 'alert') {
    return (
      <ul className="flex flex-col gap-3">
        {items.map((m) => (
          <li key={m} className="prose-lld border-l-[3px] border-alert pl-4">
            <MdInline text={m} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="prose-lld list-disc pl-6">
      {items.map((item) => (
        <li key={item}>
          <MdInline text={item} />
        </li>
      ))}
    </ul>
  );
}

const LEVEL_NAMES = { entry: 'Entry level', mid: 'Mid level', senior: 'Senior' } as const;

/** The walkthrough: how a strong candidate solves the problem, section by section. */
export function Walkthrough({ problem }: { problem: Problem }) {
  const w = problem.walkthrough;
  const last = problem.parts[problem.parts.length - 1]!;
  const marks = useProblems((s) => problemProgress(s.problems, problem.id).rubric);
  const update = useProblems((s) => s.update);
  const shaping = problem.askTheInterviewer.filter((q) => q.importance !== 'irrelevant').sort((a, b) => Number(b.importance === 'mustAsk') - Number(a.importance === 'mustAsk'));

  return (
    <div className="flex flex-col gap-14">
      <Section id="w-clarify" title={title('w-clarify')}>
        <p className="prose-lld text-ink">The questions that shaped the design, with the interviewer's answers.</p>
        <ul className="flex flex-col divide-y divide-rule border-y border-rule">
          {shaping.map((q) => (
            <li key={q.q} className="flex flex-col gap-1.5 py-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <ImportanceChip importance={q.importance} />
                <span className="text-[16px] leading-6 font-bold text-ink">
                  <MdInline text={q.q} />
                </span>
              </div>
              <p className="text-[16px] leading-6 text-ink">
                <span className="text-graphite">Interviewer: </span>
                <MdInline text={q.answer} />
              </p>
              <Md text={q.why} className="text-ui text-graphite" />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="w-requirements" title={title('w-requirements')} wide>
        <div className="grid gap-6 md:grid-cols-3">
          {(
            [
              ['Functional', w.requirements.functional],
              ['Non-functional', w.requirements.nonFunctional],
              ['Out of scope', w.requirements.outOfScope],
            ] as const
          ).map(([label, items]) => (
            <div key={label} className="flex flex-col gap-2">
              <h3 className="text-h3 font-bold text-ink">{label}</h3>
              <BulletList items={[...items]} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="w-api" title={title('w-api')}>
        <div className="flex flex-col gap-2">
          <h3 className="text-h3 font-bold text-ink">Use cases</h3>
          <ol className="prose-lld list-decimal pl-6">
            {w.useCases.map((u) => (
              <li key={u}>
                <MdInline text={u} />
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-h3 font-bold text-ink">The public API</h3>
          <ul className="flex flex-col gap-3">
            {w.api.map((a) => (
              <li key={a.signature} className="flex flex-col gap-1">
                <code className="self-start rounded-control bg-panel px-2 py-1 font-mono text-[14px] leading-6 break-all text-ink">{a.signature}</code>
                <span className="prose-lld text-ink">
                  <MdInline text={a.description} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="w-entities" title={title('w-entities')}>
        <dl className="flex flex-col divide-y divide-rule border-y border-rule">
          {w.entities.map((e) => (
            <div key={e.name} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:gap-4">
              <dt className="shrink-0 font-mono text-[15px] text-ink sm:w-48">{e.name}</dt>
              <dd className="prose-lld text-ink">
                <MdInline text={e.why} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="prose-lld text-graphite">The class diagram below shows how they relate, part by part.</p>
      </Section>

      <Section id="w-diagram" title={title('w-diagram')} wide>
        <p className="prose-lld text-ink">Step through the parts to see what each requirement added. New classes and arrows animate in.</p>
        <StagedUml diagram={w.diagram} title={`${problem.title}: class diagram`} controls stageLabel="Part" />
      </Section>

      <Section id="w-patterns" title={title('w-patterns')}>
        <div className="flex flex-col gap-3">
          <h3 className="text-h3 font-bold text-ink">Used, and why</h3>
          <ul className="flex flex-col gap-3">
            {w.patternsUsed.map((p) => (
              <li key={p.pattern} className="prose-lld border-l-[3px] border-success/60 pl-4">
                <PatternName name={p.pattern} />: <MdInline text={p.why} />
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-h3 font-bold text-ink">Deliberately not used, and why</h3>
          <ul className="flex flex-col gap-3">
            {w.patternsNotUsed.map((p) => (
              <li key={p.pattern} className="prose-lld border-l-[3px] border-rule pl-4">
                <PatternName name={p.pattern} />: <MdInline text={p.why} />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="w-flow" title={title('w-flow')} wide>
        <SequenceDiagram spec={w.sequence} title={`${problem.title}: the main flow`} caption={w.sequence.description} />
        {w.states && <StateDiagram spec={w.states} title={`${problem.title}: states`} caption={w.states.description} />}
      </Section>

      <Section id="w-solution" title={title('w-solution')} wide>
        <p className="prose-lld text-ink">
          The reference solution at the end of Part {problem.parts.length}, file by file. Turn on line notes for the key lines, and run the demo to see every part working.
        </p>
        <CodeBlock files={w.solution} runnable mainClass={last.mainClass} output={w.demoOutput} lineNotes={w.solutionNotes} label={`${problem.title}: full solution`} />
      </Section>

      <Section id="w-concurrency" title={title('w-concurrency')}>
        <Md text={w.concurrency ?? ''} className="prose-lld" />
      </Section>

      <Section id="w-edges" title={title('w-edges')}>
        <BulletList items={w.edgeCases} />
      </Section>

      <Section id="w-tests" title={title('w-tests')} wide>
        <DataTable columns={['Test', 'What it proves']} rows={w.testsExplained.map((t) => [t.test, t.proves])} caption={`From Part ${problem.parts.length}'s visible and hidden tests.`} />
      </Section>

      <Section id="w-extensions" title={title('w-extensions')} wide>
        {w.extensions.map((e) => (
          <div key={e.whatIf} className="flex flex-col gap-3">
            <h3 className="text-h3 font-bold text-ink">
              <MdInline text={e.whatIf} />
            </h3>
            <Md text={e.change} className="prose-lld" />
            <SnapshotDiff before={e.before} after={e.after} beforeLabel="Before" afterLabel="After" />
          </div>
        ))}
        <div>
          <h3 className="text-h3 font-bold text-ink">Follow-up questions</h3>
          <ul className="mt-2">
            {problem.followUps.map((f) => (
              <FollowUp key={f.q} q={f.q} a={f.a} />
            ))}
          </ul>
        </div>
      </Section>

      <Section id="w-cost" title={title('w-cost')} wide>
        <DataTable columns={['Operation', 'Time', 'Space']} rows={(w.complexity ?? []).map((c) => [c.operation, c.time, c.space])} />
      </Section>

      <Section id="w-mistakes" title={title('w-mistakes')}>
        <BulletList items={w.mistakes} tone="alert" />
      </Section>

      <Section id="w-levels" title={title('w-levels')} wide>
        <div className="grid gap-4 md:grid-cols-3">
          {w.levelSignals.map((l) => (
            <div key={l.level} className="flex flex-col gap-2 rounded-panel border border-rule p-4">
              <h3 className="text-h3 font-bold text-ink">{LEVEL_NAMES[l.level]}</h3>
              <BulletList items={l.signals} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="w-rubric" title={title('w-rubric')} wide>
        <p className="prose-lld text-ink">Mark each item honestly against your own attempt. Your marks stay in this browser.</p>
        <RubricCheck id={problem.id} rubric={problem.rubric} marks={marks} onMark={(i, mark) => update(problem.id, (p) => ({ ...p, rubric: { ...p.rubric, [i]: mark } }))} />
      </Section>
    </div>
  );
}
