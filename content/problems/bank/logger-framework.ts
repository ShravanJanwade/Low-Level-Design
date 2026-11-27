import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/logger-framework';

/** The logger framework's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'logger',
      name: 'Logger',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'chain', type: 'LogHandler', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'info', params: 'message', returns: '' },
        { visibility: '+', name: 'warn', params: 'message', returns: '' },
        { visibility: '+', name: 'error', params: 'message', returns: '' },
        { visibility: '+', name: 'log', params: 'level, message', returns: '' },
      ],
    },
    {
      id: 'record',
      name: 'LogRecord',
      kind: 'record',
      x: 2,
      y: 36,
      fields: [
        { visibility: '-', name: 'time', type: 'Instant', isFinal: true },
        { visibility: '-', name: 'level', type: 'Level', isFinal: true },
        { visibility: '-', name: 'logger', type: 'String', isFinal: true },
        { visibility: '-', name: 'thread', type: 'String', isFinal: true },
        { visibility: '-', name: 'message', type: 'String', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'handler',
      name: 'LogHandler',
      kind: 'abstract',
      x: 52,
      y: 2,
      fields: [{ visibility: '-', name: 'next', type: 'LogHandler' }],
      methods: [
        { visibility: '+', name: 'then', params: 'next', returns: 'LogHandler' },
        { visibility: '+', name: 'handle', params: 'record', returns: '' },
        { visibility: '#', name: 'process', params: 'record', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'filter',
      name: 'LevelFilter',
      kind: 'class',
      x: 40,
      y: 28,
      fields: [{ visibility: '-', name: 'minimum', type: 'Level', isFinal: true }],
      methods: [{ visibility: '#', name: 'process', params: 'record', returns: 'boolean' }],
    },
    {
      id: 'sinkhandler',
      name: 'SinkHandler',
      kind: 'class',
      x: 74,
      y: 28,
      fields: [
        { visibility: '-', name: 'formatter', type: 'Formatter', isFinal: true, since: 1 },
        { visibility: '-', name: 'sink', type: 'Sink', isFinal: true },
      ],
      methods: [{ visibility: '#', name: 'process', params: 'record', returns: 'boolean' }],
    },
    {
      id: 'level',
      name: 'Level',
      kind: 'enum',
      x: 40,
      y: 50,
      constants: ['DEBUG', 'INFO', 'WARN', 'ERROR'],
      fields: [],
      methods: [{ visibility: '+', name: 'atLeast', params: 'threshold', returns: 'boolean' }],
    },
    {
      id: 'sink',
      name: 'Sink',
      kind: 'interface',
      x: 139,
      y: 36,
      fields: [],
      methods: [{ visibility: '+', name: 'write', params: 'line', returns: '', isAbstract: true }],
    },
    {
      id: 'console',
      name: 'ConsoleSink',
      kind: 'class',
      x: 123,
      y: 56,
      fields: [{ visibility: '-', name: 'out', type: 'PrintStream', isFinal: true }],
      methods: [],
    },
    {
      id: 'memory',
      name: 'MemorySink',
      kind: 'class',
      x: 151,
      y: 56,
      fields: [{ visibility: '-', name: 'lines', type: 'Deque<String>', isFinal: true }],
      methods: [{ visibility: '+', name: 'lines', params: '', returns: 'List<String>' }],
    },
    {
      id: 'async',
      name: 'AsyncSink',
      kind: 'class',
      x: 145,
      y: 2,
      fields: [
        { visibility: '-', name: 'target', type: 'Sink', isFinal: true },
        { visibility: '-', name: 'queue', type: 'BlockingQueue<Entry>', isFinal: true },
        { visibility: '-', name: 'writer', type: 'Thread', isFinal: true },
        { visibility: '-', name: 'closed', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'write', params: 'line', returns: '' },
        { visibility: '+', name: 'flush', params: '', returns: '' },
        { visibility: '+', name: 'close', params: '', returns: '' },
        { visibility: '+', name: 'failures', params: '', returns: 'int' },
      ],
    },
    {
      id: 'formatter',
      name: 'Formatter',
      kind: 'interface',
      x: 74,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'format', params: 'record', returns: 'String', isAbstract: true }],
    },
    { id: 'text', name: 'TextFormatter', kind: 'class', x: 62, y: 70, fields: [], methods: [] },
    { id: 'json', name: 'JsonFormatter', kind: 'class', x: 86, y: 70, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-chain', from: 'logger', to: 'handler', kind: 'association', navigable: true, label: 'chain', toMultiplicity: '1', field: 'chain' },
    { id: 'r-creates', from: 'logger', to: 'record', kind: 'dependency', label: 'creates' },
    { id: 'r-filter', from: 'filter', to: 'handler', kind: 'inheritance' },
    { id: 'r-sinkhandler', from: 'sinkhandler', to: 'handler', kind: 'inheritance' },
    { id: 'r-minimum', from: 'filter', to: 'level', kind: 'association', navigable: true, label: 'minimum', toMultiplicity: '1', field: 'minimum' },
    { id: 'r-sink', from: 'sinkhandler', to: 'sink', kind: 'association', navigable: true, label: 'sink', toMultiplicity: '1', field: 'sink' },
    { id: 'r-console', from: 'console', to: 'sink', kind: 'realization' },
    { id: 'r-formatter', from: 'sinkhandler', to: 'formatter', kind: 'association', navigable: true, label: 'formatter', toMultiplicity: '1', field: 'formatter' },
    { id: 'r-text', from: 'text', to: 'formatter', kind: 'realization' },
    { id: 'r-json', from: 'json', to: 'formatter', kind: 'realization' },
    { id: 'r-memory', from: 'memory', to: 'sink', kind: 'realization' },
    { id: 'r-async', from: 'async', to: 'sink', kind: 'realization' },
    {
      id: 'r-target',
      from: 'async',
      to: 'sink',
      kind: 'association',
      navigable: true,
      label: 'target',
      toMultiplicity: '1',
      fromSide: 'bottom',
      toSide: 'right',
      field: 'target',
    },
  ],
  stages: [
    {
      caption: 'Part 1: Logger stamps each message into a LogRecord and hands it to the head of a chain. LevelFilter stops quiet records; SinkHandler writes the rest and passes them on.',
      add: ['logger', 'record', 'handler', 'filter', 'sinkhandler', 'level', 'sink', 'console', 'r-chain', 'r-creates', 'r-filter', 'r-sinkhandler', 'r-minimum', 'r-sink', 'r-console'],
      focus: ['handler', 'filter', 'sinkhandler'],
    },
    {
      caption: 'Part 2: SinkHandler joins any Formatter to any Sink, so formats and destinations vary on their own. MemorySink keeps the newest lines.',
      add: ['formatter', 'text', 'json', 'memory', 'r-formatter', 'r-text', 'r-json', 'r-memory'],
      focus: ['formatter', 'memory'],
    },
    {
      caption: 'Part 3: AsyncSink is a Sink that wraps a Sink. Callers only queue a line; one background thread writes it to the target.',
      add: ['async', 'r-async', 'r-target'],
      focus: ['async'],
    },
  ],
};

/** One line in the part 3 demo: a till logs, and the line reaches memory on the writer thread. */
const asyncSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till-1', kind: 'actor' },
    { id: 'logger', label: 'checkout: Logger' },
    { id: 'filter', label: 'gate: LevelFilter' },
    { id: 'handler', label: 'text: SinkHandler' },
    { id: 'async', label: 'async: AsyncSink' },
    { id: 'writer', label: 'log-writer thread' },
    { id: 'memory', label: 'memory: MemorySink' },
  ],
  messages: [
    { from: 'till', to: 'logger', label: 'info("Till 1 order 1")', kind: 'sync', caption: 'A till thread logs. Everything up to the queue happens on this thread.' },
    {
      from: 'logger',
      to: 'filter',
      label: 'handle(record)',
      kind: 'sync',
      caption: 'The logger stamps the time and the thread name, till-1, into a LogRecord, and hands it to the head of the chain.',
    },
    { from: 'filter', to: 'handler', label: 'handle(record)', kind: 'sync', caption: 'INFO is at least INFO, so the gate passes the record on.' },
    { from: 'handler', to: 'async', label: 'write(line)', kind: 'sync', caption: 'SinkHandler formats the line on the till thread and writes it to its sink, which is an AsyncSink.' },
    { from: 'async', to: 'handler', label: 'queued', kind: 'return', caption: 'write puts the line in the queue and returns at once. The till never waits for the memory sink.' },
    { from: 'writer', to: 'async', label: 'take()', kind: 'sync', caption: 'Meanwhile the writer thread takes the next line from the queue.' },
    {
      from: 'writer',
      to: 'memory',
      label: 'write(line)',
      kind: 'sync',
      caption: 'Only this thread ever calls the target, so the memory sink needs no lock of its own.',
    },
    {
      from: 'till',
      to: 'async',
      label: 'close()',
      kind: 'sync',
      caption: 'At the end, close queues a Stop marker behind the last line and joins the writer thread, so every queued line is written first.',
    },
  ],
};

