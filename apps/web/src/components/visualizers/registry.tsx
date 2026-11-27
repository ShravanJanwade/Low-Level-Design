import type { ReactNode } from 'react';
import type {
  Block,
  DependencyGraphPreset,
  MethodDispatchPreset,
  ObjectMemoryPreset,
  PatternScenePreset,
  SequenceSpec,
  ThreadTimelinePreset,
  StandardLesson,
  StateSpec,
  UmlDiagram as UmlDiagramData,
  VisualizerId,
  VisualizerPreset,
} from '@content/types';
import { whichArrowTree } from '@content/decisions/which-arrow';
import { isBuilt, lessonBlocks, lessonNumber, lessonTitle, lessons, loadLesson, loadLessonModule } from '@content/index';
import { DecisionFlowchart } from '@/components/diagram/DecisionFlowchart';
import { SequenceDiagram } from '@/components/diagram/SequenceDiagram';
import { StateDiagram } from '@/components/diagram/StateDiagram';
import { StagedUml } from '@/components/lesson/StagedUml';
import { UmlCodeLinker } from '@/components/lesson/UmlCodeLinker';
import { DependencyGraphView } from './DependencyGraphView';
import { HashMapBuckets } from './HashMapBuckets';
import { MethodDispatch } from './MethodDispatch';
import { ObjectMemory } from './ObjectMemory';
import { PatternScene } from './PatternScene';
import { CONCURRENCY_SCENES, PATTERN_ANIMATIONS } from './scene';
import { StrategySwap } from './StrategySwap';
import { ThreadTimeline } from './ThreadTimeline';
import { TIMELINES } from './timeline';

export type VisualizerGroup = 'Java objects' | 'Pattern animations' | 'Concurrency' | 'Diagram players';

/** What a Playground entry says before the lesson that supplies its demo is written. */
function notWrittenYet(lessonId: string | null) {
  const due = lessonId && !isBuilt(lessonId) ? `lesson ${lessonNumber(lessonId)}, ${lessonTitle(lessonId)}` : null;
  return <p className="text-ui text-graphite">{due ? `This animation arrives with ${due}.` : 'No lesson uses this player yet.'}</p>;
}

export type VisualizerDef = {
  id: string;
  title: string;
  summary: string;
  group: VisualizerGroup;
  lessonIds: string[];
  /** Renders the visualizer inside a lesson, with the lesson's preset. */
  render?: (preset?: VisualizerPreset) => ReactNode;
  /** The Playground's demo. It may load the lesson it comes from, so it is asynchronous. */
  demo: () => Promise<ReactNode>;
};

/**
 * The preset a written lesson gives this visualizer, so the Playground shows real lesson content:
 * the owning lesson's when it has one (9.3 for the interleaving stepper, though 8.2 uses it too),
 * otherwise the first lesson that shows it.
 */
async function lessonPreset<T extends VisualizerPreset>(id: VisualizerId, ownerId?: string | null): Promise<T | undefined> {
  const owner = lessons.find((l) => l.id === ownerId && l.visualizerBlocks.includes(id)) ?? lessons.find((l) => l.visualizerBlocks.includes(id));
  const lesson = owner ? await loadLesson(owner.id) : undefined;
  if (!lesson) return undefined;
  for (const block of lessonBlocks(lesson)) {
    if (block.kind === 'visualizer' && block.id === id && block.preset) return block.preset as T;
  }
  return undefined;
}

/** A named export of a lesson module, such as the Strategy lesson's diagram. */
async function fromLesson<T>(lessonId: string, name: string): Promise<T | undefined> {
  return (await loadLessonModule(lessonId))?.[name] as T | undefined;
}

/** Written lessons that list this visualizer or show it in a block, plus any named explicitly. */
function lessonsUsing(id: VisualizerId | null, extra: string[] = []): string[] {
  const listed = id ? lessons.filter((l) => l.visualizerIds.includes(id) || l.visualizerBlocks.includes(id)).map((l) => l.id) : [];
  return [...new Set([...listed, ...extra])];
}

/** Written lessons that contain at least one block of this kind. */
function lessonsWithBlock(kind: Block['kind']): string[] {
  return lessons.filter((l) => l.blockKinds.includes(kind)).map((l) => l.id);
}

/** The Strategy lesson's code without its tests. */
async function strategyCode(version: 'before' | 'after') {
  const strategy = (await loadLesson('strategy')) as StandardLesson | undefined;
  return (strategy?.beforeAfter[version] ?? []).filter((f) => !f.path.endsWith('Test.java'));
}

