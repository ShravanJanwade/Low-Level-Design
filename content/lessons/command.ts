import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-3-command';

/** The pain: edits are methods, and undo switches over string-coded history entries. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'editor',
      name: 'BoardEditor',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'board', type: 'PriceBoard', isFinal: true },
        { visibility: '-', name: 'history', type: 'Deque<Edit>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'setPrice', params: 'drink: String, cents: long', returns: '' },
        { visibility: '+', name: 'removeDrink', params: 'drink: String', returns: '' },
        { visibility: '+', name: 'happyHour', params: '', returns: '' },
        { visibility: '+', name: 'undo', params: '', returns: '' },
      ],
    },
    {
      id: 'edit',
      name: 'Edit',
      kind: 'record',
      x: 56,
      y: 2,
      fields: [
        { visibility: '-', name: 'kind', type: 'String', isFinal: true },
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'oldCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'board',
      name: 'PriceBoard',
      kind: 'class',
      x: 56,
      y: 24,
      fields: [],
      methods: [
        { visibility: '+', name: 'set', params: 'drink: String, cents: long', returns: '' },
        { visibility: '+', name: 'remove', params: 'drink: String', returns: '' },
      ],
    },
  ],
  relations: [
    { id: 'r-history', from: 'editor', to: 'edit', kind: 'association', navigable: true, label: 'history', toMultiplicity: '*' },
    { id: 'r-board', from: 'editor', to: 'board', kind: 'association', navigable: true, label: 'board' },
  ],
};

/** The Command structure: the editor stacks Command objects; each command knows its receiver. */
export const commandDiagram: UmlDiagram = {
  classes: [
    {
      id: 'editor',
      name: 'BoardEditor',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'queue', type: 'Deque<Command>', isFinal: true },
        { visibility: '-', name: 'undoStack', type: 'Deque<Command>', isFinal: true },
        { visibility: '-', name: 'redoStack', type: 'Deque<Command>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'run', params: 'command: Command', returns: '' },
        { visibility: '+', name: 'undo', params: '', returns: '' },
        { visibility: '+', name: 'redo', params: '', returns: '' },
      ],
    },
    {
      id: 'command',
      name: 'Command',
      kind: 'interface',
      x: 56,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: '', isAbstract: true },
        { visibility: '+', name: 'undo', params: '', returns: '', isAbstract: true },
        { visibility: '+', name: 'description', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'setPrice',
      name: 'SetPrice',
      kind: 'class',
      x: 50,
      y: 26,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: '' },
        { visibility: '+', name: 'undo', params: '', returns: '' },
      ],
    },
    {
      id: 'macro',
      name: 'MacroCommand',
      kind: 'class',
      x: 74,
      y: 26,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: '' },
        { visibility: '+', name: 'undo', params: '', returns: '' },
      ],
    },
    {
      id: 'board',
      name: 'PriceBoard',
      kind: 'class',
      x: 40,
      y: 46,
      fields: [],
      methods: [
        { visibility: '+', name: 'set', params: 'drink: String, cents: long', returns: '' },
        { visibility: '+', name: 'remove', params: 'drink: String', returns: '' },
      ],
    },
  ],
  relations: [
    { id: 'r-holds', from: 'editor', to: 'command', kind: 'association', navigable: true, label: 'undoStack', toMultiplicity: '*', field: 'undoStack' },
    { id: 'r-set', from: 'setPrice', to: 'command', kind: 'realization' },
    { id: 'r-macro', from: 'macro', to: 'command', kind: 'realization' },
    { id: 'r-steps', from: 'macro', to: 'command', kind: 'aggregation', label: 'steps', toMultiplicity: '*', field: 'steps' },
    { id: 'r-board', from: 'setPrice', to: 'board', kind: 'association', navigable: true, label: 'board', field: 'board' },
  ],
  stages: [
    { caption: 'Command names a request that can run and reverse itself.', add: ['command'], focus: ['command'] },
    {
      caption: 'Each kind of request is a class. SetPrice holds its receiver, the board; MacroCommand holds other commands.',
      add: ['setPrice', 'macro', 'board', 'r-set', 'r-macro', 'r-steps', 'r-board'],
      focus: ['setPrice', 'macro'],
    },
    { caption: 'BoardEditor, the invoker, keeps commands on stacks and never knows what any of them does.', add: ['editor', 'r-holds'], focus: ['r-holds'] },
  ],
};