const parts = [
  problemPart('logger-framework', 1, diagram, {
    requirement: 'Part 1: code logs messages at four levels, and a chain of handlers drops the quiet ones and writes the rest to the console.',
    brief: `\`Level\`, \`LogRecord\` and \`Sink\` are given. Build these; the tests call:

- \`LogHandler\` in \`loggerframework.handler\`, an abstract link in a chain. \`LogHandler then(LogHandler next)\` links the next handler and returns it, so \`a.then(b).then(c)\` builds a chain left to right. A second link throws \`IllegalStateException\`, and a link that would loop back throws \`IllegalArgumentException\`. \`void handle(LogRecord record)\` calls \`process(record)\` and passes the record to the next handler only if \`process\` returned true.
- \`LevelFilter(Level minimum)\`, a handler that stops every record below its level.
- \`SinkHandler(Sink sink)\`, a handler that writes \`time LEVEL [thread] logger: message\` to its sink and passes the record on.
- \`ConsoleSink(PrintStream out)\`, a sink that prints each line.
- \`Logger(String name, Clock clock, LogHandler chain)\` in \`loggerframework\`, with \`debug\`, \`info\`, \`warn\`, \`error\` and \`log(Level, String)\`. Each call stamps a \`LogRecord\` with the clock's time and the calling thread's name, and hands it to the chain.

A blank logger name throws \`IllegalArgumentException\`. Design checks make sure \`Logger\` never names a concrete handler or a sink, and that every handler keeps its fields private.`,
    hints: [
      'Keep a private `next` field in `LogHandler`. `handle` is two lines: run `process`, and if it returned true and there is a next handler, call its `handle`.',
      'To spot a loop in `then`, walk from the handler you are about to link along its `next` links. If you meet `this`, refuse.',
      '`Logger.log` builds the record from `clock.instant()` and `Thread.currentThread().getName()`. The injected clock keeps every line in the tests exact.',
    ],
    solutionNotes:
      '`Logger` only stamps a record and hands it to the head of the chain, so it never changes when the routing does. Each handler does one job and decides whether the record goes on: a `LevelFilter` stops quiet records, and a `SinkHandler` writes and passes them on. `then` refuses a second link and a loop, so a chain can neither lose its tail nor run forever.',
    openFirst: 'loggerframework/handler/LogHandler.java',
  }),
  problemPart('logger-framework', 2, diagram, {
    requirement: 'Part 2: lines go to several sinks, each behind its own level gate, as plain text or as JSON.',
    brief: `\`Formatter\` is given: it turns a record into one line. Build:

- \`TextFormatter\`, the part 1 line, and \`JsonFormatter\`, one object per line with the fields \`time\`, \`level\`, \`logger\`, \`thread\` and \`message\` in that order, all as strings. Escape quotes, backslashes, line breaks, tabs and other control characters in every field, so each line stays one valid line.
- \`SinkHandler(Formatter formatter, Sink sink)\`, which replaces the part 1 constructor: the handler formats with whatever it is given.
- \`MemorySink(int capacity)\`, which keeps the newest \`capacity\` lines and drops the oldest when full. \`List<String> lines()\` returns them oldest first, read-only. A capacity below 1 throws \`IllegalArgumentException\`.

One chain can now feed several sinks: a sink handler in front of a gate sees every record, and one behind it sees only what the gate lets through. A design check makes sure \`SinkHandler\` names only the \`Formatter\` and \`Sink\` interfaces.`,
    hints: [
      'Write one small `quote` method that escapes a string and wraps it in quotes, and use it for every field. A `switch` on each character handles the special ones.',
      'An `ArrayDeque` makes the memory sink easy: add at the back, and remove from the front when the size reaches the capacity.',
      'The routing needs no new code: a `SinkHandler` first for everything, then a `LevelFilter` and the next sink, and so on. The order of the links is the configuration.',
    ],
    solutionNotes:
      'Formats and sinks are two independent strategies, and `SinkHandler` joins one of each, so any format can go to any sink without a class for each pair. The order of the links routes the levels: a sink in front of a gate sees everything, and one behind it sees only what passed. The JSON formatter escapes every field, so a quote or a line break in a message cannot break the line.',
    openFirst: 'loggerframework/format/JsonFormatter.java',
  }),
  problemPart('logger-framework', 3, diagram, {
    requirement: 'Part 3: an asynchronous sink writes on a background thread, so logging never waits for a slow sink.',
    brief: `Build \`AsyncSink\` in \`loggerframework.sink\`: a \`Sink\` that wraps another sink and writes to it on one background thread.

- \`AsyncSink(Sink target, int capacity, ThreadFactory threads)\`: a queue with room for \`capacity\` lines, and one thread from the factory, started at once. A capacity below 1 throws \`IllegalArgumentException\`.
- \`write(String line)\` queues the line and returns. When the queue is full it waits for room, so no line is ever dropped. After \`close\`, it throws \`IllegalStateException\`.
- \`flush()\` returns once every line written before the call has reached the target.
- \`close()\` writes everything still queued, stops the background thread and waits for it to end. A second \`close\` does nothing, and \`flush\` after \`close\` returns at once.
- \`int failures()\` counts the lines the target threw on. The background thread carries on after each one.

Lines from one thread reach the target in the order they were written. The racing tests hold the background thread inside a slow sink to force the hard cases, run 50 times, and check that every background thread has stopped. Design checks make sure \`AsyncSink\` wraps a \`Sink\`, keeps its lines in a \`BlockingQueue\` and keeps its fields private.`,
    hints: [
      'An `ArrayBlockingQueue` gives you the bounded queue and the waiting for free. The background thread loops on `take()` and writes each line to the target.',
      'Put small markers in the queue next to the lines: a flush marker holding a `CountDownLatch` that the writer counts down, and a stop marker that ends the loop. `close` queues the stop marker, then calls `join` on the thread.',
      'Hold one lock while you check `closed` and put the line, and take the same lock in `close` to set `closed` and queue the stop marker, so no line can land behind it. Catch what the target throws inside the loop, so one bad line cannot end the thread.',
    ],
    solutionNotes:
      '`AsyncSink` is a decorator: callers write to it like any sink, and its one thread writes to the sink inside, so nothing else in the framework changed. Markers in the queue keep the promises simple: flush waits for its marker to be reached, and close queues a stop marker behind the last line and joins the thread. One lock makes the check of `closed` and the put a single step, so a line is either written or refused, never lost.',
    openFirst: 'loggerframework/sink/AsyncSink.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'logger-framework',
  number: 7,
  title: 'Logger framework',
  tier: 1,
  flagship: false,
  styles: ['OOD', 'CD'],
  minutes: 60,
  prompt: 'Design a logging framework. Application code logs messages at different levels, and whoever sets it up decides which messages go where and in what format. Logging must never slow the application down.',
  askTheInterviewer: [
    {
      q: 'Which levels are there, and how do they compare?',
      answer: 'DEBUG, INFO, WARN and ERROR, from least to most serious. A destination takes one level and everything more serious.',
      importance: 'mustAsk',
      why: 'Ordered levels make every gate one comparison, which keeps each link of the chain tiny.',
    },
    {
      q: 'Can different destinations take different levels?',
      answer: 'Yes: everything to a debug buffer, INFO and up to the console, and ERROR to the alerts.',
      importance: 'mustAsk',
      why: 'Routing by level is the heart of the design, and a [[chain-of-responsibility|chain]] of gates and writers expresses it in the order of its links.',
    },
    {
      q: 'Which formats are needed?',
      answer: 'Plain text for people and JSON for log tools. More may come.',
      importance: 'mustAsk',
      why: 'Formats vary independently of destinations, so each one is a [[strategy-pattern|strategy]], and any format can go to any sink.',
    },
    {
      q: 'Can logging make the caller wait?',
      answer: 'No. A slow destination must never hold up a till.',
      importance: 'mustAsk',
      why: 'It is the case for an asynchronous sink: a queue and a background thread, with clear rules for flush and close.',
    },
    {
      q: 'What happens to waiting messages when the application shuts down?',
      answer: 'close must write every waiting message before it returns.',
      importance: 'mustAsk',
      why: 'It defines what close promises, and a test can hold the writer thread to prove it.',
    },
    {
      q: 'What if messages arrive faster than they can be written?',
      answer: 'Nothing may be lost for now, and memory must stay bounded.',
      importance: 'useful',
      why: 'A bounded queue whose writers wait when it is full gives [[backpressure]]. Dropping lines is the alternative, and the first extension shows it.',
    },
    {
      q: 'Which thread name and time should a line show?',
      answer: 'The caller’s, at the moment it logged.',
      importance: 'useful',
      why: 'Capture both in the record on the calling thread, before any hand-off to a background thread.',
    },
    {
      q: 'Must messages from one thread stay in order?',
      answer: 'Yes. Across threads, any interleaving is fine.',
      importance: 'useful',
      why: 'One queue with one writer thread keeps each thread’s lines in order for free.',
    },
    {
      q: 'Should a failing destination stop logging?',
      answer: 'No. Count the failure and carry on.',
      importance: 'useful',
      why: 'The writer thread must catch what a sink throws, or one bad line would quietly end all logging.',
    },
    {
      q: 'Is there one global logger?',
      answer: 'Nothing requires one. Each part of the code can have its own named logger.',
      importance: 'useful',
      why: 'Loggers that are built and passed in keep tests independent, where a global [[singleton-pattern|Singleton]] would share state between them.',
    },
    {
      q: 'Which log viewer will the team use?',
      answer: 'That does not matter today.',
      importance: 'irrelevant',
      why: 'Viewers read the output, and nothing in the framework depends on them.',
    },
    {
      q: 'Should the console lines be in colour?',
      answer: 'Not today.',
      importance: 'irrelevant',
      why: 'Colour is presentation; at most it would be one more formatter.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Code logs messages at four levels, and each line shows the time, the level, the thread, the logger and the message.',
        'Whoever sets logging up decides which levels reach which sinks, through the order of the handlers in a chain.',
        'Lines come as plain text or JSON, and go to the console, to memory, or to any other sink.',
        'An asynchronous sink writes on a background thread, with flush and close that promise every queued line is written.',
      ],
      nonFunctional: [
        'Callers never wait for a slow sink, unless the queue is full.',
        'Memory stays bounded: the queue and the memory sink have fixed capacities.',
        'Safe to call from many threads at once, with each thread’s lines kept in order.',
      ],
      outOfScope: [
        'Files, rotation and network destinations; the `Sink` interface leaves room for them.',
        'Configuration files and changing levels while the application runs.',
        'Structured fields beyond the message, such as request ids.',
      ],
    },
    useCases: [
      'A developer logs at DEBUG while testing, and only INFO and above reach the console in the shop.',
      'Errors also go to an alerts sink as JSON, for a tool that pages the manager.',
      'The support screen shows the last 100 lines from a memory sink.',
      'Three tills log at the same moment, and none of them waits for a slow sink.',
    ],
    api: [
      {
        signature: 'void log(Level level, String message)',
        description: 'Stamps the message with the time and the calling thread, then sends the record down the chain. debug, info, warn and error call it.',
      },
      {
        signature: 'LogHandler then(LogHandler next)',
        description: 'Links the next handler and returns it, so a chain reads left to right. Refuses a second link and a loop.',
      },
      {
        signature: 'SinkHandler(Formatter formatter, Sink sink)',
        description: 'Writes each record that reaches it, in its format, to its sink, and passes the record on.',
      },
      {
        signature: 'void write(String line)',
        description: "AsyncSink's write queues the line and returns, waiting only while the queue is full. Throws IllegalStateException after close.",
      },
      { signature: 'void flush()', description: 'Returns once every line written before the call has reached the target sink.' },
      { signature: 'void close()', description: 'Writes every queued line, stops the background thread and waits for it. A second call does nothing.' },
    ],
    entities: [
      { name: 'Logger', why: 'What application code calls: it stamps a record and hands it to the chain.' },
      { name: 'LogRecord', why: 'One message with its time, level, logger and thread, fixed when it was logged.' },
      { name: 'Level', why: 'DEBUG to ERROR, in order, so a gate is one comparison.' },
      { name: 'LogHandler', why: 'A link in the chain: do one job, then pass the record on or stop it.' },
      { name: 'LevelFilter', why: 'A gate that stops records below its level.' },
      { name: 'SinkHandler', why: 'Formats each record and writes it to a sink, then passes it on.' },
      { name: 'Formatter', why: 'How a record becomes a line.' },
      { name: 'TextFormatter', why: 'A line for people to read.' },
      { name: 'JsonFormatter', why: 'One escaped JSON object per line, for log tools.' },
      { name: 'Sink', why: 'Where lines go.' },
      { name: 'ConsoleSink', why: 'Prints each line.' },
      { name: 'MemorySink', why: 'Keeps the newest lines, such as for a support screen.' },
      { name: 'AsyncSink', why: 'Queues lines and writes them to the sink inside on one background thread.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Chain of Responsibility',
        why: 'Every record travels a chain of handlers. A `LevelFilter` stops records below its level and a `SinkHandler` writes and passes them on, so the order of the links routes each level to its sinks. This is the [[middleware]] shape: each handler does its own job, then passes the record on or stops it.',
      },
      {
        pattern: 'Strategy',
        why: '`Formatter` and `Sink` are strategies that `SinkHandler` holds. Text or JSON, console or memory: any format goes to any sink, and a new one is one class.',
      },
      {
        pattern: 'Decorator',
        why: '`AsyncSink` is a `Sink` that wraps a `Sink`: callers write to it like any sink, and its thread writes to the one inside. The second extension decorates `Formatter` the same way to mask card numbers.',
      },
      {
        pattern: 'Value Object',
        why: '`LogRecord` is an immutable record made on the calling thread, so the time and the thread name are fixed before any hand-off.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Bridge',
        why: 'Bridge splits an abstraction hierarchy from an implementation hierarchy, such as kinds of logger that each work with any sink. Here the one joint is `SinkHandler`, which holds a `Formatter` and a `Sink` as two strategies, and that already avoids classes such as `JsonConsoleSink` and `TextMemorySink`.',
      },
      {
        pattern: 'Null Object',
        why: 'Every logger is built with a real chain, so no code ever holds a missing logger. A do-nothing logger would earn its place in a library whose users may not configure logging, so their code can still call `info` without a null check.',
      },
      {
        pattern: 'Singleton',
        why: 'There is no global logger: each `Logger` is built with its name, clock and chain and passed to the code that uses it, so every test builds its own. A static factory is convenient in an application, but it hides the dependency and lets tests share state.',
      },
    ],
    sequence: asyncSequence,
    solution,
    solutionNotes: {
      'loggerframework/Logger.java:47': 'The time and the thread name are read here, on the calling thread, before anything is handed to another thread.',
      'loggerframework/handler/LogHandler.java:11': 'The link to the next handler. It is set once, while the chain is built, and never again.',
      'loggerframework/handler/LogHandler.java:19': 'then walks the chain it is about to link, so a chain can never loop back and run forever.',
      'loggerframework/handler/LogHandler.java:31': "The whole chain in one line: do this handler's job, and pass the record on unless the job said stop.",
      'loggerframework/handler/LevelFilter.java:17': 'A gate is one comparison, because the levels are ordered.',
      'loggerframework/handler/SinkHandler.java:20': 'Any formatter, any sink: the handler joins one of each and knows neither concrete class.',
      'loggerframework/format/JsonFormatter.java:18': 'Every field goes through quote, so a quote, a backslash or a line break in any field cannot break the line.',
      'loggerframework/sink/MemorySink.java:24': 'The memory sink drops its oldest line when full, so a busy day cannot fill the memory.',
      'loggerframework/sink/AsyncSink.java:20': 'A bounded BlockingQueue: callers put lines in, one thread takes them out, and memory cannot grow without limit.',
      'loggerframework/sink/AsyncSink.java:33': 'The thread starts last, so it sees every field the constructor set.',
      'loggerframework/sink/AsyncSink.java:40': 'The check of closed and the put happen under one lock, so no line can slip in behind the Stop marker and be lost.',
      'loggerframework/sink/AsyncSink.java:55': 'flush queues a marker and waits for the writer to reach it, which means every earlier line has been written.',
      'loggerframework/sink/AsyncSink.java:70': 'close queues a Stop marker behind the last line, then joins the thread: everything queued is written before close returns.',
      'loggerframework/sink/AsyncSink.java:106': 'Only this thread ever calls the target, so a sink without locks of its own is still safe.',
      'loggerframework/sink/AsyncSink.java:108': 'A sink that throws costs one line, not the writer thread: the failure is counted and the loop carries on.',
    },
    demoOutput: demoOutput('logger-framework-p3'),
    concurrency: `**What is shared.** Every till thread calls the same \`Logger\`, the same chain and the same \`AsyncSink\`. The handlers hold only final fields and a \`next\` link that is set while the chain is built, so the chain is safe to share once it is built before the threads start. The waiting lines live in an \`ArrayBlockingQueue\`, which is [[thread-safe]] and makes a writer wait while it is full.

**The race to guard.** If \`write\` checked \`closed\` and then put the line as two separate steps, \`close\` could slip its Stop marker in between, and a line that \`write\` accepted would never be written. Holding the sink's lock across the check and the put makes them one step, and \`close\` takes the same lock to set \`closed\` and queue the Stop marker. Only the writer thread ever calls the target sink, which is [[thread-confinement]]: \`MemorySink\` needs no lock of its own.

**What flush and close promise.** \`flush\` queues a marker and waits on a [[count-down-latch|latch]] until the writer reaches it, so every earlier line has been written. \`close\` refuses new lines, queues a [[poison-pill|Stop marker]] behind the last one and joins the writer thread, so nothing queued is lost and no thread is left running. Reading \`MemorySink.lines()\` is safe after either one, because the latch and the join give [[happens-before]].

**How the tests prove it.** Each racing test uses a gated sink that holds the writer thread, which forces the dangerous moment on every run instead of hoping for it. The racing tests are tagged and repeated 50 times, and every test closes its sinks and checks that each background thread has stopped.`,
    edgeCases: [
      'A record below a gate stops there, but the sinks in front of the gate still see it.',
      'Linking a handler twice, or linking a chain back to itself, is refused when the chain is built.',
      'Quotes, backslashes, line breaks and control characters in any field are escaped, so each JSON line stays one valid line.',
      'The memory sink drops its oldest line when it is full.',
      'A full queue makes the writer wait, and a write after close throws IllegalStateException.',
      'Closing twice is harmless, and flush after close returns at once.',
      'A sink that throws costs one line and is counted; the writer thread carries on.',
    ],
    testsExplained: [
      {
        test: 'a filter in the middle stops a record for the handlers after it, not before it',
        proves: 'The chain routes by the order of its links: a gate affects only the handlers behind it.',
      },
      { test: 'one chain sends each record to every sink whose level gate it passes', proves: 'Several sinks with different levels need no new code, only a chain in the right order.' },
      { test: 'the JSON formatter escapes quotes, backslashes and line breaks', proves: 'A message cannot break the JSON line, whatever it holds.' },
      {
        test: 'write returns while the sink is still busy with an earlier line',
        proves: 'The caller only queues the line: a gated sink holds the writer thread, and write still returns.',
      },
      {
        test: 'close waits for the queued lines, then stops the background thread',
        proves: 'close keeps its promise: with the writer held, close is still waiting, and every line arrives once the gate opens.',
      },
      { test: 'writes racing with close are either written or refused, never lost', proves: 'The check of closed and the put are one step, so no accepted line goes missing.' },
      { test: 'a full queue makes the writer wait instead of dropping lines', proves: 'The bounded queue gives back-pressure: memory stays bounded and no line is lost.' },
      { test: 'AsyncSink is a Sink that wraps another Sink', proves: 'A reflection check that the asynchronous sink is a decorator, so it can wrap any sink.' },
    ],
    extensions: [
      {
        whatIf: 'What if logging must never make a till wait, even when the queue is full?',
        change:
          'Swap `put` for `offer` in `write`: when the queue is full, the line is dropped and counted, and the caller returns at once. That trades completeness for speed, so say it out loud and expose the count, so a dashboard can show that lines were lost. The flush and Stop markers still use `put`, because losing one of them would break flush or close.',
        before: pickFiles(solution, ['loggerframework/sink/AsyncSink.java']),
        after: unitFiles(`${EXT}/ext-drop-when-full`, { only: ['AsyncSink.java'] }),
      },
      {
        whatIf: 'What if card numbers must never appear in any log?',
        change:
          'Wrap the formatter, not the sink and not every call site: a `RedactingFormatter` asks the formatter inside for its line, then masks every run of 13 to 19 digits down to its last four. It works around text and JSON alike, so a new format is masked for free. It is a decorator again, this time on `Formatter`.',
        before: pickFiles(solution, ['loggerframework/format/TextFormatter.java']),
        after: unitFiles(`${EXT}/ext-redact-cards`, { only: ['RedactingFormatter.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'log, through a chain of H handlers', time: 'O(H), plus the cost of each format and write', space: 'O(1) beyond the line' },
      { operation: 'AsyncSink.write', time: 'O(1) to queue, or a wait while the queue is full', space: 'O(capacity) for the queue' },
      { operation: 'MemorySink.write', time: 'O(1): an ArrayDeque at both ends', space: 'O(capacity)' },
      { operation: 'JsonFormatter.format, for fields of total length M', time: 'O(M)', space: 'O(M)' },
    ],
    mistakes: [
      'A switch on the level inside one big log method that writes to every destination. Every new destination or rule edits it; a chain of gates and writers adds a class instead.',
      'Formatting inside each sink, so JSON on the console needs a new `ConsoleJsonSink`. Keep formats and sinks apart and join them in `SinkHandler`.',
      'Reading the thread name or the time on the background thread. Every line then says log-writer; capture both when the record is made.',
      'An unbounded queue. A slow sink then becomes an out-of-memory error; bound the queue, and decide between waiting and dropping.',
      'A close that interrupts the writer and returns. The queued lines are lost; queue a Stop marker behind them and join the thread.',
      'Checking `closed` and then putting, as two separate steps. A line can slip in behind the Stop marker and vanish, though `write` returned normally.',
      'Letting an exception from a sink end the writer thread. Every later line is then lost without a word; catch it, count it and carry on.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Levels, a level gate and a console sink work, with the time, the level, the thread and the logger name on each line.',
          'Formats and sinks are separate classes rather than branches in one method.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'The chain of handlers routes records by level to several sinks, and the JSON formatter escapes every field.',
          'The asynchronous sink uses a bounded `BlockingQueue` and one writer thread, and the candidate defines what flush and close promise.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains the race between write and close, and why only the writer thread touches the target sink.',
          'Tests concurrency with gates that force the bad interleavings, repeats them, and proves every thread stops; weighs waiting against dropping when the queue is full.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you send ERROR lines to a pager?',
      a: 'Write a Sink that calls the pager, and link a LevelFilter for ERROR and a SinkHandler in front of it. Wrap that sink in an AsyncSink, since a pager call is slow. Nothing else changes.',
    },
    {
      q: 'Why is the asynchronous part a sink and not the whole logger?',
      a: 'Formatting on the caller keeps the record’s context, and it lets each sink choose: a fast console can stay synchronous while a slow sink goes through a queue. Making the whole chain asynchronous works too, but then the record must carry everything the handlers need, captured on the caller.',
    },
    {
      q: 'What happens when the application exits without calling close?',
      a: 'With a daemon writer thread, the lines still in the queue are lost. A shutdown hook that calls close, or a writer thread that is not a daemon, fixes that. A graceful shutdown is part of the contract.',
    },
    {
      q: 'Would you use a global LoggerFactory?',
      a: 'Applications often do, for convenience. In this design each logger is built and passed in, so tests build their own chains and share nothing; a static factory would hide that dependency.',
    },
    {
      q: 'How would you test that close does not lose lines?',
      a: 'Hold the writer thread inside a gated sink, queue several lines, call close on another thread and check that it is still waiting. Then open the gate and check that every line arrived and the thread stopped.',
    },
    {
      q: 'How would you change one logger’s level while the application runs?',
      a: 'Make the minimum in its LevelFilter a volatile field with a setter, or swap in a new chain through an atomic reference. Either way, the change must become visible to every thread that logs.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Levels, the chain, both formats with escaping, the bounded memory sink and the asynchronous sink behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'The check of `closed` and the put are one step, only the writer thread calls the target, and flush and close keep their promises.', weight: 20, lessonId: 'producer-consumer' },
    { area: 'patterns', item: 'A chain of handlers for levels, formatters and sinks as strategies, and the asynchronous sink as a decorator.', weight: 15, lessonId: 'chain-of-responsibility' },
    { area: 'tests', item: 'Racing tests force the bad interleavings with gates, run 50 times, and prove every background thread stops.', weight: 15, lessonId: 'testing-concurrency' },
    { area: 'extensibility', item: 'A new format, sink or handler is one class, and `Logger` and `SinkHandler` name only interfaces.', weight: 10, lessonId: 'ocp' },
    { area: 'validation', item: 'Bad links, blank names, bad capacities and writes after close are refused with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: "Handlers and sinks keep their fields private, and no caller can change a record or a sink's lines.", weight: 5, lessonId: 'minimizing-mutability' },
    { area: 'time', item: 'Synchronous logging working end to end before the formats, then the asynchronous sink.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
