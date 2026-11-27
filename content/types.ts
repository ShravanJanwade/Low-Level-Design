/**
 * The Blueprint LLD content model (spec section 15). Every lesson, exercise, diagram and question
 * in the app is data of these types. Extensions to the spec's shape are marked "Extension".
 */

export type ModuleId = 'm0' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'm9' | 'm10';

export type JavaFileRef = {
  path: string; // e.g. 'dailygrind/pricing/Checkout.java'
  source: string; // filled at build time from java-content
  readOnly?: boolean;
};

// ---------------------------------------------------------------------------------------------
// Diagrams
// ---------------------------------------------------------------------------------------------

export type Visibility = '+' | '-' | '#' | '~';

export type UmlField = {
  visibility: Visibility;
  name: string;
  type: string;
  isStatic?: boolean;
  isFinal?: boolean;
  /** Extension: the diagram stage (0-based) that adds this member; a problem part's diagram leaves out later members. */
  since?: number;
};

export type UmlMethod = {
  visibility: Visibility;
  name: string;
  params: string; // UML style, e.g. 'subtotalCents: long'
  returns: string; // '' for constructors and void methods shown without a return type
  isStatic?: boolean;
  isAbstract?: boolean;
  /** Extension: the diagram stage (0-based) that adds this member, as for fields. */
  since?: number;
};

export type UmlClass = {
  id: string;
  name: string;
  kind: 'class' | 'abstract' | 'interface' | 'enum' | 'record';
  fields: UmlField[];
  methods: UmlMethod[];
  x: number; // grid units (8 px)
  y: number;
  /** Extension: enum constants, listed in their own compartment. */
  constants?: string[];
  /** Extension: generic parameters shown in the name compartment, e.g. 'T, ID'. */
  typeParams?: string;
  /** Extension: minimum width in grid units, to line up cards in a row. */
  minWidth?: number;
};

export type UmlSide = 'top' | 'bottom' | 'left' | 'right';

export type UmlRelation = {
  id: string;
  /**
   * Direction conventions: inheritance and realization point from the child to the parent;
   * aggregation and composition go from the whole to the part (the diamond sits at `from`);
   * dependency and association go from the class that knows to the class it knows.
   */
  from: string;
  to: string;
  kind: 'association' | 'aggregation' | 'composition' | 'dependency' | 'inheritance' | 'realization';
  fromMultiplicity?: string;
  toMultiplicity?: string;
  label?: string;
  navigable?: boolean;
  /** Extension: routing hints when automatic side selection is not what the layout needs. */
  fromSide?: UmlSide;
  toSide?: UmlSide;
  /** Extension: the field or parameter that creates the relationship, linking code lines to the arrow. */
  field?: string;
  /** Extension: for a two-way association, the field in the `to` class that refers back to `from`. */
  reverseField?: string;
};

export type UmlStage = { caption: string; add: string[]; focus?: string[] };

export type UmlDiagram = {
  classes: UmlClass[];
  relations: UmlRelation[];
  stages?: UmlStage[]; // ids revealed at each stage
};

export type SequenceParticipant = {
  id: string;
  label: string; // 'checkout: Checkout'
  kind?: 'actor' | 'object';
};

export type SequenceMessage = {
  from: string;
  to: string;
  label: string;
  kind: 'sync' | 'async' | 'return' | 'create';
  caption: string; // shown under the panel while this message is the active step
};

export type SequenceSpec = {
  participants: SequenceParticipant[];
  messages: SequenceMessage[];
  description?: string;
};

export type StateNode = {
  id: string;
  label: string;
  x: number; // grid units
  y: number;
  description?: string;
};

export type StateTransition = {
  id: string;
  from: string;
  to: string;
  event: string;
  guard?: string;
  action?: string;
  /** Extension: which sides of the two states the arrow connects. */
  fromSide?: UmlSide;
  toSide?: UmlSide;
};

