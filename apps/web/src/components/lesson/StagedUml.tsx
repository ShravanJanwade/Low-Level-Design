import { useEffect, useRef, useState } from 'react';
import type { UmlDiagram as UmlDiagramData } from '@content/types';
import { StageTabs, UmlDiagram } from '@/components/diagram/UmlDiagram';

/**
 * A UML diagram that builds up in stages. Pinned to one stage, it shows the previous stage until it
 * scrolls into view and then animates the new classes and arrows in. With `controls`, the reader
 * steps through every stage.
 */
export function StagedUml({
  diagram,
  stage,
  title,
  caption,
  controls = false,
  stageLabel,
}: {
  diagram: UmlDiagramData;
  stage?: number;
  title: string;
  caption?: string;
  controls?: boolean;
  /** What the stage tabs call each stage: "Stage" by default, "Part" on a problem. */
  stageLabel?: string;
}) {
  const stages = diagram.stages ?? [];
  const last = Math.max(stages.length - 1, 0);
  const target = stage ?? last;
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [chosen, setChosen] = useState(target);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setInView(true);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  const shown = controls ? chosen : inView ? target : Math.max(target - 1, 0);
  const stageCaption = stages[shown]?.caption;
  return (
    <div ref={ref}>
      <UmlDiagram
        diagram={diagram}
        stage={stages.length > 0 ? shown : undefined}
        fitStage={controls || stages.length === 0 ? undefined : target}
        title={title}
        caption={caption ?? stageCaption}
        controls={controls && stages.length > 1 ? <StageTabs stages={stages} stage={chosen} onChange={setChosen} label={stageLabel} /> : undefined}
      />
    </div>
  );
}
