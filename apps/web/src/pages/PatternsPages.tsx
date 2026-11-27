import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { lessonBlocks, lessonNumber, lessonPath, lessonTitle, patterns, problemById, problemPath } from '@content/index';
import { curriculum } from '@content/curriculum';
import { PATTERN_CATALOG, catalogItemByName } from '@content/pattern-catalog';
import { problemOutline } from '@content/problems/outline';
import { isWorked, type Block, type Lesson, type PatternEntry } from '@content/types';
import { ContentLoading } from '@/components/ui/Loading';
import { useLesson, usePattern } from '@/lib/useContent';
import { CodeBlock } from '@/components/code/CodeBlock';
import { BlockView } from '@/components/lesson/BlockView';
import { StagedUml } from '@/components/lesson/StagedUml';
import { isSceneId } from '@/components/visualizers/scene';
import { HighlightProvider } from '@/lib/hooks';
import { MdInline } from '@/lib/markdown';
import { NotFoundPage } from './NotFoundPage';

const FAMILIES = ['creational', 'structural', 'behavioral', 'other'] as const;
const FAMILY_LABEL = { creational: 'Creational', structural: 'Structural', behavioral: 'Behavioral', other: 'Other' } as const;
const FAMILY_MODULE: Partial<Record<PatternEntry['family'], string>> = { creational: 'm5', structural: 'm6', behavioral: 'm7' };