export type StateSpec = {
  states: StateNode[];
  transitions: StateTransition[];
  initial: string; // the state the filled start circle points to
  finals?: { id: string; from: string; event: string; x: number; y: number }[]; // bullseye end states
  initialAt?: { x: number; y: number }; // grid position of the start circle
  /** Events learners can fire in the interactive runner. */
  events: string[];
  /** Why an event is rejected: keyed by `${stateId}:${event}`, falling back to `*:${event}`. */
  rejections?: Record<string, string>;
  description?: string;
};

export type DecisionLeaf = { id: string; recommendation: string; reason: string };

export type DecisionNode = {
  id: string;
  question: string;
  options: { label: string; next: DecisionNode | DecisionLeaf }[];
};

// ---------------------------------------------------------------------------------------------
// Blocks and questions
// ---------------------------------------------------------------------------------------------

export type CalloutTone = 'intuition' | 'interview' | 'mistake' | 'simplification' | 'javaNote';

export type Block =
  | { kind: 'prose'; md: string }
  | { kind: 'callout'; tone: CalloutTone; md: string }
  | { kind: 'uml'; diagram: UmlDiagram; caption: string; stage?: number; title?: string }
  | { kind: 'sequence'; spec: SequenceSpec; caption: string; title?: string }
  | { kind: 'state'; spec: StateSpec; caption: string; title?: string }
  | { kind: 'visualizer'; id: VisualizerId; preset?: VisualizerPreset; caption?: string }
  | { kind: 'code'; files: JavaFileRef[]; runnable?: boolean; mainClass?: string; output?: string | null; caption?: string }
  | { kind: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | { kind: 'decision'; tree: DecisionNode; title: string; caption?: string }
  | { kind: 'quickCheck'; question: Question }
  /** Extension: a UML diagram beside its Java code; hovering a class or field links the two. */
  | { kind: 'umlCode'; diagram: UmlDiagram; files: JavaFileRef[]; caption: string; title: string }
  /** Extension: a drag-and-connect UML exercise with a rule-based checker. */
  | { kind: 'umlBuilder'; task: UmlBuilderTask }
  /** Extension (Module 10): the "Ask the interviewer" drill: pick questions, then see how each one rates. */
  | { kind: 'askInterviewer'; title: string; prompt: string; questions: AskQuestion[] }
  /** Extension (Module 10): the framework's phases with time budgets for 45-, 60- and 90-minute rounds. */
  | { kind: 'timeBudget'; title: string; phases: TimeBudgetPhase[]; caption?: string }
  /** Extension (Module 10): flip cards, such as API critique cards or phrase cards. */
  | { kind: 'cards'; title: string; cards: { front: string; back: string }[] }
  /**
   * Extension (phase 7): rows of the Java quick reference. Each example is one line copied from
   * `source`, a verified program, so every line shown has compiled.
   */
  | { kind: 'quickRef'; entries: QuickRefEntry[]; source: JavaFileRef[]; output?: string | null };

/** One language feature in the Java quick reference (spec section 11). */
export type QuickRefEntry = {
  feature: string;
  /** The first Java release with the feature, as `javac --release` numbers it (1 for Java 1.x). */
  since: number;
  /** One line from `source`, exactly as it appears there. */
  example: string;
  /** Optional: what to know, in one sentence. */
  note?: string;
  /** Optional: the lesson that teaches it. */
  lessonId?: string;
};

/** One phase of the interview framework, with its share of each round length and its opening prompt. */
export type TimeBudgetPhase = { name: string; minutes: { 45: number; 60: number; 90: number }; prompt: string };

// ---------------------------------------------------------------------------------------------
// Visualizer presets
// ---------------------------------------------------------------------------------------------

/**
 * The pattern animations named in spec section 10 (Strategy's is its own component), plus
 * `object-scene` for any other lesson that wants objects at work. All of them take a
 * `PatternScenePreset` and are drawn by the same scene player.
 */
export type PatternAnimationId =
  | 'singleton-race'
  | 'builder-assembly'
  | 'adapter-convert'
  | 'decorator-layers'
  | 'proxy-cache'
  | 'composite-recursion'
  | 'flyweight-sharing'
  | 'observer-broadcast'
  | 'command-undo'
  | 'state-transitions'
  | 'template-skeleton'
  | 'chain-pass'
  | 'iterator-cursor'
  | 'mediator-hub'
  | 'memento-timeline'
  | 'visitor-dispatch'
  | 'object-scene';

/** Concurrency animations drawn by the same scene player (spec section 10, Module 9 visuals). */
export type ConcurrencySceneId = 'thread-pool' | 'cas-retry' | 'producer-consumer' | 'deadlock-cycle';

/** Thread timelines: one column per thread, time running down (spec section 10, Module 9 visuals). */
export type TimelineId = 'thread-interleaving' | 'lock-timeline';

export type VisualizerId =
  | 'object-memory'
  | 'hashmap-buckets'
  | 'strategy-swap'
  | 'method-dispatch'
  | 'dependency-graph'
  | PatternAnimationId
  | ConcurrencySceneId
  | TimelineId;

export type MemValue = { kind: 'prim'; text: string } | { kind: 'ref'; to: string } | { kind: 'null' };

export type MemStep = {
  line: number; // 0-based index into the code lines of the preset
  stack: { name: string; type: string; value: MemValue }[];
  heap: { id: string; type: string; fields: { name: string; text: string }[] }[];
  compare?: { left: string; right: string; op: '==' | 'equals'; result: boolean };
  caption: string;
};

/** Object memory: stack variables, heap objects and references as arrows. */
export type ObjectMemoryPreset = { title: string; code: string[]; steps: MemStep[] };

/** HashMap buckets: which broken key class to start with. */
export type HashMapPreset = { behavior?: 'correct' | 'noHashCode' | 'noEquals' | 'constantHashCode' };

export type DispatchClass = { name: string; parent?: string; kind?: 'class' | 'abstract' | 'interface'; methods: string[] };

export type DispatchStep = {
  code: string; // the call, e.g. 'media.play()'
  variable: string; // e.g. 'Media media = new Podcast()'
  staticType: string; // the declared type the compiler sees
  runtimeType: string; // the class of the actual object
  compileTime: string; // the signature the compiler picks from the static types, e.g. 'play()'
  runTime: string; // the class whose implementation runs
  output?: string;
  caption: string;
};

/** Method dispatch: overloads chosen at compile time, overrides chosen at run time. */
export type MethodDispatchPreset = { title: string; classes: DispatchClass[]; steps: DispatchStep[] };

/** Dependency graph: classes and the dependencies found in their code, redrawn for each version. */
export type DependencyGraphPreset = { title: string; versions: { label: string; caption: string; files: JavaFileRef[] }[] };

/**
 * Extension: a pattern scene, the data behind every pattern animation. Objects sit on the
 * blueprint panel at grid positions (units of 8 px); steps change what is visible, move objects,
 * rewrite their text and send signal dots along the references. Each step is applied on top of
 * the previous ones, so stepping backward works. See docs/CONTENT-GUIDE.md, section 7.
 */
export type SceneNodeKind =
  | 'object' // a white card: a label such as "milk : MilkDecorator" and optional lines (fields, state)
  | 'item' // a small card for list entries: commands on a stack, snapshots, collection cells, flyweight users
  | 'frame' // an outlined region with a label at its top left; needs w and h (layers, groups, a cache)
  | 'lane' // a shaded band with a label at its top left; needs w and h (a thread, a timeline track)
  | 'pointer' // a signal-yellow tag with a notch, e.g. an iterator cursor or "current"
  | 'note'; // plain text on the panel

export type SceneNode = {
  id: string;
  kind?: SceneNodeKind; // default 'object'
  label: string;
  lines?: string[];
  x: number; // grid units, top-left corner
  y: number;
  w?: number; // grid units; cards and notes size themselves when left out
  h?: number;
  ghost?: boolean; // a dashed outline: an empty slot, a placeholder, or an object not made yet
};

/** A reference from one object to another, drawn as a solid line with an open arrowhead at `to`. */
export type SceneLink = {
  id: string;
  from: string;
  to: string;
  label?: string;
  dashed?: boolean; // a temporary reference, such as an argument passed into a call
  via?: [number, number][]; // grid points the line bends through
};

/** A call, event or return value travelling as a signal-yellow dot through the listed nodes. */
export type SceneSignal = {
  path: string[]; // node ids, at least two; a hop follows the link between the two nodes when there is one
  label?: string; // the message or value, shown beside the path
  back?: boolean; // a return value: a hollow dot on a dashed trail
  wave?: number; // signals with the same wave move together; waves run in order (default 0)
};

export type SceneUpdate = { label?: string; lines?: string[]; x?: number; y?: number; ghost?: boolean };

export type SceneStep = {
  caption: string;
  code?: string; // the line of Java running at this step
  add?: string[]; // nodes and links that appear at this step; anything never added is there from the start
  remove?: string[]; // nodes and links that disappear at this step
  update?: Record<string, SceneUpdate>; // lasting changes to a node's text, position or ghost style
  focus?: string[]; // nodes and links outlined in signal yellow at this step only
  badges?: Record<string, string>; // node id to a short label shown above it at this step only
  signals?: SceneSignal[];
};

export type PatternScenePreset = { title: string; nodes: SceneNode[]; links?: SceneLink[]; steps: SceneStep[] };

/**
 * Extension: a thread timeline. Each thread gets a column and time runs down the page, one row per
 * step, so an interleaving reads like the two-column tables in textbooks. Locks and shared variables
 * get columns too: a lock column shows who holds it, a variable column shows its value changing.
 * Each step is applied on top of the ones before it. See docs/CONTENT-GUIDE.md, section 7.
 */
export type ThreadState = 'running' | 'blocked' | 'waiting' | 'idle' | 'done';

export type TimelineStep = {
  thread?: string; // the thread that acts at this step; its cell shows `action`
  action?: string; // what it does, short: "read count → 5", "lock(account)"
  /**
   * Thread states that last: blocked, waiting and done stay until changed. The acting thread is
   * running at its own step unless this says otherwise ("lock(account)" that blocks).
   */
  states?: Record<string, ThreadState>;
  owner?: Record<string, string | null>; // lock id to the thread that now holds it, or null when released
  shared?: Record<string, string>; // shared variable id to its new value
  note?: string; // a short label at the end of the row, such as "lost update"
  caption: string;
};

export type ThreadTimelinePreset = {
  title: string;
  threads: { id: string; label: string }[];
  locks?: { id: string; label: string }[];
  shared?: { id: string; label: string; value: string }[];
  steps: TimelineStep[];
};

export type VisualizerPreset = ObjectMemoryPreset | HashMapPreset | MethodDispatchPreset | DependencyGraphPreset | PatternScenePreset | ThreadTimelinePreset;

/** A UML builder drill: the learner draws the target diagram; positions in the target are ignored. */
export type UmlBuilderTask = {
  id: string;
  title: string;
  prompt: string; // markdown
  /** Code to turn into a diagram, when the drill is "draw the diagram for this code". */
  given?: JavaFileRef[];
  /** Class names offered as starting cards; the learner can add more. */
  palette?: string[];
  target: UmlDiagram;
  /** Feedback when an expected relation or class has the wrong kind, keyed by the target relation or class id. */
  hints?: Record<string, string>;
  /** Whether fields and methods count toward the score. */
  checkMembers?: boolean;
  /**
   * Extension: whether multiplicities and the direction of associations count. An association is
   * one-way (an arrowhead at `to`) when `navigable` is true, and two-way (no arrowheads) otherwise.
   */
  checkMultiplicity?: boolean;
};

export type Option = { text: string; correct: boolean; why: string };

export type Question =
  | { kind: 'single' | 'multi'; id: string; prompt: string; code?: string; options: Option[] }
  | {
      kind: 'predictOutput';
      id: string;
      prompt: string;
      snippetId: string; // the right answer is the output captured in CI
      distractors: string[];
      why: string;
      /** Extension: why each distractor is wrong, in the same order as `distractors`. */
      distractorWhy: string[];
    }
  | { kind: 'order'; id: string; prompt: string; items: string[]; why: string } // items listed in the correct order
  | { kind: 'spotLines'; id: string; prompt: string; file: JavaFileRef; answerLines: number[]; why: Record<number, string> };

// ---------------------------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------------------------

/** Extension: each step of "The idea, step by step" pairs short text with one diagram. */
export type LessonStep = { title: string; md: string; diagram: Block; callout?: { tone: CalloutTone; md: string } };

/** Fields every lesson has, whatever its format. */
type LessonBase = {
  id: string; // 'strategy'
  module: ModuleId;
  order: number;
  /** Extension: the curriculum number, e.g. '7.1'. */
  number: string;
  title: string;
  idea: string; // the idea in one sentence
  minutes: number; // 10–15
  prerequisites: string[]; // lesson ids
  outcomes: string[];
  analogy: { title: string; body: string };
  visualizerIds: VisualizerId[];
  interview: {
    whenToMention: string;
    sayItLikeThis: string[];
    followUps: { q: string; a: string }[];
    redFlags: string[];
  };
  mistakes: string[];
  quiz: Question[];
  takeaways: [string, string, string];
  deeper?: { title: string; blocks: Block[] }[];
  flashcards: { front: string; back: string }[];
  glossaryTerms: string[];
  related: string[];
};

/** The fifteen-part lesson used everywhere except Modules 0 and 10. */
export type StandardLesson = LessonBase & {
  format?: 'standard';
  pain: {
    story: string;
    code: JavaFileRef[];
    changeRequest: string;
    /** Extension: the concrete ways the change request hurts. */
    hurts: string[];
  };
  steps: LessonStep[]; // "The idea, step by step"
  example: {
    intro: string;
    files: JavaFileRef[];
    mainClass: string;
    lineNotes: Record<string, string>; // key 'path:line'
    /** Extension: stdout captured when CI ran the example. */
    output: string | null;
    /** Extension: callouts shown under the code, such as Java notes. */
    notes?: { tone: CalloutTone; md: string }[];
  };
  beforeAfter: {
    intro: string;
    changeRequest: string;
    before: JavaFileRef[];
    after: JavaFileRef[];
    /** Extension: both versions with the same change request applied. */
    beforeChanged: JavaFileRef[];
    afterChanged: JavaFileRef[];
    filesTouched: { before: number; after: number };
    summary: string;
  };
  /** null only for the two quiz lessons, 5.1 and 7.13, whose exercise is a quiz in Try it. */
  exerciseId: string | null;
  /** Extension: text that introduces the exercise and visualizer in "Try it". */
  tryIt: string;
  /** Extension: extra interactive drills in "Try it", such as a UML builder task. */
  tryItBlocks?: Block[];
  whenToUse: {
    useWhen: string[];
    avoidWhen: string[];
    costs: string[];
    alternatives: string[];
    /** Extension: an optional comparison table of the approaches. */
    comparison?: { columns: string[]; rows: string[][]; caption: string };
  };
  inTheJdk: { api: string; explanation: string }[];
};

/** Extension: a worked example, used where Modules 0 and 10 adapt parts 3–9. */
export type WorkedExample = { title: string; intro: string; blocks: Block[] };

/** Modules 0 and 10 replace parts 3–9 (pain to JDK) with worked examples (spec section 5). */
export type WorkedLesson = LessonBase & {
  format: 'worked';
  workedExamples: WorkedExample[];
  /** Lesson 0.3 ends with the first exercise; 0.1 and 0.2 have none. */
  exerciseId?: string;
  tryIt?: string;
  /** Extension: Module 10's drills in "Try it", such as an "Ask the interviewer" drill or phrase cards. */
  tryItBlocks?: Block[];
};

export type Lesson = StandardLesson | WorkedLesson;

export function isWorked(lesson: Lesson): lesson is WorkedLesson {
  return lesson.format === 'worked';
}

// ---------------------------------------------------------------------------------------------
// Exercises
// ---------------------------------------------------------------------------------------------

export type ExerciseKind = 'kata' | 'refactor' | 'bugHunt' | 'extend' | 'concurrency';

export type Exercise = {
  id: string;
  kind: ExerciseKind;
  title: string;
  brief: string; // markdown
  starter: JavaFileRef[];
  visibleTests: JavaFileRef[];
  hiddenTests: JavaFileRef[];
  designChecks: JavaFileRef[]; // reflection and ArchUnit tests
  unchangedFiles?: string[]; // paths that must stay identical to the starter (Open/Closed checks, seams the checks rely on)
  repeatRuns?: number; // for concurrency tests
  hints: [string, string, string];
  solution: JavaFileRef[];
  solutionNotes: string; // markdown
  lessonId: string;
  /** Extension: the driver class that "Run" executes. */
  mainClass: string;
  /** Extension: the lesson ids each failing test should send the learner back to, by test class. */
  testLessons?: Record<string, string>;
  /** Extension: an optional UML diagram shown in the workspace's UML panel. */
  diagram?: UmlDiagram;
  /** Extension: estimated minutes. */
  minutes: number;
  /** Extension: the file the workspace opens first. */
  openFirst?: string;
};

// ---------------------------------------------------------------------------------------------
// Problems (spec sections 7 and 15). Modules live in content/problems/bank/; see docs/CONTENT-GUIDE.md, section 13.
// ---------------------------------------------------------------------------------------------

export type RoundStyle = 'OOD' | 'MC' | 'CD' | 'PM' | 'DS';

/** One candidate clarifying question with the interviewer's canned answer and how much it matters. */
export type AskQuestion = { q: string; answer: string; importance: 'mustAsk' | 'useful' | 'irrelevant'; why: string };

/**
 * One part of a problem (spec section 15), plus what the workspace needs to run it. Its Java is the
 * verified exercise folder java-content/problems/<problem>/p1 (exercise id "<problem>-p1"); build it
 * with `problemPart()` from content/problems/helpers.ts rather than by hand.
 */
export type ProblemPart = {
  id: 'P1' | 'P2' | 'P3';
  /** How the interviewer adds this part, such as "Part 2: support several floors." */
  requirement: string;
  /**
   * Extension: what this part must do, precisely enough to pass its tests (markdown, like an
   * exercise brief). The starter fixes the public API the tests call; the brief states the rules.
   */
  brief: string;
  /** Extension: the key move of this part's reference solution, shown beside it (markdown). */
  solutionNotes: string;
  /** Extension: the exercise id of this part's Java, "<problem>-p1". */
  exerciseId: string;
  mainClass: string;
  /** Extension: the file the workspace opens first. */
  openFirst?: string;
  starter: JavaFileRef[];
  visibleTests: JavaFileRef[];
  hiddenTests: JavaFileRef[];
  designChecks: JavaFileRef[];
  /** Extension: the reference solution at the end of this part. */
  solution: JavaFileRef[];
  repeatRuns?: number;
  unchangedFiles?: string[];
  hints: [string, string, string];
  /** The class diagram at the end of this part (a stage of the walkthrough's diagram). */
  diagram: UmlDiagram;
};

export type Problem = {
  id: string;
  number: number;
  title: string;
  tier: 1 | 2 | 3;
  flagship?: boolean;
  styles: RoundStyle[];
  minutes: 45 | 60 | 90;
  /** As the interviewer would say it: short and deliberately vague. */
  prompt: string;
  askTheInterviewer: AskQuestion[];
  parts: ProblemPart[];
  walkthrough: {
    requirements: { functional: string[]; nonFunctional: string[]; outOfScope: string[] };
    /** Extension: the use cases a driver runs, one sentence each, before the API that serves them. */
    useCases: string[];
    api: { signature: string; description: string }[];
    entities: { name: string; why: string }[];
    /** The class diagram with one stage per part, so additions animate in (P1, then P2, then P3). */
    diagram: UmlDiagram;
    patternsUsed: { pattern: string; why: string }[];
    patternsNotUsed: { pattern: string; why: string }[];
    sequence: SequenceSpec;
    states?: StateSpec;
    /** The full solution: the last part's reference solution, with its demo class. */
    solution: JavaFileRef[];
    /** Extension: line notes on the solution, keyed "path:line" as in a lesson's example. */
    solutionNotes?: Record<string, string>;
    /** Extension: what the demo printed in CI. */
    demoOutput: string | null;
    concurrency?: string;
    edgeCases: string[];
    testsExplained: { test: string; proves: string }[];
    extensions: { whatIf: string; change: string; before: JavaFileRef[]; after: JavaFileRef[] }[];
    complexity?: { operation: string; time: string; space: string }[];
    mistakes: string[];
    levelSignals: { level: 'entry' | 'mid' | 'senior'; signals: string[] }[];
  };
  /** Five or more. Mock interviews ask the first three near the end of the round. */
  followUps: { q: string; a: string }[];
  /**
   * Weights sum to 100. Extension: each item belongs to one area of the shared rubric
   * (content/problems/rubric.ts), so mock history can track areas across problems.
   */
  rubric: { area: RubricArea; item: string; weight: number; lessonId: string }[];
};

/** The shared self-review rubric (spec section 9): exercises, problems and mocks use the same areas. */
export type RubricArea =
  | 'correctness'
  | 'responsibilities'
  | 'extensibility'
  | 'naming'
  | 'patterns'
  | 'encapsulation'
  | 'validation'
  | 'threadSafety'
  | 'tests'
  | 'time';

// ---------------------------------------------------------------------------------------------
// Glossary and patterns
// ---------------------------------------------------------------------------------------------

export type GlossaryCategory = 'java' | 'ood' | 'uml' | 'patterns' | 'concurrency' | 'interviews' | 'testing';

export type GlossaryTerm = {
  id: string; // 'hash-code'
  term: string; // 'hash code'
  aliases?: string[];
  definition: string; // 25 words or fewer
  example?: string; // one line of Java
  category: GlossaryCategory;
  lessons: string[]; // lesson ids that use it
};

export type PatternEntry = {
  id: string;
  name: string;
  family: 'creational' | 'structural' | 'behavioral' | 'other';
  intent: string;
  analogy: string;
  lessonId: string;
  diagram: UmlDiagram;
  skeleton: JavaFileRef[];
  useWhen: string[];
  avoidWhen: string[];
  inTheJdk: { api: string; explanation: string }[];
  lookAlikes: { pattern: string; difference: string }[];
  problems: string[]; // problem titles from the bank that use it
};

// ---------------------------------------------------------------------------------------------
// Reference sheets and practice sets (phase 7)
// ---------------------------------------------------------------------------------------------

/**
 * A Reference page built from blocks: one of the fourteen cheat sheets, or the Java quick reference
 * (spec section 11). A cheat sheet is one dense page that prints cleanly, so keep it terse.
 */
export type ReferenceSheet = {
  /** Its URL: /reference/<id>. */
  id: string;
  title: string;
  /** One sentence for the Reference index and for search. */
  summary: string;
  kind: 'cheatSheet' | 'quickRef';
  /** The lessons it condenses, linked at the foot of the sheet. */
  lessons: string[];
  sections: { title: string; blocks: Block[] }[];
};

/** Practice → Which pattern fits?: a scenario and three or four patterns, every option explained (spec section 9). */
export type PatternScenario = {
  id: string;
  /** One to three sentences of markdown: what varies, and what the code must allow. */
  scenario: string;
  /** Three or four options, exactly one correct, each named as in content/pattern-catalog.ts. */
  options: { pattern: string; correct?: true; why: string }[];
  /** The lesson that teaches the right answer. */
  lessonId: string;
};
