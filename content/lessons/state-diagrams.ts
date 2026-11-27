import type { SequenceSpec, StandardLesson, StateSpec, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-7-state-diagrams';

/** The flag-based table from the pain: two booleans that Host sets. */
const flagsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'table',
      name: 'Table',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'occupied', type: 'boolean' },
        { visibility: '-', name: 'dirty', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'isOccupied', params: '', returns: 'boolean' },
        { visibility: '+', name: 'setOccupied', params: 'occupied: boolean', returns: 'void' },
        { visibility: '+', name: 'isDirty', params: '', returns: 'boolean' },
        { visibility: '+', name: 'setDirty', params: 'dirty: boolean', returns: 'void' },
      ],
    },
    {
      id: 'host',
      name: 'Host',
      kind: 'class',
      x: 54,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'seat', params: 'table: Table', returns: 'void' },
        { visibility: '+', name: 'clear', params: 'table: Table', returns: 'void' },
        { visibility: '+', name: 'clean', params: 'table: Table', returns: 'void' },
      ],
    },
  ],
  relations: [{ id: 'uses', from: 'host', to: 'table', kind: 'dependency', label: 'sets flags' }],
};

const TABLE_STATES: StateSpec['states'] = [
  { id: 'free', label: 'Free', x: 6, y: 6, description: 'Clean and empty: ready for a party.' },
  { id: 'occupied', label: 'Occupied', x: 50, y: 6, description: 'A party is sitting here.' },
  { id: 'needsCleaning', label: 'Needs cleaning', x: 26, y: 22, description: 'The party left; cups are still on the table.' },
];

const TABLE_REJECTIONS: Record<string, string> = {
  'free:leave': 'Nobody is sitting at a free table, so nobody can leave it.',
  'free:clean': 'A free table is already clean. Cleaning only follows a party leaving.',
  'occupied:seat': 'A party is already sitting here. Seat the new party at another table.',
  'occupied:clean': 'Guests are still at the table. It gets cleaned after they leave.',
  'needsCleaning:seat': "The last party's cups are still on the table. Clean it first.",
  'needsCleaning:leave': 'That party has already left.',
};

/** Step 2: states and events only. */
export const tableEventsMachine: StateSpec = {
  states: TABLE_STATES,
  initialAt: { x: 1.5, y: 8.5 },
  initial: 'free',
  transitions: [
    { id: 'seat', from: 'free', to: 'occupied', event: 'seat' },
    { id: 'leave', from: 'occupied', to: 'needsCleaning', event: 'leave', fromSide: 'bottom', toSide: 'right' },
    { id: 'clean', from: 'needsCleaning', to: 'free', event: 'clean', fromSide: 'left', toSide: 'bottom' },
  ],
  events: ['seat', 'leave', 'clean'],
  rejections: TABLE_REJECTIONS,
  description: 'A café table cycles from free to occupied to needs cleaning and back to free.',
};

/** Step 3: the same machine with its guard and actions. */
export const tableMachine: StateSpec = {
  ...tableEventsMachine,
  transitions: [
    { id: 'seat', from: 'free', to: 'occupied', event: 'seat', guard: 'party fits', action: 'page a server' },
    { id: 'leave', from: 'occupied', to: 'needsCleaning', event: 'leave', action: 'page a busser', fromSide: 'bottom', toSide: 'right' },
    { id: 'clean', from: 'needsCleaning', to: 'free', event: 'clean', fromSide: 'left', toSide: 'bottom' },
  ],
};