/** The catalog index: every written entry by family, from the metadata alone (no pattern module loads). */
export function PatternsPage() {
  useEffect(() => {
    document.title = 'Patterns | Blueprint LLD';
  }, []);
  const groups = FAMILIES.map((family) => ({ family, items: patterns.filter((p) => p.family === family) })).filter((g) => g.items.length > 0);
  const missing = PATTERN_CATALOG.length - patterns.length;
  return (
    <div className="mx-auto flex max-w-[1080px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex max-w-[70ch] flex-col gap-3">
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Patterns</h1>
        <p className="text-body text-ink">
          Each entry gives the intent in one sentence, an analogy, the UML structure, the objects at work, a minimal Java skeleton, when to use it and when not, real JDK examples, the look-alikes it gets confused with, and the problems that use it.
        </p>
        {missing > 0 && (
          <p className="text-ui text-graphite">
            {patterns.length} of {PATTERN_CATALOG.length} entries are written. The rest arrive with their lessons in Modules 5 to 7.
          </p>
        )}
      </header>
      {groups.map((g) => {
        const module = curriculum.find((m) => m.id === FAMILY_MODULE[g.family]);
        return (
          <section key={g.family} aria-labelledby={`family-${g.family}`} className="flex flex-col gap-4">
            <div className="flex max-w-[70ch] flex-col gap-1">
              <h2 id={`family-${g.family}`} className="font-display text-h2 font-semibold text-ink">
                {FAMILY_LABEL[g.family]} patterns
              </h2>
              {module && <p className="text-ui text-graphite">{module.summary}</p>}
            </div>
            <ul className="grid gap-3 md:grid-cols-2">
              {g.items.map((p) => (
                <li key={p.id}>
                  <Link to={`/patterns/${p.id}`} className="flex h-full flex-col gap-1.5 rounded-panel border border-rule bg-paper p-4 hover:border-graphite">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-h3 font-semibold text-ink">{p.name}</span>
                      <span className="shrink-0 text-ui text-graphite">Lesson {lessonNumber(p.lessonId)}</span>
                    </span>
                    <span className="text-[16px] leading-6 text-ink">{p.intent}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const isAnimation = (id: string): boolean => isSceneId(id) || id === 'strategy-swap';

/**
 * The lesson's runtime animation: a pattern animation from its steps or its Try it list, else its
 * first sequence or state diagram.
 */
function runtimeBlock(lesson: Lesson): Block | undefined {
  const all = lessonBlocks(lesson);
  const steps = isWorked(lesson) ? all : lesson.steps.map((s) => s.diagram);
  const fromSteps = steps.find((b) => b.kind === 'visualizer' && isAnimation(b.id));
  if (fromSteps) return fromSteps;
  const listed = lesson.visualizerIds.find(isAnimation);
  if (listed) {
    const own = all.find((b) => b.kind === 'visualizer' && b.id === listed);
    return own ?? { kind: 'visualizer', id: listed };
  }
  return steps.find((b) => b.kind === 'sequence') ?? steps.find((b) => b.kind === 'state');
}

function AtRunTime({ lessonId }: { lessonId: string }) {
  const lesson = useLesson(lessonId);
  if (lesson.status === 'loading') return <ContentLoading label="Loading the animation" className="min-h-[200px]" />;
  if (lesson.status === 'missing') return null;
  const block = runtimeBlock(lesson.value);
  return block ? <BlockView block={block} /> : null;
}

export function PatternPage() {
  const { patternId = '' } = useParams();
  const meta = patterns.find((p) => p.id === patternId);
  const loaded = usePattern(meta ? patternId : null);
  useEffect(() => {
    if (meta) document.title = `${meta.name} | Blueprint LLD`;
  }, [meta]);
  if (!meta) return <NotFoundPage />;
  if (loaded.status === 'loading') return <ContentLoading label={`Loading ${meta.name}`} />;
  if (loaded.status === 'missing') return <NotFoundPage />;
  const pattern = loaded.value;
  // The catalog entry's list, plus every written problem whose walkthrough says it uses the pattern.
  const problems = problemOutline.filter((p) => pattern.problems.includes(p.title) || Boolean(problemById(p.id)?.patterns.includes(pattern.name)));
  return (
    <HighlightProvider>
      <div className="mx-auto flex max-w-[960px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
        <header className="flex max-w-[70ch] flex-col gap-3">
          <p className="text-ui text-graphite">{FAMILY_LABEL[pattern.family]} pattern</p>
          <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">{pattern.name}</h1>
          <p className="text-body text-ink">{pattern.intent}</p>
          <p className="border-l-[3px] border-blueprint pl-4 text-[17px] leading-7 text-ink">
            <strong>Intuition.</strong> {pattern.analogy}
          </p>
          <Link to={lessonPath(pattern.lessonId)} className="text-ui text-blueprint underline underline-offset-2">
            Read the lesson: {lessonTitle(pattern.lessonId)}
          </Link>
        </header>
        <section className="flex flex-col gap-4" aria-labelledby="structure">
          <h2 id="structure" className="font-display text-h2 font-semibold text-ink">
            Structure
          </h2>
          <StagedUml diagram={pattern.diagram} title={`${pattern.name} structure`} controls />
        </section>
        <section className="flex flex-col gap-4" aria-labelledby="runtime">
          <h2 id="runtime" className="font-display text-h2 font-semibold text-ink">
            At run time
          </h2>
          <AtRunTime lessonId={pattern.lessonId} />
        </section>
        <section className="flex flex-col gap-4" aria-labelledby="skeleton">
          <h2 id="skeleton" className="font-display text-h2 font-semibold text-ink">
            Minimal Java skeleton
          </h2>
          <CodeBlock files={pattern.skeleton} label={`${pattern.name} skeleton`} />
        </section>
        <section className="grid gap-8 md:grid-cols-2" aria-label="When to use it">
          <div className="border-l-[3px] border-success pl-4">
            <h2 className="text-h3 font-bold text-ink">Use it when</h2>
            <ul className="mt-2 list-disc pl-5 text-[17px] leading-7">
              {pattern.useWhen.map((u) => (
                <li key={u}>
                  <MdInline text={u} />
                </li>
              ))}
            </ul>
          </div>
          <div className="border-l-[3px] border-alert pl-4">
            <h2 className="text-h3 font-bold text-ink">Avoid it when</h2>
            <ul className="mt-2 list-disc pl-5 text-[17px] leading-7">
              {pattern.avoidWhen.map((u) => (
                <li key={u}>
                  <MdInline text={u} />
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="flex max-w-[70ch] flex-col gap-3" aria-labelledby="jdk">
          <h2 id="jdk" className="font-display text-h2 font-semibold text-ink">
            In the JDK
          </h2>
          <ul className="flex flex-col gap-3">
            {pattern.inTheJdk.map((j) => (
              <li key={j.api} className="border-l-[3px] border-rule pl-4">
                <p className="font-bold">
                  <MdInline text={j.api} />
                </p>
                <p className="text-[17px] leading-7">
                  <MdInline text={j.explanation} />
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex max-w-[70ch] flex-col gap-3" aria-labelledby="lookalikes">
          <h2 id="lookalikes" className="font-display text-h2 font-semibold text-ink">
            Look-alikes
          </h2>
          <dl className="flex flex-col gap-3">
            {pattern.lookAlikes.map((l) => {
              const other = catalogItemByName(l.pattern);
              const written = other && patterns.some((p) => p.id === other.id);
              return (
                <div key={l.pattern}>
                  <dt className="font-bold">
                    {written && other ? (
                      <Link to={`/patterns/${other.id}`} className="text-blueprint underline underline-offset-2">
                        {l.pattern}
                      </Link>
                    ) : (
                      l.pattern
                    )}
                  </dt>
                  <dd className="text-[17px] leading-7">
                    <MdInline text={l.difference} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
        <section className="flex max-w-[70ch] flex-col gap-3" aria-labelledby="problems">
          <h2 id="problems" className="font-display text-h2 font-semibold text-ink">
            Problems that use it
          </h2>
          {problems.length > 0 ? (
            <>
              <ul className="flex flex-wrap gap-2">
                {problems.map((p) => (
                  <li key={p.id}>
                    <Link to={problemPath(p.id)} className="inline-flex rounded-control border border-rule px-2.5 py-1 text-ui text-ink hover:border-graphite">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-[17px] leading-7">No problem in the bank is built around it; it shows up as a detail inside larger designs.</p>
          )}
        </section>
      </div>
    </HighlightProvider>
  );
}