/** Until lesson 1.6 supplies its own walkthrough: a small drink hierarchy from the Daily Grind. */
const drinkDispatch: MethodDispatchPreset = {
  title: 'Which describe() and price() run',
  classes: [
    { name: 'Drink', kind: 'abstract', methods: ['describe()', 'price()'] },
    { name: 'Coffee', parent: 'Drink', methods: ['price()'] },
    { name: 'Latte', parent: 'Coffee', methods: ['describe()', 'price()'] },
  ],
  steps: [
    {
      variable: 'Drink drink = new Latte()',
      code: 'drink.describe()',
      staticType: 'Drink',
      runtimeType: 'Latte',
      compileTime: 'describe()',
      runTime: 'Latte',
      caption: 'The declared type decides what you may call; the object decides which code answers.',
    },
    {
      variable: 'Drink drink = new Coffee()',
      code: 'drink.describe()',
      staticType: 'Drink',
      runtimeType: 'Coffee',
      compileTime: 'describe()',
      runTime: 'Drink',
      caption: 'A class that does not override a method uses the nearest version above it.',
    },
    {
      variable: 'Coffee coffee = new Latte()',
      code: 'coffee.price()',
      staticType: 'Coffee',
      runtimeType: 'Latte',
      compileTime: 'price()',
      runTime: 'Latte',
      caption: 'Declaring the variable as Coffee instead of Drink changes nothing at run time: the object is still a Latte.',
    },
  ],
};