/** Step 4: commands wait in a queue, run, land on the undo stack, and come back off it. */
export const commandScene: PatternScenePreset = {
  title: 'Price changes through a queue and two stacks',
  nodes: [
    { id: 'queue', kind: 'frame', label: 'queue (not run yet)', x: 2, y: 2, w: 20, h: 18 },
    { id: 'cmd1', kind: 'item', label: 'set Latte 500', x: 4, y: 6 },
    { id: 'cmd2', kind: 'item', label: 'set Chai 400', x: 4, y: 11 },
    { id: 'editor', label: 'editor : BoardEditor', x: 2, y: 44 },
    { id: 'undo', kind: 'frame', label: 'undo stack', x: 28, y: 2, w: 20, h: 40 },
    { id: 'redo', kind: 'frame', label: 'redo stack', x: 54, y: 2, w: 20, h: 40 },
    { id: 'board', label: 'board : PriceBoard', lines: ['Latte: 450', 'Mocha: 475'], x: 80, y: 14 },
    { id: 'happy', kind: 'item', label: 'happy hour', lines: ['set Latte 350', 'set Mocha 375'], x: 30, y: 27 },
  ],
  steps: [
    {
      caption: 'The manager writes tonight’s price changes as command objects. Nothing runs yet; the commands wait in the queue.',
      code: 'editor.queue(new SetPrice(board, "Latte", 500));',
      focus: ['cmd1', 'cmd2'],
    },
    {
      caption: 'At opening, the editor takes the first command and calls execute(). The command saves the old price, updates the board, and lands on the undo stack.',
      code: 'run(queue.removeFirst());  // inside runQueued()',
      update: { cmd1: { x: 30, y: 36 }, board: { lines: ['Latte: 500', 'Mocha: 475'] } },
      signals: [
        { path: ['editor', 'cmd1'], label: 'execute()' },
        { path: ['cmd1', 'board'], label: 'set("Latte", 500)', wave: 1 },
      ],
      badges: { cmd1: 'remembers 450' },
    },
    {
      caption: 'The second command runs the same way. Chai is new, so it remembers that there was no price at all.',
      code: 'run(queue.removeFirst());  // the next one',
      update: { cmd2: { x: 30, y: 31 }, board: { lines: ['Chai: 400', 'Latte: 500', 'Mocha: 475'] } },
      signals: [
        { path: ['editor', 'cmd2'], label: 'execute()' },
        { path: ['cmd2', 'board'], label: 'set("Chai", 400)', wave: 1 },
      ],
      badges: { cmd2: 'remembers: no price' },
    },
    {
      caption: 'Undo pops the newest command and calls its undo(). Chai had no price before, so it comes off the board, and the command moves to the redo stack.',
      code: 'editor.undo();',
      update: { cmd2: { x: 56, y: 36 }, board: { lines: ['Latte: 500', 'Mocha: 475'] } },
      signals: [
        { path: ['editor', 'cmd2'], label: 'undo()' },
        { path: ['cmd2', 'board'], label: 'remove("Chai")', wave: 1 },
      ],
    },
    {
      caption: 'Happy hour is a macro command: two price changes inside one object, so it takes one slot on the undo stack. Running a new command also empties the redo stack.',
      code: 'editor.run(new MacroCommand("happy hour", steps));',
      add: ['happy'],
      remove: ['cmd2'],
      update: { board: { lines: ['Latte: 350', 'Mocha: 375'] } },
      signals: [
        { path: ['editor', 'happy'], label: 'execute()' },
        { path: ['happy', 'board'], label: 'Latte 350, Mocha 375', wave: 1 },
      ],
    },
    {
      caption: 'One undo reverses the whole macro, last step first, so both prices go back together.',
      code: 'editor.undo();  // the macro undoes its steps in reverse',
      update: { happy: { x: 56, y: 32 }, board: { lines: ['Latte: 500', 'Mocha: 475'] } },
      signals: [
        { path: ['editor', 'happy'], label: 'undo()' },
        { path: ['happy', 'board'], label: 'Mocha 475, then Latte 500', wave: 1 },
      ],
    },
    {
      caption: 'Redo runs it again and puts it back on the undo stack. Because every request is an object, the editor can also log each one it ran.',
      code: 'editor.redo();',
      update: { happy: { x: 30, y: 27 }, board: { lines: ['Latte: 350', 'Mocha: 375'] } },
      signals: [
        { path: ['editor', 'happy'], label: 'execute()' },
        { path: ['happy', 'board'], label: 'Latte 350, Mocha 375', wave: 1 },
      ],
      badges: { editor: 'log: 6 entries' },
    },
  ],
};

