import type { TimeBudgetPhase, UmlDiagram, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';
import { CODE_PHASE, FOLLOW_UP_PHASE, FRAMEWORK_PHASES, MOCK_FOLLOW_UPS, MOCK_STYLES, PART_ARRIVALS } from '../problems/framework';
import { roundStyle } from '../problems/roundStyles';

const U = 'lessons/lesson-10-2-framework';

type Length = 45 | 60 | 90;

const DESIGN_PHASES = FRAMEWORK_PHASES.slice(0, CODE_PHASE);
const WRAP_UP_PHASES = FRAMEWORK_PHASES.slice(CODE_PHASE + 1);
const total = (phases: TimeBudgetPhase[], length: Length) => phases.reduce((n, p) => n + p.minutes[length], 0);
const codeMinutes = (length: Length) => FRAMEWORK_PHASES[CODE_PHASE]?.minutes[length] ?? 0;
const sum = (minutes: number[]) => minutes.reduce((n, m) => n + m, 0);

/** The phase running at a minute of a round, the same rule the interactive timeline uses. */
function phaseAt(length: Length, minute: number): string {
  let end = 0;
  for (const phase of FRAMEWORK_PHASES) {
    end += phase.minutes[length];
    if (minute < end) return phase.name.toLowerCase();
  }
  return FRAMEWORK_PHASES[FRAMEWORK_PHASES.length - 1]?.name.toLowerCase() ?? '';
}

/** What each phase produces, and when it is done. In the same order as FRAMEWORK_PHASES. */
const PHASE_OUTPUTS: [string, string][] = [
  ['A short list of requirements, limits and what is out of scope, written where the interviewer can see it.', 'You know the actors, the core use cases and the constraints that shape the design.'],
  ['Candidate classes: the nouns that carry state or rules.', 'Each candidate has a one-line job, and attributes and outside actors are crossed off.'],
  ['Who holds whom, who only uses whom, and how many.', 'Every class connects to a use case.'],
  ['The methods a driver calls, with parameters, return types and errors.', 'Each core use case maps to one method.'],
  ['Boxes and arrows with the key fields and methods.', 'The interviewer agrees it covers the core flow.'],
  ['Interfaces where the requirements say change will come, each with a one-sentence reason.', 'You can say what varies and what stays fixed.'],
  ['The core flow in Java, compiling, with a driver that runs it.', 'The main use case runs end to end.'],
  ['Validation, failure paths, and the shared state two requests could race on.', 'Bad input fails fast, and each shared check-then-act has a named lock.'],
  ['Where each likely change would land, ideally as a new class.', 'The follow-up questions have concrete answers.'],
  ['Tests for the main flow and the edge cases, or a named list of them when time is short.', 'You can say how you know it works.'],
];

/** The logger round, phase by phase. In the same order as FRAMEWORK_PHASES. */
const LOGGER_ROUND: string[] = [
  'Which levels? Where do lines go? May a slow output slow the caller? Many threads at once? Answers: four levels, the console for now, more outputs later, threads later.',
  '`Logger`, `LogLevel` and `Sink`. A message is only a level and a string so far, so it stays two parameters instead of a class.',
  'A logger holds one minimum level and one or more sinks. Sinks know nothing about the logger.',
  '`log(level, message)`, plus `info`, `warn` and `error` for callers. The constructor takes the minimum level and the sinks.',
  'Four boxes and three arrows, drawn below.',
  '"Outputs will multiply, so `Sink` is an interface, a Strategy. Levels are one comparison, so no Chain of Responsibility yet."',
  '`LogLevel`, `Sink`, `ConsoleSink`, `Logger` and a `Main`, compiling after each class.',
  'A null message fails fast, and a logger with no sinks is refused. Two threads logging at once could interleave inside a sink, so a sink must write each line in one step.',
  'Part 2, several outputs and formats: a `FileSink` and a `Formatter` interface are new classes, and `Logger` does not change.',
  'One test per rule: messages below the minimum are dropped, and each message reaches every sink.',
];

/** The logger at the end of the class diagram phase, built up in the order the framework finds it. */
export const loggerDiagram: UmlDiagram = {
  classes: [
    {
      id: 'logger',
      name: 'Logger',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'minimum', type: 'LogLevel', isFinal: true },
        { visibility: '-', name: 'sinks', type: 'List<Sink>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'log', params: 'level: LogLevel, message: String', returns: '' },
        { visibility: '+', name: 'info', params: 'message: String', returns: '' },
        { visibility: '+', name: 'warn', params: 'message: String', returns: '' },
        { visibility: '+', name: 'error', params: 'message: String', returns: '' },
      ],
    },
    {
      id: 'level',
      name: 'LogLevel',
      kind: 'enum',
      x: 2,
      y: 34,
      constants: ['DEBUG', 'INFO', 'WARN', 'ERROR'],
      fields: [],
      methods: [{ visibility: '+', name: 'isAtLeast', params: 'minimum: LogLevel', returns: 'boolean' }],
    },
    {
      id: 'sink',
      name: 'Sink',
      kind: 'interface',
      x: 54,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'write', params: 'level: LogLevel, message: String', returns: '', isAbstract: true }],
    },
    {
      id: 'console',
      name: 'ConsoleSink',
      kind: 'class',
      x: 54,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'write', params: 'level: LogLevel, message: String', returns: '' }],
    },
  ],
  relations: [
    { id: 'holds-min', from: 'logger', to: 'level', kind: 'association', navigable: true, label: 'minimum', toMultiplicity: '1' },
    { id: 'holds-sinks', from: 'logger', to: 'sink', kind: 'association', navigable: true, label: 'sinks', toMultiplicity: '1..*' },
    { id: 'r-console', from: 'console', to: 'sink', kind: 'realization' },
  ],
  stages: [
    { caption: 'Entities: Logger, LogLevel and Sink carry the design.', add: ['logger', 'level', 'sink'], focus: ['logger', 'level', 'sink'] },
    { caption: 'Relationships: a logger holds one minimum level and one or more sinks.', add: ['holds-min', 'holds-sinks'], focus: ['holds-min', 'holds-sinks'] },
    { caption: 'Patterns: Sink is the variation point, and ConsoleSink is its first implementation.', add: ['console', 'r-console'], focus: ['sink', 'console'] },
  ],
};

