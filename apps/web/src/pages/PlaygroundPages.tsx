import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { lessonPath, lessonTitle } from '@content/index';
import { ContentLoading } from '@/components/ui/Loading';
import { visualizerById, visualizers, type VisualizerDef, type VisualizerGroup } from '@/components/visualizers/registry';
import { useLoaded } from '@/lib/useContent';
import { HighlightProvider } from '@/lib/hooks';
import { NotFoundPage } from './NotFoundPage';

const GROUPS: VisualizerGroup[] = ['Java objects', 'Pattern animations', 'Concurrency', 'Diagram players'];

export function PlaygroundPage() {
  useEffect(() => {
    document.title = 'Playground | Blueprint LLD';
  }, []);
  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-10 px-4 py-8 sm:px-8 lg:py-12">
      <header className="flex max-w-[70ch] flex-col gap-3">
        <h1 className="font-display text-title-sm font-semibold text-ink sm:text-title">Playground</h1>
        <p className="text-body text-ink">Every visualizer in one place. Each one steps with Previous and Next, or the arrow keys, and has a caption for every step.</p>
      </header>
      {GROUPS.map((group) => (
        <section key={group} aria-labelledby={group} className="flex flex-col gap-3">
          <h2 id={group} className="font-display text-h2 font-semibold text-ink">
            {group}
          </h2>
          <ul className="divide-y divide-rule border-y border-rule">
            {visualizers
              .filter((v) => v.group === group)
              .map((v) => (
                <li key={v.id}>
                  <Link to={`/playground/${v.id}`} className="flex flex-col gap-0.5 py-3 hover:bg-ink-wash sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="w-64 shrink-0 text-[17px] font-bold text-ink">{v.title}</span>
                    <span className="text-ui text-graphite">{v.summary}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** A visualizer's demo, which may first load the lesson it comes from. */
function VisualizerDemo({ viz }: { viz: VisualizerDef }) {
  const demo = useLoaded(viz.id, async () => (await viz.demo()) ?? undefined);
  if (demo.status === 'loading') return <ContentLoading label={`Loading ${viz.title}`} className="min-h-[320px]" />;
  if (demo.status === 'missing') return <p className="text-ui text-graphite">This demo couldn't be loaded. Reload the page to try again.</p>;
  return <>{demo.value}</>;
}

export function VisualizerPage() {
  const { vizId = '' } = useParams();
  const viz = visualizerById(vizId);
  useEffect(() => {
    if (viz) document.title = `${viz.title} | Blueprint LLD`;
  }, [viz]);
  if (!viz) return <NotFoundPage />;
  return (
    <HighlightProvider>
      <div className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-8 sm:px-8 lg:py-12">
        <header className="flex max-w-[70ch] flex-col gap-2">
          <Link to="/playground" className="text-ui text-graphite hover:text-ink">
            Playground
          </Link>
          <h1 className="font-display text-title-sm font-semibold text-ink">{viz.title}</h1>
          <p className="text-body text-ink">{viz.summary}</p>
        </header>
        <VisualizerDemo viz={viz} />
        {viz.lessonIds.length > 0 && (
          <p className="text-ui text-graphite">
            Used in{' '}
            {viz.lessonIds.map((id, i) => (
              <span key={id}>
                {i > 0 && ', '}
                <Link to={lessonPath(id)} className="text-blueprint underline underline-offset-2">
                  {lessonTitle(id)}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
      </div>
    </HighlightProvider>
  );
}