const PAIN_ORDER = ['BoardEditor.java', 'PriceBoard.java', 'Main.java'];
const EXAMPLE_ORDER = ['PriceBoard.java', 'Command.java', 'SetPrice.java', 'MacroCommand.java', 'BoardEditor.java', 'Main.java'];
const BEFORE_ORDER = ['BoardEditor.java', 'PriceBoard.java', 'BoardEditorTest.java'];
const AFTER_ORDER = ['Command.java', 'SetPrice.java', 'MacroCommand.java', 'RenameDrink.java', 'BoardEditor.java', 'PriceBoard.java', 'BoardEditorTest.java', 'RenameDrinkTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const commandLesson: StandardLesson = {
  id: 'command',
  module: 'm7',
  order: 3,
  number: '7.3',
  title: 'Command, or turning requests into objects you can queue and undo',
  idea: 'Command wraps each request in an object with execute and undo, so code can queue it, log it, group it with others and reverse it without knowing what it does.',
  minutes: 13,
  prerequisites: ['abstract-vs-interface', 'collections', 'lambdas-streams'],
  outcomes: [
    'Wrap requests in command objects that can execute and undo themselves.',
    'Build an invoker with a queue, undo and redo stacks, and macro commands.',
    'Name the Command roles in an interview, and compare Command with Memento for undo.',
  ],
  analogy: {
    title: 'The order ticket',
    body: 'In a restaurant, the waiter does not cook. They write your order on a ticket and pin it to the rail, where it waits its turn until a cook picks it up.\n\nBecause the order is a piece of paper, it can wait in line, be read back, be voided, or be cooked again if a plate is dropped. The waiter never needs to know how to make the dish.',
  },
  pain: {
    story:
      'Daily Grind’s manager edits the menu board through `BoardEditor`. Each edit is a method, `setPrice` or `removeDrink`, and `undo` reverses the newest entry in a history of string codes. Happy hour calls `setPrice` twice, and so far nobody has needed to undo it.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"Let me queue tomorrow’s price changes tonight and run them at opening, and let me undo happy hour in one step."',
    hurts: [
      'Run the code: one undo after happy hour puts Mocha back but leaves Latte at 350, because happy hour went into the history as two separate edits.',
      'An edit happens the moment its method is called. There is nothing to put in a queue, because a method call is not an object you can keep.',
      'Undo is a switch on a string code, with 0 standing for "no price", a [[sentinel value]]. Every new kind of edit adds a case, and redo would need a second switch with the same cases.',
    ],
  },
  steps: [
    {
      title: 'See how undo works today',
      md: '`BoardEditor` does every edit itself and records a string code for each one in a history. `undo` reads the code and switches on it to decide how to reverse the edit, a [[switch-on-type smell|switch on a type code]]. The requests themselves leave no trace that you could queue, group or replay.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'Each edit is a method; the history is a stack of string-coded records.', title: 'BoardEditor before commands' },
    },
    {
      title: 'Turn each request into an object',
      md: 'The [[Command pattern]], one of the classic [[behavioral pattern|behavioral patterns]], gives every request its own class behind one interface: `Command`, with `execute`, `undo` and `description`. `SetPrice` remembers the old price when it runs, so it can put it back, and `MacroCommand` holds other commands and runs them as one. Each command holds its [[receiver]], the `PriceBoard` that does the real work.',
      diagram: { kind: 'uml', diagram: commandDiagram, stage: 1, caption: 'One interface, one class per kind of request, and the receiver they act on.', title: 'The Command interface and two commands' },
    },
    {
      title: 'Give the invoker its stacks',
      md: '`BoardEditor` becomes the [[invoker]]. It keeps a queue of commands waiting to run, an [[undo stack]] of commands that ran and a redo stack of commands that were undone, all three in a [[deque|Deque]], and it never knows what any command does. `Main` plays the client: it creates the commands and hands them over.',
      diagram: {
        kind: 'umlCode',
        diagram: commandDiagram,
        files: unitFiles(`${U}/example`, { only: ['BoardEditor.java', 'Command.java', 'SetPrice.java', 'MacroCommand.java'] }),
        caption: 'Click a class to open its code; point at an arrow to find the field behind it.',
        title: 'The invoker, the commands and the receiver',
      },
    },
    {
      title: 'Watch the queue and the stacks',
      md: 'Step through an evening and a morning at the café. Commands wait in the queue, run at opening and land on the undo stack; undo moves the newest one to the redo stack, and happy hour, a [[macro command]], comes off in one step.',
      diagram: { kind: 'visualizer', id: 'command-undo', preset: commandScene, caption: 'Requests as objects: queued, run, stacked, undone and redone.' },
    },
    {
      title: 'What an object request buys you',
      md: 'Once a request is an object, you can keep it, pass it around and act on it later. Each row below is a reason to reach for Command. If you need none of them, a plain method call is simpler.',
      diagram: {
        kind: 'table',
        columns: ['Because a request is an object, you can', 'In this lesson', 'Where else you see it'],
        rows: [
          ['Queue it and run it later', 'editor.queue(...), then runQueued()', 'An ExecutorService queues Runnable tasks for its worker threads'],
          ['Undo and redo it', 'SetPrice saves the old price; the editor keeps two stacks', 'Swing’s UndoManager keeps UndoableEdit objects'],
          ['Group several into one', 'MacroCommand for happy hour', 'Swing’s CompoundEdit groups edits into one undoable step'],
          ['Log it', 'editor.log() lists every command that ran', 'Databases log each change so it can be replayed after a crash'],
        ],
        caption: 'The four things a command object gives you that a method call cannot.',
      },
    },
  ],
  example: {
    intro: 'The receiver, the command interface, two commands, the invoker and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.prices.Main',
    lineNotes: {
      'dailygrind/prices/Command.java:8': 'Undo is part of the contract. Every command must know how to reverse itself.',
      'dailygrind/prices/SetPrice.java:8': 'The receiver. A command knows which object does the real work; the invoker never does.',
      'dailygrind/prices/SetPrice.java:11': 'State saved at run time, not at construction. Between queueing and running, the price may change.',
      'dailygrind/prices/SetPrice.java:22': 'Read the old price first, then change it. Undo needs exactly this value.',
      'dailygrind/prices/SetPrice.java:33': 'Chai had no price before, so undo removes it instead of inventing one.',
      'dailygrind/prices/MacroCommand.java:9': 'A macro is a command made of commands, so it fits anywhere a single command does.',
      'dailygrind/prices/MacroCommand.java:25': 'Undo runs backward, last step first, like taking off layers in reverse.',
      'dailygrind/prices/BoardEditor.java:11': 'Commands waiting to run. This queue is possible only because each request is an object.',
      'dailygrind/prices/BoardEditor.java:12': 'A Deque used as a stack: push and pop both work on the newest end.',
      'dailygrind/prices/BoardEditor.java:31': 'Pushed only after execute returns, so a command that throws never lands in the history.',
      'dailygrind/prices/BoardEditor.java:32': 'A new command makes the redo stack stale, so it is cleared.',
      'dailygrind/prices/BoardEditor.java:41': 'The invoker calls undo without knowing what the command does or which receiver it touches.',
      'dailygrind/prices/Main.java:21': 'Main is the client: it builds the commands, including the macro, and hands them to the editor.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the editor written both ways, with its tests: methods with a switch-based undo, and commands. Then the same change request lands on each.',
    changeRequest: '"Add an undoable edit that renames a drink and keeps its price."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, renaming edits `BoardEditor` twice, with a new method and a new case in the undo switch that squeezes both names into one field, and it edits the test. After, it adds `RenameDrink` and its own test, and no existing file changes: the editor undoes any command it is given.',
  },
  exerciseId: 'command-order-edits',
  visualizerIds: ['command-undo'],
  tryIt:
    'At Daily Grind’s till, customers change their minds: add a mocha, make the latte large, no, take the mocha off. `AddItem` is written for you; write `RemoveItem`, `ChangeSize` and the `EditHistory` that runs, undoes and redoes them. The animation replays the price board’s queue and stacks.',
  whenToUse: {
    useWhen: [
      'You need undo and redo, a history of actions, or replay.',
      'Requests should wait in a queue, run later, or run on another thread.',
      'Several actions must act as one, such as a batch that undoes in one step.',
    ],
    avoidWhen: [
      'A request runs once, right away, and never needs undo, queueing or logging. A method call is clearer, and a class per action is [[pattern-itis]].',
      'An action cannot be reversed exactly, such as sending an email. Undo then needs a compensating action, not a simple reverse.',
      'Commands would need deep access to many objects to reverse themselves. Saving a snapshot of the state, the [[Memento pattern]], may be simpler.',
    ],
    costs: [
      'One class per kind of request, plus an interface and an invoker.',
      'Each undoable command must save enough state to reverse itself, which adds up over a long history.',
      'Reading the code means following requests through the invoker instead of straight method calls.',
    ],
    alternatives: [
      'A plain method call, when nothing needs to be queued or undone.',
      'A `Runnable` or a lambda, when a request only needs to run and never to undo.',
      'Snapshots of the whole state, when actions are hard to reverse one by one.',
    ],
  },
  inTheJdk: [
    {
      api: '`Runnable` and `Callable`, submitted to an `ExecutorService`',
      explanation:
        'In the Java Development Kit (JDK), each task is a request turned into an object. The executor queues it and a worker thread runs it later, and the executor, playing the invoker, never knows what the task does.',
    },
    {
      api: '`javax.swing.undo.UndoManager` and `UndoableEdit`',
      explanation:
        'Swing text components report each change as an `UndoableEdit` with `undo` and `redo` methods. An `UndoManager` keeps them in order and steps backward and forward, and a `CompoundEdit` groups several edits into one, like a macro command.',
    },
    {
      api: '`javax.swing.Action`',
      explanation:
        'An `Action` packages a command with its name, icon and enabled state. The same `Action` can be attached to a menu item and a toolbar button, so both trigger one request object.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt mentions undo, redo, history, replay, a job queue or scheduled tasks: a text editor, a drawing app, undo in a task manager, chess move history, or a thread pool. Say "each action becomes a command object with execute and undo" as soon as undo shows up in the requirements.',
    sayItLikeThis: [
      'Every edit becomes a command with `execute` and `undo`, and the editor keeps two stacks. Undo pops a command, undoes it and pushes it onto the redo stack.',
      'Each command remembers what it needs to reverse itself, such as the old price, at the moment it runs.',
      'A batch like happy hour is a macro command that holds the steps, so one undo reverses all of them, in reverse order.',
    ],
    followUps: [
      {
        q: 'Why does a new command clear the redo stack?',
        a: 'Redo replays undone commands on top of the state they were undone from. Once a new command changes that state, replaying them could act on data that no longer matches, so the old branch is dropped, as text editors do.',
      },
      {
        q: 'Command or Memento for undo?',
        a: 'A command stores just enough to reverse one action, such as one old price, which is small and fast. A memento stores a snapshot of the whole state, which is simpler when actions are hard to reverse but costs memory for every step. Many editors mix the two.',
      },
      {
        q: 'How would you keep the history from using too much memory?',
        a: 'Cap the undo stack and drop the oldest command when it is full; a `Deque` makes that cheap at both ends. For long sessions, merge small commands, such as one per keystroke, into one per word.',
      },
    ],
    redFlags: [
      'Undo implemented as a switch over action-type strings.',
      'Commands that reach into the invoker or into each other instead of only into their receiver.',
      'Undo that recomputes state the command should have saved when it ran.',
    ],
  },
  mistakes: [
    'Saving the old state when the command is created instead of when it runs. By the time it runs, the state may have changed, and undo restores the wrong value.',
    'Forgetting to clear the redo stack when a new command runs, so redo replays a command onto state it was never meant for.',
    'Undoing a macro’s steps in the order they ran. Undo them in reverse, last step first.',
    'Pushing a command onto the undo stack before it runs. If `execute` throws, the history now holds an edit that never happened.',
    'Putting business logic in the invoker. The editor should only run, stack and log commands; what each one does belongs to the command and its receiver.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'cmd-q1',
      prompt: 'Three ingredients are added, two are undone, one is redone, and then syrup is added. What does the program print?',
      snippetId: 'command-redo-cleared',
      distractors: ['E\nEMF\nEMFS false', 'E\nEM\nEMS true', 'EM\nEMF\nEMFS false'],
      distractorWhy: [
        'One redo replays only the newest undone command, `M`. `F` would need a second redo.',
        'Running a new command clears the redo stack, so `F` can no longer be redone and `canRedo` is false.',
        'Each undo removes one ingredient, so two undos take `EMF` back to `E`.',
      ],
      why: 'Two undos leave `E`, and one redo brings back `M`. Adding `S` is a new command, so it clears the redo stack and the undone `F` is gone for good.',
    },
    {
      kind: 'spotLines',
      id: 'cmd-q2',
      prompt: 'In the pain version, one undo cannot reverse happy hour. Click the lines that cause it.',
      file: unitFile(`${U}/pain`, 'BoardEditor.java'),
      answerLines: [27, 28],
      why: {
        27: 'This setPrice call pushes its own history entry for Latte.',
        28: 'A second entry for the same happy hour. Undo pops one entry, so it reverses only this Mocha change and leaves Latte at the happy-hour price.',
      },
    },
    {
      kind: 'single',
      id: 'cmd-q3',
      prompt: 'In the command version, which role does `BoardEditor` play?',
      options: [
        { text: 'The invoker: it runs commands and keeps the queue and the stacks', correct: true, why: 'It decides when commands run and in what order, but never what they do.' },
        { text: 'The receiver', correct: false, why: 'The receiver does the real work. Here that is `PriceBoard`, which the commands change.' },
        { text: 'A concrete command', correct: false, why: 'Commands are the request objects, such as `SetPrice`. The editor holds them; it is not one of them.' },
        { text: 'The client', correct: false, why: 'The client creates the commands and hands them over. In the example, that is `Main`.' },
      ],
    },
    {
      kind: 'multi',
      id: 'cmd-q4',
      prompt: 'What does turning each request into an object make possible?',
      options: [
        { text: 'Queueing requests to run later', correct: true, why: 'An object can sit in a queue; a method call happens at once.' },
        { text: 'Undoing and redoing them', correct: true, why: 'Each command saves what it needs to reverse itself, and the invoker keeps stacks of them.' },
        { text: 'Grouping several requests into one undoable step', correct: true, why: 'A macro command holds other commands and runs or undoes them together.' },
        {
          text: 'Running each request faster than a direct method call',
          correct: false,
          why: 'An extra object and an extra call add a little work. The gains are flexibility and history, not speed.',
        },
      ],
    },
    {
      kind: 'order',
      id: 'cmd-q5',
      prompt: 'Put the steps of one undo in order.',
      items: [
        'Check that the undo stack is not empty',
        'Pop the newest command off the undo stack',
        'Call its undo method, which restores the state it saved when it ran',
        'Push the command onto the redo stack',
      ],
      why: 'The invoker checks first, so an empty history fails clearly. Then it pops the newest command, lets the command reverse itself, and keeps it on the redo stack so redo can run it again.',
    },
  ],
  takeaways: [
    'Command turns a request into an object with execute and undo, so it can be queued, logged, grouped and reversed.',
    'The invoker keeps the stacks and never knows what a command does; each command saves what it needs to reverse itself when it runs.',
    'A macro command groups several commands into one undoable step, undone in reverse order.',
  ],
  deeper: [
    {
      title: 'undo by snapshot instead',
      blocks: [
        {
          kind: 'prose',
          md: 'Some actions are hard to reverse, such as a filter applied to a whole photo. Then a command can save a snapshot of the receiver’s state before it runs and restore it on undo, which is the [[Memento pattern]] doing the remembering. Snapshots are simple and always correct but cost memory for every step, so editors often combine the two approaches.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The editor here keeps an unlimited history in memory and loses it when the program stops. Real editors cap their stacks, and some save commands to disk so they can be replayed after a crash.',
        },
      ],
    },
    {
      title: 'the four roles',
      blocks: [
        {
          kind: 'table',
          columns: ['Role', 'In this lesson', 'Its job'],
          rows: [
            ['Command', 'Command, SetPrice, MacroCommand', 'Packages one request and knows how to reverse it'],
            ['Receiver', 'PriceBoard', 'Does the real work the request asks for'],
            ['Invoker', 'BoardEditor', 'Queues, runs, stacks and logs commands without knowing what they do'],
            ['Client', 'Main', 'Creates commands, connects them to their receivers and hands them to the invoker'],
          ],
          caption: 'Who does what in the Command pattern.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: '`BoardEditor` is meant for one thread at a time, like a single manager’s screen. Commands that run on worker threads, such as tasks in an executor, must be safe to run there: either they touch only their own data, or the receiver guards its state with a lock. Undo across threads is rarely worth it, so keep undoable histories on one thread.',
        },
      ],
    },
    {
      title: 'commands as lambdas, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'A command with only one method is a `Runnable`, a [[functional interface]], so a [[lambda]] such as `() -> board.set("Latte", 500)` is a complete one; that is how executors receive work. Undoable commands need two methods and saved state, so they stay classes. Before Java 8, even one-method commands were anonymous classes, such as `new Runnable() { public void run() { ... } }`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Command pattern solve?', back: 'Requests that must be queued, logged, undone or grouped. Each request becomes an object with execute and undo.' },
    { front: 'Name the four roles in Command.', back: 'Command (the request object), receiver (does the work), invoker (runs and stacks commands), client (creates commands).' },
    { front: 'How do undo and redo work with two stacks?', back: 'Undo pops the undo stack, calls undo() and pushes onto redo. Redo pops redo, calls execute() and pushes back onto undo.' },
    { front: 'Why does a new command clear the redo stack?', back: 'Redo would replay undone commands onto state they no longer match.' },
    { front: 'What is a macro command?', back: 'A command that holds other commands, runs them in order and undoes them in reverse, so a batch is one undoable step.' },
    { front: 'When should a command save the state it needs for undo?', back: 'When it runs, in execute, not when it is created.' },
    { front: 'Name a Command in the JDK.', back: 'A Runnable submitted to an ExecutorService, or an UndoableEdit kept by Swing’s UndoManager.' },
  ],
  glossaryTerms: [
    'command-pattern',
    'invoker',
    'receiver',
    'undo-stack',
    'macro-command',
    'behavioral-pattern',
    'switch-on-type',
    'sentinel-value',
    'deque',
    'functional-interface',
    'lambda',
    'memento-pattern',
    'thread-safe',
    'pattern-itis',
    'open-closed-principle',
    'design-pattern',
  ],
  related: ['memento', 'strategy', 'composite', 'observer', 'threads-executors', 'state'],
};

export default commandLesson;