/** The exercise's diagram: a Daily Grind order from placed to collected or cancelled. */
export const orderMachine: StateSpec = {
  states: [
    { id: 'placed', label: 'Placed', x: 8, y: 5 },
    { id: 'paid', label: 'Paid', x: 8, y: 17 },
    { id: 'ready', label: 'Ready', x: 8, y: 29 },
  ],
  initialAt: { x: 15, y: 1.5 },
  initial: 'placed',
  transitions: [
    { id: 'pay', from: 'placed', to: 'paid', event: 'pay', guard: 'covers price', action: 'record payment' },
    { id: 'brew', from: 'paid', to: 'ready', event: 'brew', guard: 'has beans', action: 'use beans, call name' },
  ],
  finals: [
    { id: 'collected', from: 'ready', event: 'collect', x: 15, y: 38 },
    { id: 'cancelled', from: 'placed', event: 'cancel', x: 54, y: 7.5 },
  ],
  events: ['pay', 'brew', 'collect', 'cancel'],
  rejections: {
    'placed:brew': "Baristas don't brew unpaid orders. The order has to be paid first.",
    'placed:collect': "There's nothing to collect yet: the order hasn't been paid or brewed.",
    'paid:pay': 'This order is already paid. A second payment would charge the customer twice.',
    'paid:collect': 'The drink is still being made, so it cannot be collected yet.',
    'paid:cancel': 'A paid order needs a refund, which this diagram leaves out, so cancel is rejected.',
    'ready:pay': 'This order is already paid.',
    'ready:brew': 'This drink has already been brewed. Brewing again would waste beans.',
    'ready:cancel': 'The drink is made. Cancelling now would need a refund, which this diagram leaves out.',
  },
  description: 'A Daily Grind order: placed, paid, ready, then collected; only a placed order can be cancelled.',
};

/** The example's structure: Table holds one Status and a Pager for its actions. */
const tableCodeDiagram: UmlDiagram = {
  classes: [
    {
      id: 'table',
      name: 'Table',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'seats', type: 'int', isFinal: true },
        { visibility: '-', name: 'pager', type: 'Pager', isFinal: true },
        { visibility: '-', name: 'status', type: 'Status' },
      ],
      methods: [
        { visibility: '+', name: 'status', params: '', returns: 'Status' },
        { visibility: '+', name: 'seat', params: 'partySize: int', returns: 'void' },
        { visibility: '+', name: 'leave', params: '', returns: 'void' },
        { visibility: '+', name: 'clean', params: '', returns: 'void' },
      ],
    },
    { id: 'status', name: 'Table.Status', kind: 'enum', x: 46, y: 2, fields: [], methods: [], constants: ['FREE', 'OCCUPIED', 'NEEDS_CLEANING'] },
    {
      id: 'pager',
      name: 'Pager',
      kind: 'interface',
      x: 46,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'send', params: 'message: String', returns: 'void', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-status', from: 'table', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1', field: 'status' },
    { id: 'r-pager', from: 'table', to: 'pager', kind: 'association', navigable: true, label: 'pager', toMultiplicity: '1', field: 'pager' },
  ],
};

const seatSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'table', label: 'window: Table' },
    { id: 'pager', label: 'pager: Pager' },
  ],
  messages: [
    { from: 'main', to: 'table', label: 'seat(6)', kind: 'sync', caption: 'Main asks table 7, which is free, to seat a party of six. The state check passes.' },
    {
      from: 'table',
      to: 'main',
      label: 'IllegalArgumentException',
      kind: 'return',
      caption: 'The guard fails: the table seats four. seat throws before the action runs, so nobody is paged and the table stays FREE.',
    },
    { from: 'main', to: 'table', label: 'seat(3)', kind: 'sync', caption: 'A party of three. This time the state check and the guard both pass.' },
    { from: 'table', to: 'pager', label: 'send("Table 7: party of 3 ...")', kind: 'sync', caption: 'The action runs: the table pages a server.' },
    { from: 'pager', to: 'table', label: 'done', kind: 'return', caption: 'The page is sent.' },
    { from: 'table', to: 'main', label: 'done', kind: 'return', caption: 'Only after the action does the table move to OCCUPIED. Then seat returns.' },
  ],
};

const TABLE_ORDER = ['Table.java', 'Host.java', 'FloorScreen.java', 'TableTest.java'];

