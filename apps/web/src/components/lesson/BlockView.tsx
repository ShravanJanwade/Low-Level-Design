import { lazy, Suspense } from 'react';
import type { Block, VisualizerPreset } from '@content/types';
import { CodeBlock } from '@/components/code/CodeBlock';
import { DecisionFlowchart } from '@/components/diagram/DecisionFlowchart';
import { SequenceDiagram } from '@/components/diagram/SequenceDiagram';
import { StateDiagram } from '@/components/diagram/StateDiagram';
import { QuestionView } from '@/components/quiz/Quiz';
import { Callout } from '@/components/ui/Callout';
import { DataTable } from '@/components/ui/primitives';
import { AskInterviewer } from '@/components/interview/AskInterviewer';
import { CardDeck } from '@/components/interview/CardDeck';
import { TimeBudget } from '@/components/interview/TimeBudget';
import { QuickRefTable } from '@/components/reference/QuickRefTable';
import { visualizerById } from '@/components/visualizers/registry';
import { Md, MdInline } from '@/lib/markdown';
import { cn } from '@/lib/util';
import { StagedUml } from './StagedUml';
import { UmlCodeLinker } from './UmlCodeLinker';

/** React Flow loads only when a lesson actually has a UML builder drill. */
const UmlBuilder = lazy(() => import('@/components/umlBuilder/UmlBuilder'));

export function UmlBuilderBlock({ task }: { task: Extract<Block, { kind: 'umlBuilder' }>['task'] }) {
  return (
    <Suspense fallback={<div className="h-[440px] rounded-panel bg-panel" aria-busy="true" aria-label="Loading the UML builder" />}>
      <UmlBuilder task={task} />
    </Suspense>
  );
}

function QuickCheck({ question }: { question: Extract<Block, { kind: 'quickCheck' }>['question'] }) {
  return (
    <div className="rounded-panel border border-rule p-4">
      <p className="mb-3 text-ui font-bold text-ink">
        Quick check: <MdInline text={question.prompt} />
      </p>
      <QuestionView question={question} onResult={() => undefined} />
    </div>
  );
}

export function VisualizerBlock({ id, preset, caption }: { id: string; preset?: VisualizerPreset; caption?: string }) {
  const def = visualizerById(id);
  if (!def) return null;
  return (
    <div>
      {def.render?.(preset)}
      {caption && (
        <p className="mt-2 text-ui text-graphite">
          <MdInline text={caption} />
        </p>
      )}
    </div>
  );
}

/** Renders any content block from the content model. */
export function BlockView({ block, className }: { block: Block; className?: string }) {
  switch (block.kind) {
    case 'prose':
      return <Md text={block.md} className={cn('prose-lld', className)} />;
    case 'callout':
      return <Callout tone={block.tone} md={block.md} className={className} />;
    case 'uml':
      return <StagedUml diagram={block.diagram} stage={block.stage} title={block.title ?? block.caption} caption={block.caption} />;
    case 'sequence':
      return <SequenceDiagram spec={block.spec} title={block.title ?? block.caption} caption={block.caption} />;
    case 'state':
      return <StateDiagram spec={block.spec} title={block.title ?? block.caption} caption={block.caption} />;
    case 'visualizer':
      return <VisualizerBlock id={block.id} preset={block.preset} caption={block.caption} />;
    case 'code':
      return <CodeBlock files={block.files} runnable={block.runnable} mainClass={block.mainClass} output={block.output} caption={block.caption} />;
    case 'table':
      return <DataTable columns={block.columns} rows={block.rows} caption={block.caption} />;
    case 'decision':
      return <DecisionFlowchart tree={block.tree} title={block.title} caption={block.caption} />;
    case 'quickCheck':
      return <QuickCheck question={block.question} />;
    case 'umlCode':
      return <UmlCodeLinker diagram={block.diagram} files={block.files} title={block.title} caption={block.caption} />;
    case 'umlBuilder':
      return <UmlBuilderBlock task={block.task} />;
    case 'askInterviewer':
      return <AskInterviewer title={block.title} prompt={block.prompt} questions={block.questions} />;
    case 'timeBudget':
      return <TimeBudget title={block.title} phases={block.phases} caption={block.caption} />;
    case 'cards':
      return <CardDeck title={block.title} cards={block.cards} />;
    case 'quickRef':
      return <QuickRefTable block={block} />;
  }
}