const LOGGER_ORDER = ['LogLevel.java', 'Sink.java', 'ConsoleSink.java', 'Logger.java', 'Main.java'];

const mc = MOCK_STYLES.MC;
const mcCodeStart = sum(mc.phaseMinutes.slice(0, CODE_PHASE));
const mcCode = mc.phaseMinutes[CODE_PHASE] ?? 0;
const [, part2At = 0, part3At = 0] = PART_ARRIVALS[3];
const followUpPhase = FRAMEWORK_PHASES[FOLLOW_UP_PHASE]?.name.toLowerCase() ?? 'extensions';

export const frameworkLesson: WorkedLesson = {
  id: 'framework',
  module: 'm10',
  order: 2,
  number: '10.2',
  format: 'worked',
  title: 'The framework',
  idea: 'Every round runs through the same ten phases, from clarifying to tests, and a time budget for each phase keeps a working core ahead of the extras.',
  minutes: 13,
  prerequisites: ['round-styles'],
  outcomes: [
    'Run a round through the ten phases in order, and say what each phase hands to the next.',
    'Budget a 45-, 60- or 90-minute round, and know where the extra minutes of a longer round go.',
    'Adjust the plan when the interviewer jumps ahead, a phase runs long or a new part arrives.',
  ],
  analogy: {
    title: "A pilot's checklist",
    body: 'Pilots run the same checklists on every flight, short hop or long haul. The steps never change order; a long flight simply spends longer cruising. When air traffic control changes the plan mid-flight, the crew briefs and checks just that change instead of starting over.',
  },
  workedExamples: [
    {
      title: 'Ten phases, and what each one hands to the next',
      intro:
        'The framework is the order a strong answer usually follows. Each phase produces something the next phase needs, which is why skipping one tends to cost time later.',
      blocks: [
        {
          kind: 'table',
          columns: ['Phase', 'What you produce', 'Move on when'],
          rows: FRAMEWORK_PHASES.map((p, i) => [p.name, PHASE_OUTPUTS[i]?.[0] ?? '', PHASE_OUTPUTS[i]?.[1] ?? '']),
          caption: 'The ten phases in order. The interviewer prompts beside each one appear in the timeline under Try it.',
        },
        {
          kind: 'prose',
          md: '[[clarifying-question|Clarifying questions]] decide which entities exist. Entities and their relationships decide the public [[api|application programming interface (API)]]: the methods a [[driver]] calls. The API decides what the class diagram must show and what your code and tests call, so a design built in this order rarely needs rework when coding starts.',
        },
        {
          kind: 'prose',
          md: 'Patterns come after the diagram on purpose. By then you know which parts the requirements say will vary, so each pattern answers a real [[variation-point|variation point]] instead of decorating the design. Edge cases, extensions and tests come after code because they check something that already runs.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'The order is a default, not a script. If the interviewer says "let\'s see some code" while you are listing entities, follow them, and note the phases you skipped so you can come back to them.',
        },
      ],
    },
    {
      title: 'A 60-minute round, phase by phase: the logger',
      intro:
        "Here is the framework run on the bank's [logger framework](/problems/logger-framework), a 60-minute code design problem. Its parts are levels and a console output, then several outputs and formats, then logging on a background thread. This walk-through covers Part 1.",
      blocks: [
        {
          kind: 'table',
          columns: ['Phase', 'Minutes', 'In the logger round'],
          rows: FRAMEWORK_PHASES.map((p, i) => [p.name, String(p.minutes[60]), LOGGER_ROUND[i] ?? '']),
          caption: 'The 60-minute budget, with what the candidate says or writes in each phase.',
        },
        {
          kind: 'uml',
          diagram: loggerDiagram,
          caption: 'The diagram grows in the order the framework finds it: entities, then relationships, then the variation point.',
          title: 'Class diagram of the logger',
        },
        {
          kind: 'prose',
          md: 'In the patterns phase, the candidate names one pattern and skips another. `Sink` becomes an interface because the outline promises more outputs, which is the [[strategy-pattern|Strategy pattern]]. Levels could be a [[chain-of-responsibility|Chain of Responsibility]], but one comparison does the job today, and saying so out loud shows judgment.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/logger`, { tests: 'exclude', order: LOGGER_ORDER }),
          runnable: true,
          mainClass: 'logger.Main',
          output: unitOutput(`${U}/logger`),
          caption: 'What the code phase produces in 22 minutes: the core flow, compiling, with a driver. The debug line is dropped because the logger is set to INFO.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/logger`, { only: ['LoggerTest.java'] }),
          runnable: false,
          caption: 'The tests phase: one rule per test. A lambda makes a sink that remembers what it was given.',
        },
      ],
    },
    {
      title: 'Fitting the framework to 45, 60 and 90 minutes',
      intro:
        'The same ten phases fit every round length. What changes is how many minutes each phase gets, and the pattern is worth memorizing: thinking takes about the same time in every round, and extra minutes go to code.',
      blocks: [
        {
          kind: 'table',
          columns: ['Phase', '45 min', '60 min', '90 min'],
          rows: [
            ...FRAMEWORK_PHASES.map((p) => [p.name, String(p.minutes[45]), String(p.minutes[60]), String(p.minutes[90])]),
            ['Total', '45', '60', '90'],
          ],
          caption: 'Minutes per phase for each round length. The interactive timeline under Try it uses the same numbers.',
        },
        {
          kind: 'prose',
          md: `The six design phases take ${total(DESIGN_PHASES, 45)}, ${total(DESIGN_PHASES, 60)} and ${total(DESIGN_PHASES, 90)} minutes in the three lengths. Code grows from ${codeMinutes(45)} to ${codeMinutes(60)} to ${codeMinutes(90)} minutes, and edge cases, extensions and tests from ${total(WRAP_UP_PHASES, 45)} to ${total(WRAP_UP_PHASES, 60)} to ${total(WRAP_UP_PHASES, 90)}. So in a 60-minute round you should be coding by about minute ${total(DESIGN_PHASES, 60)}, whatever the problem.`,
        },
        {
          kind: 'prose',
          md: 'Each phase is a [[timebox]]: when its minutes run out, wrap it up and move on. Glance at the clock at every phase change. A phase that runs over takes its minutes from code, and code is where most rounds are won or lost.',
        },
        {
          kind: 'table',
          columns: ['Style', 'Length', 'Design', 'Code', 'Wrap-up', 'How the mock shifts the framework'],
          rows: Object.values(MOCK_STYLES).map((m) => [
            roundStyle(m.style).name,
            `${m.minutes} min`,
            String(sum(m.phaseMinutes.slice(0, CODE_PHASE))),
            String(m.phaseMinutes[CODE_PHASE] ?? 0),
            String(sum(m.phaseMinutes.slice(CODE_PHASE + 1))),
            m.note,
          ]),
          caption: 'Mock interviews in Practice shift the minutes by style, using the round styles from lesson 10.1.',
        },
        {
          kind: 'prose',
          md: `Read the [[mock-interview|mock interview]] table by its extremes. An [[ood-round|object-oriented design (OOD) discussion]] gives code only ${MOCK_STYLES.OOD.phaseMinutes[CODE_PHASE] ?? 0} of its ${MOCK_STYLES.OOD.minutes} minutes, because the diagram and your reasons carry the grade. A practical multi-part round gives code ${MOCK_STYLES.PM.phaseMinutes[CODE_PHASE] ?? 0} of ${MOCK_STYLES.PM.minutes}, because every part has to pass.`,
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Cutting the wrong phase when you fall behind. Trim diagram detail first and keep the clarifying questions, which are cheap and steer everything else. If code runs long, still keep the last few minutes to name your edge cases and tests out loud.',
        },
      ],
    },
  ],
  tryIt: `Pick a round length, then drag through the round: the timeline shows the phase you should be in and what the interviewer asks there. Try minute 40 in each length. A 45-minute round is already on ${phaseAt(45, 40)}, while the 60- and 90-minute rounds are still in ${phaseAt(60, 40)}.`,
  tryItBlocks: [{ kind: 'timeBudget', title: 'The framework on the clock', phases: FRAMEWORK_PHASES }],
  visualizerIds: [],
  interview: {
    whenToMention:
      'Say the plan out loud in the first minute, in one or two sentences. It shows the interviewer you have a process, invites them to redirect you early, and gives you both a checklist for the round.',
    sayItLikeThis: [
      "Here's my plan: a few minutes of questions, then the main classes and the methods a caller needs, a quick diagram, and code for the core flow. I'll keep the last ten minutes for edge cases, extensions and tests.",
      "We're about halfway, so I'll move to code now and come back to the diagram details if there's time.",
      'Before I add Part 2, let me take a minute to check what it changes: which methods, which classes and which tests.',
    ],
    followUps: [
      {
        q: 'Why not start coding right away?',
        a: 'A few minutes of questions and a sketch decide which classes exist and what the methods take. Coding first usually means rewriting when a requirement surfaces, which costs more than the minutes it saved.',
      },
      {
        q: 'You have ten minutes left. What do you prioritize?',
        a: 'Make sure the core flow compiles and runs, then name the edge cases and tests you would write and where the next requirement would land. A clear plan said out loud earns credit; a half-typed feature does not.',
      },
      {
        q: 'Would you change your approach for a 90-minute machine coding round?',
        a: 'The order stays the same, but the extra time goes to code: a thin version running early, features added one at a time, and real tests at the end. The design phases take about as long as in a shorter round.',
      },
    ],
    redFlags: [
      'Coding in the first five minutes, before a single question.',
      'Thirty minutes of diagrams in a 60-minute round, with no code started.',
      'Refusing to jump ahead when the interviewer asks for code.',
      'No minutes left for edge cases or tests because no phase was timed.',
    ],
  },
  mistakes: [
    'Spending the extra minutes of a longer round on more design. The design phases barely grow; the time is for code, edge cases and tests.',
    "Drawing the diagram straight from the nouns and skipping the public API, so the classes don't match what a caller needs.",
    'Never checking the clock. Glance at it at each phase change, and move on when a phase runs over.',
    'Restarting the whole framework when Part 2 arrives. Run a short loop instead: what changes, which methods, which classes, which tests.',
  ],
  quiz: [
    {
      kind: 'order',
      id: 'frw-q1',
      prompt: 'Put the ten phases of the framework in order.',
      items: FRAMEWORK_PHASES.map((p) => p.name),
      why: 'Questions decide the entities, entities and relationships shape the API, and the API shapes the diagram and the code. Edge cases, extensions and tests then check code that already runs.',
    },
    {
      kind: 'predictOutput',
      id: 'frw-q2',
      prompt: 'This finds the phase running at a minute of a 60-minute round, the way the interactive timeline does. What does it print?',
      snippetId: 'framework-phase-at',
      distractors: [
        '5 Clarify\n17 Public API\n26 Patterns\n47 Code\n48 Code',
        '5 Entities\n17 Class diagram\n26 Code\n47 Edge cases\n48 Edge cases',
        '5 Entities\n17 Class diagram\n26 Patterns\n47 Code\n48 Edge cases',
      ],
      distractorWhy: [
        '`minute < end` is strict, so a phase owns its start minute: minute 5 is the first minute of Entities, not the last of Clarify.',
        'Code starts at minute 26 and runs for 22 minutes, so it ends at 48. Minute 47 is its last minute.',
        'The six design phases add up to 26 minutes (5 + 4 + 3 + 5 + 6 + 3), so Code starts at minute 26 and owns it.',
      ],
      why: 'The running totals are 5, 9, 12, 17, 23, 26 and 48, and each phase owns the minutes from its start up to just before its end. Minute 5 is Entities, 17 is Class diagram, 26 and 47 are Code, and 48 starts Edge cases.',
    },
    {
      kind: 'single',
      id: 'frw-q3',
      prompt: 'Thirty minutes into a 60-minute round, you are still drawing the class diagram. What do you do?',
      options: [
        {
          text: 'Say you are moving to code, start the core flow, and fill in diagram details later if there is time',
          correct: true,
          why: 'Code should have started around minute 26. Saying so out loud shows you manage time, and the core flow is worth more than extra boxes.',
        },
        {
          text: 'Finish the diagram first, since coding without a complete design is risky',
          correct: false,
          why: 'A complete diagram with no code is a weak finish in most styles. The core classes are already drawn, which is enough to start.',
        },
        {
          text: 'Jump to extensions to show senior-level thinking',
          correct: false,
          why: 'Extensions build on code that runs. Without a core flow there is nothing to extend.',
        },
        {
          text: 'Ask the interviewer for ten more minutes',
          correct: false,
          why: 'The round length is fixed. Managing the time you have is part of what is graded.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'frw-q4',
      prompt: 'Compared with a 60-minute round, where do most of the extra 30 minutes of a 90-minute round go?',
      options: [
        { text: 'To code, and then to edge cases and tests', correct: true, why: 'Code grows from 22 to 46 minutes, and edge cases and tests gain two minutes each. Thinking takes about the same time in any round.' },
        { text: 'To clarifying questions', correct: false, why: 'Clarify grows by only one minute, from 5 to 6. The questions that shape the design fit in a few minutes in any round.' },
        { text: 'To the class diagram', correct: false, why: 'The class diagram gets 6 minutes in both lengths. A longer round wants more working code, not a bigger diagram.' },
        { text: 'To patterns', correct: false, why: 'Patterns get 3 minutes in both. More time does not mean more patterns; each still needs a reason.' },
      ],
    },
    {
      kind: 'single',
      id: 'frw-q5',
      prompt: 'You are listing entities when the interviewer says, "Let\'s see some code." What do you do?',
      options: [
        {
          text: 'Follow them: write the core classes now, and mention the phases you skipped so you can return to them',
          correct: true,
          why: 'The framework is a default order, and the interviewer sets the agenda. Noting what you skipped keeps the plan intact.',
        },
        {
          text: 'Politely insist on finishing the class diagram first',
          correct: false,
          why: 'Arguing with the agenda costs time and goodwill. You can sketch the diagram later, or in comments as you code.',
        },
        {
          text: 'Start coding, and stop talking about design',
          correct: false,
          why: 'Coding silently hides your reasoning. Keep naming your choices as you write the classes.',
        },
        {
          text: 'Restart the framework from the clarifying questions',
          correct: false,
          why: 'The questions are done. Restarting ignores the request and wastes minutes.',
        },
      ],
    },
  ],
  takeaways: [
    'Ten phases in a fixed order: clarify, entities, relationships, public API, class diagram, patterns, code, edge cases and concurrency, extensions, tests.',
    'The design phases take about the same time in every round; longer rounds give the extra minutes to code, edge cases and tests.',
    'Follow the interviewer when they jump ahead, check the clock at each phase change, and run a short loop when a new part arrives.',
  ],
  deeper: [
    {
      title: 'when Part 2 arrives',
      blocks: [
        {
          kind: 'prose',
          md: 'A new part restarts a small loop inside the Code phase: clarify what changes, adjust the API, find the classes it touches, code it, and rerun the old tests. Lesson 10.7 covers that loop in depth. In a three-part mock interview, Part 2 arrives ' +
            `${Math.round(part2At * 100)}% of the way through the Code phase and Part 3 at ${Math.round(part3At * 100)}%: around minute ${Math.round(mcCodeStart + part2At * mcCode)} and minute ${Math.round(mcCodeStart + part3At * mcCode)} of a 90-minute machine coding mock.`,
        },
        {
          kind: 'prose',
          md: `Near the end, the ${followUpPhase} phase opens with the problem's first ${MOCK_FOLLOW_UPS} follow-up questions, such as "two cars reach the last spot at once: what happens?" Answer each with the class you would change and why.`,
        },
      ],
    },
    {
      title: 'thread safety in the edge cases phase',
      blocks: [
        {
          kind: 'prose',
          md: 'The logger is not [[thread-safe]] by design yet. If a sink builds a line in several writes, two threads logging at once can interleave their pieces, so each sink should write a line in one step or behind one lock. The logger\'s Part 3 goes further: callers hand messages to a queue, and one background thread writes them, so a slow output never slows the caller.',
        },
      ],
    },
    {
      title: 'the classic form of the logger code',
      blocks: [
        {
          kind: 'prose',
          md: 'The code uses `List.copyOf`, added in Java 10, to keep a private, unmodifiable copy of the sinks. On older Java, write `Collections.unmodifiableList(new ArrayList<>(sinks))`, which copies first and then wraps. The test builds sinks from lambdas, which needs Java 8; before that, each one was an anonymous class.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'List the ten phases of the interview framework.', back: 'Clarify, entities, relationships, public API, class diagram, patterns, code, edge cases and concurrency, extensions, tests.' },
    { front: 'When should coding start in a 60-minute round?', back: `By about minute ${total(DESIGN_PHASES, 60)}. The six design phases take ${total(DESIGN_PHASES, 60)} minutes, and code gets the next ${codeMinutes(60)}.` },
    { front: 'Where do the extra minutes of a 90-minute round go?', back: `Mostly to code (${codeMinutes(90)} minutes instead of ${codeMinutes(60)}), then to edge cases and tests. The design phases stay about the same.` },
    { front: 'What does the public API phase produce?', back: 'The methods a driver calls, with parameters, return types and the errors they throw: one per core use case.' },
    { front: 'What do you do when Part 2 arrives mid-round?', back: 'Run a short loop: clarify what changes, adjust the API, find the classes it touches, code it, and rerun the old tests.' },
    { front: 'The interviewer asks for code before your diagram is done. What do you do?', back: 'Follow them, write the core classes, and note the skipped phases so you can return to them.' },
    { front: 'How does an OOD discussion mock shift the framework?', back: `More time on the class diagram and your reasons: only ${MOCK_STYLES.OOD.phaseMinutes[CODE_PHASE] ?? 0} of its ${MOCK_STYLES.OOD.minutes} minutes are code, and working code is a bonus.` },
  ],
  glossaryTerms: ['clarifying-question', 'api', 'driver', 'variation-point', 'strategy-pattern', 'chain-of-responsibility', 'timebox', 'thread-safe', 'object-oriented-design', 'mock-interview'],
  related: ['round-styles', 'clarifying', 'entities-live', 'designing-api', 'time-pressure', 'new-requirements'],
};

export default frameworkLesson;