export const visualizers: VisualizerDef[] = [
  {
    id: 'object-memory',
    title: 'Object memory',
    summary: 'Stack frames, heap objects and references as arrows: aliasing, == and equals.',
    group: 'Java objects',
    lessonIds: lessonsUsing('object-memory'),
    render: (preset) => (preset ? <ObjectMemory preset={preset as ObjectMemoryPreset} /> : null),
    demo: async () => {
      const preset = (await lessonPreset<ObjectMemoryPreset>('object-memory')) ?? (await fromLesson<ObjectMemoryPreset>('equals-hashcode', 'identityMemoryPreset'));
      return preset ? <ObjectMemory preset={preset} /> : null;
    },
  },
  {
    id: 'method-dispatch',
    title: 'Method dispatch',
    summary: 'Which method runs: the compiler picks the signature from the declared type, the object picks the code.',
    group: 'Java objects',
    lessonIds: lessonsUsing('method-dispatch'),
    render: (preset) => <MethodDispatch preset={(preset as MethodDispatchPreset | undefined) ?? drinkDispatch} />,
    demo: async () => <MethodDispatch preset={(await lessonPreset<MethodDispatchPreset>('method-dispatch')) ?? drinkDispatch} />,
  },
  {
    id: 'hashmap-buckets',
    title: 'HashMap buckets',
    summary: 'How put and get use hashCode and equals, and what breaks when either is missing.',
    group: 'Java objects',
    lessonIds: lessonsUsing('hashmap-buckets'),
    render: (preset) => <HashMapBuckets preset={preset as Record<string, unknown> | undefined} />,
    demo: async () => <HashMapBuckets />,
  },
  {
    id: 'dependency-graph',
    title: 'Dependency graph',
    summary: 'The classes in a design and what each one depends on, redrawn when the code changes.',
    group: 'Java objects',
    lessonIds: lessonsUsing('dependency-graph'),
    render: (preset) => (preset ? <DependencyGraphView preset={preset as DependencyGraphPreset} /> : null),
    demo: async () => {
      const preset = await lessonPreset<DependencyGraphPreset>('dependency-graph');
      if (preset) return <DependencyGraphView preset={preset} />;
      const [before, after] = await Promise.all([strategyCode('before'), strategyCode('after')]);
      return (
        <DependencyGraphView
          preset={{
            title: 'Dependencies in the checkout code, before and after Strategy',
            versions: [
              { label: 'Before: one Checkout', caption: 'Every pricing rule lives inside Checkout, so there is one class and nothing to draw between.', files: before },
              { label: 'After: Strategy', caption: 'Checkout depends on the PricingStrategy interface only; each rule depends on that interface too.', files: after },
            ],
          }}
        />
      );
    },
  },
  {
    id: 'strategy-swap',
    title: 'Strategy swapping',
    summary: 'One Checkout calling three interchangeable pricing rules, with no edits to Checkout.',
    group: 'Pattern animations',
    lessonIds: lessonsUsing('strategy-swap'),
    render: () => <StrategySwap />,
    demo: async () => <StrategySwap />,
  },
  ...PATTERN_ANIMATIONS.map(
    (a): VisualizerDef => ({
      id: a.id,
      title: a.title,
      summary: a.summary,
      group: 'Pattern animations',
      lessonIds: lessonsUsing(a.id),
      render: (preset) => (preset ? <PatternScene preset={preset as PatternScenePreset} /> : null),
      demo: async () => {
        const preset = await lessonPreset<PatternScenePreset>(a.id, a.lessonId);
        return preset ? <PatternScene preset={preset} /> : notWrittenYet(a.lessonId);
      },
    }),
  ),
  ...TIMELINES.map(
    (t): VisualizerDef => ({
      id: t.id,
      title: t.title,
      summary: t.summary,
      group: 'Concurrency',
      lessonIds: lessonsUsing(t.id),
      render: (preset) => (preset ? <ThreadTimeline preset={preset as ThreadTimelinePreset} /> : null),
      demo: async () => {
        const preset = await lessonPreset<ThreadTimelinePreset>(t.id, t.lessonId);
        return preset ? <ThreadTimeline preset={preset} /> : notWrittenYet(t.lessonId);
      },
    }),
  ),
  ...CONCURRENCY_SCENES.map(
    (c): VisualizerDef => ({
      id: c.id,
      title: c.title,
      summary: c.summary,
      group: 'Concurrency',
      lessonIds: lessonsUsing(c.id),
      render: (preset) => (preset ? <PatternScene preset={preset as PatternScenePreset} /> : null),
      demo: async () => {
        const preset = await lessonPreset<PatternScenePreset>(c.id, c.lessonId);
        return preset ? <PatternScene preset={preset} /> : notWrittenYet(c.lessonId);
      },
    }),
  ),
  {
    id: 'uml-stages',
    title: 'UML class diagram in stages',
    summary: 'The Strategy structure built up one stage at a time, with the notation drawn exactly.',
    group: 'Diagram players',
    lessonIds: lessonsUsing(null, ['strategy']),
    demo: async () => {
      const diagram = await fromLesson<UmlDiagramData>('strategy', 'strategyDiagram');
      return diagram ? <StagedUml diagram={diagram} title="Strategy structure" controls /> : null;
    },
  },
  {
    id: 'uml-code',
    title: 'UML linked to code',
    summary: 'A class diagram above its Java: point at a field or an implements clause to light up the arrow it creates.',
    group: 'Diagram players',
    lessonIds: lessonsWithBlock('umlCode'),
    demo: async () => {
      const [diagram, files] = await Promise.all([fromLesson<UmlDiagramData>('strategy', 'strategyDiagram'), strategyCode('after')]);
      return diagram ? (
        <UmlCodeLinker
          diagram={diagram}
          files={files}
          title="Strategy structure and its code"
          caption="Each arrow in the diagram comes from one line of code: the strategy field in Checkout, and an implements clause in each pricing rule."
        />
      ) : null;
    },
  },
  {
    id: 'decision-flowchart',
    title: 'Decision flowchart',
    summary: 'Answer a few questions and the path lights up to a recommendation. This one picks the arrow between two classes.',
    group: 'Diagram players',
    lessonIds: lessonsWithBlock('decision'),
    demo: async () => <DecisionFlowchart tree={whichArrowTree} title="Which UML arrow?" caption="Start at the left and answer each question about the two classes." />,
  },
  {
    id: 'sequence-checkout',
    title: 'Sequence: a checkout call',
    summary: 'Main, Checkout and a pricing strategy exchanging messages, one step at a time.',
    group: 'Diagram players',
    lessonIds: lessonsUsing(null, ['strategy']),
    demo: async () => {
      const spec = await fromLesson<SequenceSpec>('strategy', 'checkoutSequence');
      return spec ? <SequenceDiagram spec={spec} title="Sequence of a checkout with happy hour pricing" /> : null;
    },
  },
  {
    id: 'sequence-hashmap',
    title: 'Sequence: a HashMap lookup',
    summary: 'What getOrDefault asks of the key: first hashCode, then equals.',
    group: 'Diagram players',
    lessonIds: lessonsUsing(null, ['equals-hashcode']),
    demo: async () => {
      const spec = await fromLesson<SequenceSpec>('equals-hashcode', 'lookupSequence');
      return spec ? <SequenceDiagram spec={spec} title="Sequence of a HashMap lookup" /> : null;
    },
  },
  {
    id: 'state-order',
    title: 'State machine runner',
    summary: 'Fire events at a Daily Grind order and watch transitions and rejected events.',
    group: 'Diagram players',
    lessonIds: lessonsUsing(null, ['strategy']),
    demo: async () => {
      const spec = await fromLesson<StateSpec>('strategy', 'orderStatusMachine');
      return spec ? <StateDiagram spec={spec} title="Order status state machine" caption="Fire events and watch the order change state." /> : null;
    },
  },
];

export function visualizerById(id: string): VisualizerDef | undefined {
  return visualizers.find((v) => v.id === id);
}