const before = unitFiles(`${U}/before`, { order: TABLE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: TABLE_ORDER });
const after = unitFiles(`${U}/after`, { order: TABLE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: TABLE_ORDER });

export const stateDiagramsLesson: StandardLesson = {
  id: 'state-diagrams',
  module: 'm2',
  order: 7,
  number: '2.7',
  title: 'State diagrams, from picture to code',
  idea: 'A state diagram lists the states an object can be in and the events that move it between them, so the rules are clear before you write the code that enforces them.',
  minutes: 13,
  prerequisites: ['sequence-diagrams', 'enums-with-behavior', 'exceptions'],
  outcomes: [
    'Read and draw a state diagram: states, events, transitions, guards and actions.',
    'Turn a state diagram into a Java class whose event methods enforce it and reject invalid events loudly.',
    'Use a state diagram in an interview to agree on an object’s life cycle before you code it.',
  ],
  analogy: {
    title: 'The rules for moving between squares',
    body: 'In a board game, your token stands on exactly one square. A roll moves it, but only along the paths the rules allow, and some moves need a condition, such as rolling a six. Landing on certain squares makes you do something, like draw a card.\n\nA state diagram is that rule sheet for one object. Its squares are states, the rolls are events, the conditions are guards, and the instructions are actions.',
  },
  pain: {
    story:
      "Daily Grind's floor plan tracks each table with two flags, `occupied` and `dirty`. The `Host` class sets them as parties come and go, and the usual flow works: seat, clear, clean. But no single place says which combinations make sense, so each class checks whichever flags it remembers.",
    code: unitFiles(`${U}/pain`, { order: ['Table.java', 'Host.java', 'Main.java'] }),
    changeRequest: '"Add reservations: a table can be held for a booking."',
    hurts: [
      'A third flag, `reserved`, makes eight combinations of three booleans, and only four of them are real.',
      'Every class that asks "is this table free?" has to learn the new flag: `Host` today, and the floor screen too.',
      'Nothing stops impossible mixes even now. Run the code: the second line prints `occupied=true, dirty=true`, a party seated at a dirty table.',
    ],
  },
  steps: [
    {
      title: 'Spot the states hiding in the flags',
      md: 'Two booleans can be set four ways, but a table has only three real conditions: free, occupied, or waiting to be cleaned. The fourth combination, occupied and dirty, is a bug that the code allows. Each real condition is a [[state]]: a situation the object waits in, which decides how it reacts to what happens next.',
      diagram: { kind: 'uml', diagram: flagsDiagram, caption: 'Two flags give four combinations, but a table has only three real conditions.', title: 'The flag-based Table and its Host' },
    },
    {
      title: 'Draw the states and the events',
      md: 'A [[state diagram]] in the Unified Modeling Language (UML) draws each state as a rounded box. An [[event]], such as `seat`, is something that happens to the object, and a [[transition]] is the arrow it moves along. The filled dot is the [[initial state]]: every new table starts free. Fire events below and watch which ones the table refuses.',
      diagram: { kind: 'state', spec: tableEventsMachine, caption: 'A café table, with only the moves the rules allow. Try seat twice in a row.', title: 'Table states and events' },
      callout: {
        tone: 'intuition',
        md: "A table never ends: it cycles forever, so its diagram has no [[final state]]. An order does end, once it's collected or cancelled, and you'll draw that bullseye in the exercise.",
      },
    },
    {
      title: 'Add guards and actions',
      md: 'A full transition label reads `event [guard] / action`. The [[guard]] in square brackets must be true for the move to happen: a party of six cannot sit at a table for four. The [[action]] after the slash is work done during the move, such as paging a server when a party sits down. The diagram now holds every rule the code must enforce.',
      diagram: { kind: 'state', spec: tableMachine, caption: 'The same table, with the guard on seat and an action on two of the moves.', title: 'Table states with guards and actions' },
    },
    {
      title: 'Turn the diagram into code',
      md: 'Keep the state in one field, typed by an [[enum]] that lists exactly the diagram’s states. Give each event its own method. That method checks the current state, checks the guard, runs the action, and only then moves to the next state. There is no setter for the status, so no caller can skip a rule.',
      diagram: { kind: 'umlCode', diagram: tableCodeDiagram, files: unitFiles(`${U}/example`, { only: ['Table.java', 'Pager.java'] }), caption: 'Table holds one Status and a Pager for its actions. Hover a class to find its code.', title: 'Table and its states, beside the code' },
    },
    {
      title: 'Watch an event run, or bounce',
      md: 'When `seat(6)` arrives, the state check passes but the guard fails, so the method throws before the action runs. Nothing changed, so the table is still valid. A rejected event must leave the object exactly as it was, and [[fail fast|fail loudly]] so the caller learns at once.',
      diagram: { kind: 'sequence', spec: seatSequence, caption: 'One seat event that bounces off the guard, then one that runs its action and moves.', title: 'Sequence of a rejected and an accepted seat event' },
      callout: {
        tone: 'simplification',
        md: 'In UML itself, an event that matches no transition is quietly discarded. Business code usually throws instead, so a bug such as brewing an unpaid order shows up at once rather than vanishing.',
      },
    },
  ],
  example: {
    intro: 'Three files: the `Pager` the actions use, the `Table` that follows the diagram, and a driver that walks table 7 around it, including two events that get rejected. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['Table.java', 'Pager.java', 'Main.java'] }),
    mainClass: 'dailygrind.floor.Main',
    lineNotes: {
      'dailygrind/floor/Table.java:8': 'The states from the diagram, and nothing else. The impossible "occupied and dirty" mix has no constant, so it cannot exist.',
      'dailygrind/floor/Table.java:17': 'One field holds the state, starting where the filled dot points. It is not final, because events change it, but only through the methods below.',
      'dailygrind/floor/Table.java:25': 'The pager is how actions reach the outside world. Injecting it keeps Table easy to test with a fake.',
      'dailygrind/floor/Table.java:28': 'Callers may read the state, but there is no setter. The only way to change it is to fire an event.',
      'dailygrind/floor/Table.java:34': 'First, the state check: seat is only allowed from FREE.',
      'dailygrind/floor/Table.java:35': 'Second, the guard [party fits]. It depends on the argument, so a failure is an IllegalArgumentException.',
      'dailygrind/floor/Table.java:39': 'Third, the action. It runs only after both checks pass, so a rejected event never pages anyone.',
      'dailygrind/floor/Table.java:40': 'Last, the move to the target state.',
      'dailygrind/floor/Table.java:57': 'One helper for every event. A wrong-state call is an IllegalStateException that names the event and the current state.',
      'dailygrind/floor/Main.java:6': 'Pager has one method, so a lambda can stand in for the real pagers.',
      'dailygrind/floor/Main.java:14': 'The table still needs cleaning, so this event is rejected and the status does not change.',
      'dailygrind/floor/Main.java:21': 'The table is free again, but six people do not fit at a table for four: the guard rejects it.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`Table.Status` is a nested enum: it lives inside `Table` because it only means something there. `Thread.State` in the JDK is built the same way.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Strip the table down to its three states, and add the floor screen that lists free tables. Here it is both ways: flags that `Host` checks, and the state machine inside `Table`. Then apply the same change request to each.',
    changeRequest: '"Add reservations: a table can be held for a booking, and the booked party can sit there."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      "Before, reservations edit `Table`, `Host` and `FloorScreen`, because each one rebuilds 'free' from the flags, plus the test. After, they edit `Table` and its test: `FloorScreen` asks for status `FREE`, and a reserved table simply isn't free.",
  },
  exerciseId: 'state-diagrams-order-transitions',
  visualizerIds: [],
  tryIt:
    "Now the order's life cycle. Fire events at the diagram below until you can predict every answer, then implement it: `pay`, `brew`, `collect` and `cancel` must follow the arrows, run the guards and actions, and reject everything else with a clear exception.",
  tryItBlocks: [
    { kind: 'state', spec: orderMachine, caption: 'The diagram your Order must follow. The two bullseyes are its end states: collected and cancelled.', title: 'Order state machine for the exercise' },
  ],
  whenToUse: {
    useWhen: [
      'An object has a [[life cycle]] with rules about the order of events: orders, bookings, parking tickets, deliveries.',
      'The same call means different things, or is not allowed at all, depending on where the object is.',
      'You need to agree on the rules with an interviewer or a product owner before writing code.',
    ],
    avoidWhen: [
      'The object has no real states, like a [[value object]] such as `Money`.',
      'There are two states and no rules between them. A single boolean, such as `isOpen`, says it all.',
      'Every state allows every event. Then there are no rules to draw.',
    ],
    costs: [
      'The diagram and the code must change together, or the diagram starts lying.',
      'Every event method needs a state check, and a new state means reviewing every event.',
      'Checks on the status in many methods grow long as states pile up.',
    ],
    alternatives: [
      'A boolean, for two states with no rules between them.',
      'An enum that knows its allowed next states, as in [Enums with behavior](/learn/m1/enums-with-behavior), when only the moves matter.',
      'The [[State pattern]], when each state carries a lot of behavior of its own.',
    ],
    comparison: {
      caption: 'Four ways to hold an object’s state, compared.',
      columns: ['Approach', 'Impossible states', 'Adding a state', 'Best for'],
      rows: [
        ['Boolean flags', 'Allowed: n flags give 2^n combinations', 'Edit every class that reads the flags', 'Two states, no rules'],
        ['One enum field, checked in each event method', 'Cannot be represented', 'Add a constant, then review each event method', 'Most interview designs'],
        ['A transition table, such as an EnumMap', 'Cannot be represented', 'Add a row of allowed moves', 'Many states with simple moves'],
        ['State pattern', 'Cannot be represented', 'Add one class per state', 'States with a lot of their own behavior'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Thread.State` and `Thread.start`',
      explanation:
        'In the Java Development Kit (JDK), a thread moves through `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING` and `TERMINATED`, and `getState()` reports which one. Calling `start()` on a thread that already started is a rejected event: it throws `IllegalThreadStateException`.',
    },
    {
      api: "An `ArrayList` iterator's `remove`",
      explanation: '`remove()` is only allowed right after `next()`. Call it twice in a row, or before `next()`, and it throws `IllegalStateException`: a tiny state machine inside the iterator.',
    },
    {
      api: '`ExecutorService.shutdown`',
      explanation: 'An executor goes from running to shut down to terminated. After `shutdown()`, new tasks are rejected; a `ThreadPoolExecutor` with its default policy throws `RejectedExecutionException`.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever an object in the prompt has a life cycle: an order, a parking ticket, an elevator, a vending machine, a booking. Sketch the states and events right after the class diagram, and walk the interviewer through one invalid event. It turns vague rules into something you can both point at.',
    sayItLikeThis: [
      "An order moves through placed, paid, ready and collected, so let me sketch its state diagram first and agree on which events are legal in each state.",
      "I'll keep the status in one enum field and give each event its own method that checks the state, then the guard, so an invalid event throws instead of corrupting the order.",
      'If the states start carrying a lot of behavior of their own, I can move to the State pattern without changing the public methods.',
    ],
    followUps: [
      {
        q: 'What happens when an event arrives in a state that does not allow it?',
        a: 'The method throws an `IllegalStateException` that names the event and the current state, and the state stays exactly as it was. Silently ignoring it would hide the bug; throwing tells the caller at once.',
      },
      {
        q: 'Why not track the state with boolean flags?',
        a: 'n flags allow 2 to the power n combinations, most of them impossible, and every caller has to rebuild the state from them. One enum field makes the impossible combinations impossible to write down.',
      },
      {
        q: 'When would you move from an enum and checks to the State pattern?',
        a: 'When each state has a lot of its own behavior, or the checks in every method get long. The State pattern gives every state a class, and the object delegates each event to its current state object.',
      },
    ],
    redFlags: [
      'Tracking one life cycle with several boolean flags.',
      'Event methods that change the state without checking the current one.',
      'Silently ignoring invalid events, or giving the status a public setter.',
      'Drawing a state diagram for an object that has no real life cycle.',
    ],
  },
  mistakes: [
    'Moving to the new state before checking the guard, so a rejected event leaves the object half-moved.',
    'Running the action before the checks. A rejected `seat` should never page a server.',
    'Giving the status a public setter, which lets any caller jump past every guard.',
    'Ignoring an invalid event silently. The bug stays hidden until a customer walks off with a free drink; throw an [[IllegalStateException]] instead.',
    'Naming states after events, such as a state called "Pay". States are situations, like Paid; events are the verbs that move between them.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'sd-q1',
      prompt: 'This table seats four. What does the program print?',
      snippetId: 'state-diagrams-guard-order',
      distractors: ['seated 6\nseated 2\ntable is OCCUPIED\nOCCUPIED', 'party of 6 is too big\nseated 2\nseated 3\nOCCUPIED', 'party of 6 is too big\nseated 2\ntable is OCCUPIED\nFREE'],
      distractorWhy: [
        'The guard throws before the println, so a party of six is never seated.',
        'After the party of two sits down, the table is OCCUPIED, so the state check rejects the party of three.',
        'A rejected event changes nothing. The table stays OCCUPIED, as the party of two left it.',
      ],
      why: 'The guard rejects six before the action runs; two is seated; three bounces off the state check; and the rejected event leaves the table OCCUPIED.',
    },
    {
      kind: 'single',
      id: 'sd-q2',
      prompt: 'Which transition label is written in correct UML order?',
      options: [
        { text: '`pay [covers price] / record payment`', correct: true, why: 'Event first, then the guard in square brackets, then the action after a slash.' },
        { text: '`[covers price] pay / record payment`', correct: false, why: 'The guard belongs after the event it protects, not before it.' },
        { text: '`pay / record payment [covers price]`', correct: false, why: 'The guard comes before the slash. Anything after the slash is the action.' },
        { text: '`record payment / pay [covers price]`', correct: false, why: 'This swaps the event and the action: the event is what triggers the move, so it comes first.' },
      ],
    },
    {
      kind: 'order',
      id: 'sd-q3',
      prompt: 'Put the steps of an event method, such as `seat`, in order.',
      items: ['Check that the current state allows the event', 'Check the guard', 'Run the action', 'Move to the target state'],
      why: 'Both checks come first, so a rejected event changes nothing. The action runs during the move, and the state changes last, as in the diagram.',
    },
    {
      kind: 'spotLines',
      id: 'sd-q4',
      prompt: 'This `seat` method compiles but breaks the table diagram. Click the three lines that are wrong.',
      file: unitFile(`${U}/quiz-spot`, 'Table.java'),
      answerLines: [25, 28, 29],
      why: {
        25: 'It only rejects OCCUPIED, so a table that still needs cleaning can be seated. The check should be status != Status.FREE.',
        28: 'The action runs before the guard. A party that is too big still gets a server paged.',
        29: 'The state changes before the guard. When the guard then throws, the table is left OCCUPIED with nobody seated.',
      },
    },
    {
      kind: 'single',
      id: 'sd-q5',
      prompt: 'Why replace the `occupied` and `dirty` flags with one `Status` field?',
      options: [
        { text: 'One enum field can only hold real states, so an impossible mix such as occupied and dirty cannot be represented.', correct: true, why: 'The type itself rules out the bug that two flags allowed.' },
        { text: 'An enum uses less memory than two booleans.', correct: false, why: 'Memory is not the point, and an enum reference is not smaller than two booleans anyway.' },
        { text: 'Boolean fields cannot be private.', correct: false, why: 'They can. The problem is that two independent flags allow combinations the domain does not have.' },
        { text: 'Java does not allow switching on booleans.', correct: false, why: 'True, but you can test booleans with if. The design problem is the impossible combinations, not the syntax.' },
      ],
    },
  ],
  takeaways: [
    'A state diagram shows the states an object can be in, the events that move it, and the guard and action on each move.',
    'Keep the state in one enum field, and give each event a method that checks the state, then the guard, then runs the action and moves.',
    'An event the diagram does not allow must fail loudly and leave the object exactly as it was.',
  ],
  deeper: [
    {
      title: 'entry actions, self-transitions and nested states',
      blocks: [
        {
          kind: 'prose',
          md: 'Full UML state diagrams have more notation than this lesson needs. A state can list an `entry /` action that runs every time the object arrives and an `exit /` action that runs every time it leaves, so you write it once instead of on every arrow. A [[self-transition]] leaves a state and comes straight back, such as a loyalty card’s `stamp / add a stamp`.',
        },
        {
          kind: 'prose',
          md: 'States can also nest: Occupied could contain Ordering and Eating, with one `leave` arrow drawn from the outer box. Interviews rarely need nesting. If your diagram wants it, the object may be doing two jobs.',
        },
      ],
    },
    {
      title: 'the modern-Java form: exhaustive switch expressions',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[switch expression]] (Java 14 and later) can compute the next state. It must be [[exhaustiveness|exhaustive]], so if you list every constant without a `default`, a new state such as `RESERVED` stops the build until every event decides what to do with it. The example’s `requireStatus` check is the classic form, and it works on any Java version.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-switch`, { order: ['Table.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.floor.Main',
          output: unitOutput(`${U}/deeper-switch`),
          caption: 'Each event as a switch expression over the current state.',
        },
      ],
    },
    {
      title: 'when the diagram grows: transition tables and the State pattern',
      blocks: [
        {
          kind: 'prose',
          md: 'With many states and simple moves, store the arrows as data: an `EnumMap<Status, Set<Status>>` of allowed next states, as [Enums with behavior](/learn/m1/enums-with-behavior) builds. When each state has a lot of its own behavior, give every state its own class: the [[State pattern]], in [lesson 7.4](/learn/m7/state). Start with the enum and the checks, and move up only when they get long.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Two baristas firing events at the same object at once can both pass the state check before either one changes the state. That is a check-then-act race. Make each event method `synchronized`, or keep each object on one thread; Module 9 covers both.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a state diagram show?', back: 'The states an object can be in, the events that move it between them, and the guard and action on each transition.' },
    { front: 'How do you read `seat [party fits] / page a server`?', back: 'Event seat; the move happens only if the guard "party fits" is true; paging a server is the action done during the move.' },
    { front: 'What should code do with an event the current state does not allow?', back: 'Throw an IllegalStateException that names the event and the state, and leave the state unchanged.' },
    { front: 'Why is one status field better than several boolean flags?', back: 'n flags allow 2^n combinations, most of them impossible. An enum holds only the real states.' },
    { front: 'In what order does an event method work?', back: 'Check the state, check the guard, run the action, then move to the target state.' },
    { front: 'What do the filled dot and the bullseye mean?', back: 'The filled dot points at the initial state. The bullseye is a final state: the life cycle is over and no event moves it again.' },
    { front: 'Name a JDK class with a state machine inside.', back: 'Thread: getState() returns a Thread.State, and calling start() twice throws IllegalThreadStateException.' },
  ],
  glossaryTerms: [
    'state-diagram',
    'state',
    'event',
    'transition',
    'guard',
    'action',
    'initial-state',
    'final-state',
    'self-transition',
    'state-machine',
    'life-cycle',
    'enum',
    'illegal-state-exception',
    'fail-fast',
    'uml',
    'switch-expression',
    'exhaustiveness',
    'state-pattern',
  ],
  related: ['enums-with-behavior', 'state', 'sequence-diagrams', 'design-by-contract', 'tell-dont-ask'],
};

export default stateDiagramsLesson;
