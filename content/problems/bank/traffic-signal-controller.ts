import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/traffic-signal-controller';

/** The controller's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'center',
      name: 'ControlCenter',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'corridor', type: 'List<TrafficSignal>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'tick', params: '', returns: 'void' },
        { visibility: '+', name: 'emergencyApproaching', params: 'position', returns: 'void' },
        { visibility: '+', name: 'emergencyPassed', params: 'position', returns: 'void' },
      ],
    },
    {
      id: 'signal',
      name: 'TrafficSignal',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'timings', type: 'Timings', isFinal: true },
        { visibility: '-', name: 'state', type: 'SignalState' },
        { visibility: '-', name: 'secondsLeft', type: 'int' },
        { visibility: '-', name: 'crossingRequested', type: 'boolean', since: 1 },
        { visibility: '-', name: 'preemptedFor', type: 'Road', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'tick', params: '', returns: 'void' },
        { visibility: '+', name: 'phase', params: '', returns: 'Phase' },
        { visibility: '+', name: 'lightFor', params: 'road: Road', returns: 'Light' },
        { visibility: '+', name: 'secondsLeft', params: '', returns: 'int' },
        { visibility: '+', name: 'requestCrossing', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'pedestrianLight', params: '', returns: 'PedestrianLight', since: 1 },
        { visibility: '+', name: 'preempt', params: 'road: Road', returns: 'void', since: 2 },
        { visibility: '+', name: 'release', params: '', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'timings',
      name: 'Timings',
      kind: 'record',
      x: 2,
      y: 80,
      fields: [
        { visibility: '-', name: 'greenSeconds', type: 'int', isFinal: true },
        { visibility: '-', name: 'yellowSeconds', type: 'int', isFinal: true },
        { visibility: '-', name: 'walkSeconds', type: 'int', isFinal: true },
        { visibility: '-', name: 'minGreenSeconds', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'state',
      name: 'SignalState',
      kind: 'interface',
      x: 70,
      y: 26,
      fields: [],
      methods: [
        { visibility: '+', name: 'phase', params: '', returns: 'Phase', isAbstract: true },
        { visibility: '+', name: 'lightFor', params: 'road', returns: 'Light', isAbstract: true },
        { visibility: '+', name: 'duration', params: 'timings', returns: 'int', isAbstract: true },
        { visibility: '+', name: 'next', params: 'signal', returns: 'SignalState', isAbstract: true },
        { visibility: '+', name: 'onCrossingRequest', params: 'signal', returns: 'void', since: 1 },
        { visibility: '+', name: 'onPreempt', params: 'signal, road', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'green',
      name: 'GreenState',
      kind: 'class',
      x: 50,
      y: 62,
      fields: [{ visibility: '-', name: 'road', type: 'Road', isFinal: true }],
      methods: [
        { visibility: '+', name: 'next', params: 'signal', returns: 'SignalState' },
        { visibility: '+', name: 'onCrossingRequest', params: 'signal', returns: 'void', since: 1 },
        { visibility: '+', name: 'onPreempt', params: 'signal, road', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'yellow',
      name: 'YellowState',
      kind: 'class',
      x: 102,
      y: 62,
      fields: [{ visibility: '-', name: 'road', type: 'Road', isFinal: true }],
      methods: [{ visibility: '+', name: 'next', params: 'signal', returns: 'SignalState' }],
    },
    {
      id: 'walk',
      name: 'WalkState',
      kind: 'class',
      x: 146,
      y: 62,
      fields: [{ visibility: '-', name: 'nextGreen', type: 'Road', isFinal: true }],
      methods: [
        { visibility: '+', name: 'next', params: 'signal', returns: 'SignalState' },
        { visibility: '+', name: 'pedestrianLight', params: '', returns: 'PedestrianLight' },
      ],
    },
  ],
  relations: [
    { id: 'r-state', from: 'signal', to: 'state', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-timings', from: 'signal', to: 'timings', kind: 'association', navigable: true, label: 'timings', toMultiplicity: '1', field: 'timings' },
    { id: 'r-green', from: 'green', to: 'state', kind: 'realization' },
    { id: 'r-yellow', from: 'yellow', to: 'state', kind: 'realization' },
    { id: 'r-walk', from: 'walk', to: 'state', kind: 'realization' },
    { id: 'r-corridor', from: 'center', to: 'signal', kind: 'association', navigable: true, label: 'corridor', toMultiplicity: '1..*', field: 'corridor' },
  ],
  stages: [
    {
      caption: 'Part 1: TrafficSignal delegates to its current SignalState. GreenState and YellowState each know their lights, their length and the phase that follows.',
      add: ['signal', 'state', 'green', 'yellow', 'timings', 'r-state', 'r-timings', 'r-green', 'r-yellow'],
      focus: ['state'],
    },
    {
      caption: 'Part 2: a WalkState joins the cycle, and each state decides what a press of the crossing button means.',
      add: ['walk', 'r-walk'],
      focus: ['walk'],
    },
    {
      caption: 'Part 3: ControlCenter coordinates a corridor of signals. Each signal can be held green for an emergency, and no signal knows another.',
      add: ['center', 'r-corridor'],
      focus: ['center'],
    },
  ],
};

/** An ambulance travelling a corridor of three signals, as the final solution runs it. */
const emergencySequence: SequenceSpec = {
  participants: [
    { id: 'sensor', label: 'road sensor', kind: 'actor' },
    { id: 'center', label: 'center: ControlCenter' },
    { id: 'elm', label: 'elm: TrafficSignal' },
    { id: 'oak', label: 'oak: TrafficSignal' },
    { id: 'pine', label: 'pine: TrafficSignal' },
  ],
  messages: [
    { from: 'sensor', to: 'center', label: 'emergencyApproaching(0)', kind: 'sync', caption: 'A sensor reports an ambulance heading north toward Elm. It talks only to the control center.' },
    {
      from: 'center',
      to: 'elm',
      label: 'preempt(NORTH_SOUTH)',
      kind: 'sync',
      caption: "The center holds the corridor rule. Elm's east-west green ends at once and its yellow begins; then north-south turns green and holds.",
    },
    { from: 'center', to: 'oak', label: 'preempt(NORTH_SOUTH)', kind: 'sync', caption: 'The next signal gets the same call, so the ambulance never meets a red. Elm and Oak know nothing about each other.' },
    { from: 'sensor', to: 'center', label: 'emergencyPassed(0)', kind: 'sync', caption: 'The ambulance has crossed Elm.' },
    { from: 'center', to: 'elm', label: 'release()', kind: 'sync', caption: 'Elm returns to its cycle, starting with a full north-south green, or just the minimum if someone is waiting to cross.' },
    { from: 'sensor', to: 'center', label: 'emergencyApproaching(1)', kind: 'sync', caption: 'Now it nears Oak.' },
    { from: 'center', to: 'oak', label: 'preempt(NORTH_SOUTH)', kind: 'sync', caption: 'Oak is already held green, so this call changes nothing.' },
    { from: 'center', to: 'pine', label: 'preempt(NORTH_SOUTH)', kind: 'sync', caption: 'Pine, the signal after Oak, starts turning green for the ambulance.' },
  ],
};

/** The cycle of one intersection, with crossing requests and without emergencies. */
const signalStates: StateSpec = {
  states: [
    { id: 'nsGreen', label: 'NS green', x: 6, y: 6, description: 'North-south moves; east-west waits.' },
    { id: 'nsYellow', label: 'NS yellow', x: 62, y: 6, description: 'North-south must stop.' },
    { id: 'walk', label: 'Walk', x: 40, y: 20, description: 'Every vehicle waits while people cross.' },
    { id: 'ewGreen', label: 'EW green', x: 62, y: 34, description: 'East-west moves; north-south waits.' },
    { id: 'ewYellow', label: 'EW yellow', x: 6, y: 34, description: 'East-west must stop.' },
  ],
  initial: 'nsGreen',
  initialAt: { x: 1.5, y: 7.5 },
  transitions: [
    { id: 't1', from: 'nsGreen', to: 'nsYellow', event: 'timer ends' },
    { id: 't2', from: 'nsGreen', to: 'nsGreen', event: 'crossing request', action: 'remember; end green at its minimum' },
    { id: 't3', from: 'nsYellow', to: 'ewGreen', event: 'timer ends', guard: 'nobody waiting' },
    { id: 't4', from: 'nsYellow', to: 'walk', event: 'timer ends', guard: 'someone waiting' },
    { id: 't5', from: 'nsYellow', to: 'nsYellow', event: 'crossing request', action: 'remember' },
    { id: 't6', from: 'walk', to: 'ewGreen', event: 'timer ends', guard: 'came from north-south' },
    { id: 't7', from: 'walk', to: 'nsGreen', fromSide: 'top', toSide: 'bottom', event: 'timer ends', guard: 'came from east-west' },
    { id: 't8', from: 'ewGreen', to: 'ewYellow', event: 'timer ends' },
    { id: 't9', from: 'ewGreen', to: 'ewGreen', event: 'crossing request', action: 'remember; end green at its minimum' },
    { id: 't10', from: 'ewYellow', to: 'nsGreen', event: 'timer ends', guard: 'nobody waiting' },
    { id: 't11', from: 'ewYellow', to: 'walk', fromSide: 'top', toSide: 'bottom', event: 'timer ends', guard: 'someone waiting' },
    { id: 't12', from: 'ewYellow', to: 'ewYellow', event: 'crossing request', action: 'remember' },
  ],
  events: ['timer ends', 'crossing request'],
  rejections: {
    'walk:crossing request': 'People are already crossing, so another press changes nothing.',
  },
  description: 'One intersection without emergencies. A press is remembered and served by a walk after the next yellow; a green that has run its minimum ends at once.',
};

const parts = [
  problemPart('traffic-signal-controller', 1, diagram, {
    requirement: 'Part 1: one intersection cycles through green and yellow for north-south, then for east-west, with its timer driven by tick().',
    brief: `Build \`TrafficSignal\` in \`trafficsignal.signal\`. \`Road\`, \`Light\`, \`Phase\` and \`Timings\` are given; \`Timings\` holds the length of each phase in seconds, and its walk and minimum green are used from part 2. Time moves only when someone calls \`tick()\`, one second per tick, so never sleep or read a clock. The tests call:

- \`new TrafficSignal(Timings timings)\`, which starts in \`NS_GREEN\` at the beginning of its green.
- \`void tick()\`: one second passes. When the phase's time runs out, the next phase begins with its full time.
- \`Phase phase()\`, \`Light lightFor(Road road)\` and \`int secondsLeft()\`.

The cycle is \`NS_GREEN\`, \`NS_YELLOW\`, \`EW_GREEN\`, \`EW_YELLOW\`, then back to \`NS_GREEN\`. A green road shows \`GREEN\`, the road whose green just ended shows \`YELLOW\` during its yellow, and the other road always shows \`RED\`. With a 30-second green and a 5-second yellow, the 30th tick turns north-south yellow and the 35th turns east-west green. Model each phase as its own state object, because part 2 gives the phases more to do.`,
    hints: [
      'Give each phase an object that answers three questions: which light does each road see, how long do I last, and which phase comes next? The signal keeps the current one and a countdown.',
      "Two classes cover the four phases: a green state and a yellow state, each built for one road. A green is followed by the same road's yellow, and a yellow by the other road's green.",
      "In `tick()`, count `secondsLeft` down; at zero, switch to the state's next phase and reset `secondsLeft` to that phase's duration. `phase()` and `lightFor` simply ask the current state.",
    ],
    solutionNotes:
      'This is the [[state-pattern|State pattern]]: `TrafficSignal` holds the current `SignalState` and a countdown, and every question about lights, length or what comes next goes to that state. Two small classes, `GreenState` and `YellowState`, each built for one road, cover all four phases. The signal never switches on the phase, so a new phase is a new class.',
    openFirst: 'trafficsignal/signal/TrafficSignal.java',
  }),
  problemPart('traffic-signal-controller', 2, diagram, {
    requirement: 'Part 2: pedestrians can press a button to cross, which brings a walk phase and may cut a green short.',
    brief: `Pedestrians press a button to cross. \`Phase\` gains \`WALK\`, \`PedestrianLight\` (\`WALK\` or \`DONT_WALK\`) is given, and \`TrafficSignal\` gets two methods:

- \`void requestCrossing()\`: someone pressed the button.
- \`PedestrianLight pedestrianLight()\`: \`WALK\` during the walk phase and \`DONT_WALK\` at every other time.

The rules depend on the phase:

- A press is remembered, and the walk phase comes right after the next yellow: every vehicle light is \`RED\` for the walk time, then the road whose turn was next gets its green. Several presses before the walk give one walk.
- A press during a green also cuts that green short. If the green has already lasted the minimum green time, it ends at once and its yellow begins; otherwise it ends when it has lasted the minimum.
- A press during a yellow is remembered, and a press during the walk changes nothing.

With a 30-second green, a 5-second yellow, a 10-second walk and a 10-second minimum green, a press at second 20 starts the north-south yellow at once, the walk follows at second 25, and east-west turns green at second 35. The part 1 rules still hold.`,
    hints: [
      'Let each state decide what a press means: a green cuts itself short, a yellow only remembers, and the walk ignores it. The signal just remembers that someone is waiting.',
      'A yellow chooses what follows it: a walk state that knows which road goes next if someone is waiting, and otherwise that road\'s green. Taking the request should clear it, so one press gives one walk.',
      'To cut a green, work out elapsed time as the green time minus `secondsLeft`. If it is at least the minimum, move to the next phase now; otherwise set `secondsLeft` to the smaller of itself and the minimum minus elapsed.',
    ],
    solutionNotes:
      'A press means different things in different phases, which is where the State pattern pays off. `SignalState` gains `onCrossingRequest`, with a default that remembers the press, and `GreenState` and `WalkState` override it. A yellow decides what follows it by asking the signal whether anyone is waiting, so the order of the cycle lives in the states, and the new `WalkState` is one more small class.',
    openFirst: 'trafficsignal/signal/TrafficSignal.java',
  }),
  problemPart('traffic-signal-controller', 3, diagram, {
    requirement: 'Part 3: a control center coordinates several intersections along one road, so an emergency vehicle gets green at each one in turn.',
    brief: `First, each signal can serve an emergency. \`TrafficSignal\` gets three methods:

- \`void preempt(Road road)\`: an emergency vehicle needs \`road\` to have green. If \`road\` already has green, the signal holds it: ticks no longer end that green. If the other road has green, that green ends at once and its yellow begins. A yellow or a walk in progress finishes first, and then \`road\` gets green and holds it, even if a crossing request was waiting.
- \`void release()\`: the emergency is over. A held green starts again with its full green time, or with just the minimum green if someone is waiting to cross; if the green never arrived, the cycle simply carries on. Releasing a signal that is not preempted changes nothing.
- \`boolean isPreempted()\`.

During a hold, a crossing request is remembered but does not cut the green.

Then build \`ControlCenter\` in \`trafficsignal.control\`, for the signals along one north-south road in the order a northbound vehicle meets them:

- \`new ControlCenter(List<TrafficSignal> corridor)\`, refusing an empty list with \`IllegalArgumentException\`.
- \`void tick()\` ticks every signal once.
- \`void emergencyApproaching(int position)\` preempts \`NORTH_SOUTH\` at that signal and at the next one, if there is one, so the vehicle never meets a red.
- \`void emergencyPassed(int position)\` releases that signal.

A position outside the corridor throws \`IllegalArgumentException\`. A design check makes sure no signal refers to another signal or to \`ControlCenter\`, because the rule that links them belongs in one place.`,
    hints: [
      'Remember which road the emergency is for. In `tick()`, if the current state is the green for that road, return before counting down: that is the hold.',
      "Let the states react: a green for the other road ends itself at once, a yellow or walk just finishes, and whichever ends while preempted hands over to the emergency road's green.",
      '`ControlCenter` keeps a copy of the list and only calls public methods on the signals: `preempt(Road.NORTH_SOUTH)` at the position and at position + 1 when it exists, and `release()` once the vehicle has passed.',
    ],
    solutionNotes:
      "`preempt` is another event whose meaning depends on the phase, so it became one more `SignalState` method: a green for the other road ends itself, while a yellow or walk finishes first, and both then hand over to the emergency road's green. `ControlCenter` is the [[mediator-pattern|mediator]]: the signals never refer to each other, and the corridor rule, hold this signal and the next, lives in one class. A different rule means a different control center, not edits to every signal.",
    openFirst: 'trafficsignal/control/ControlCenter.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'traffic-signal-controller',
  number: 10,
  title: 'Traffic signal controller',
  tier: 1,
  flagship: false,
  styles: ['OOD'],
  minutes: 45,
  prompt: 'Design the controller for the traffic signals at an intersection.',
  askTheInterviewer: [
    {
      q: 'What are the phases, and in what order?',
      answer: 'North-south green, then north-south yellow, then east-west green and east-west yellow, and around again. A road that is not moving always has red.',
      importance: 'mustAsk',
      why: 'It fixes the states and the transitions, which are the heart of the round and the reason for the [[state-pattern|State pattern]].',
    },
    {
      q: 'How long does each phase last, and how does time pass?',
      answer: 'Each intersection has fixed lengths in seconds. Your controller hears about each second through a tick() call; never read a real clock.',
      importance: 'mustAsk',
      why: 'An explicit tick makes the signal deterministic and testable: a test can step through two minutes in a millisecond.',
    },
    {
      q: 'Do pedestrians get a phase of their own?',
      answer: 'Yes, when someone presses the crossing button: a walk with every vehicle light red. A long green may be cut short so people do not wait too long.',
      importance: 'mustAsk',
      why: 'It adds a state and an event whose meaning depends on the phase, which is exactly what the State pattern handles well.',
    },
    {
      q: 'What does coordinating several intersections mean here?',
      answer: 'Along one main road, an emergency vehicle should find green at each intersection as it arrives. Intersections must not depend on each other.',
      importance: 'mustAsk',
      why: '"Must not depend on each other" calls for a [[mediator-pattern|mediator]]: one control center that knows the corridor, and signals that know only themselves.',
    },
    {
      q: 'How short can a green become when someone presses the button?',
      answer: 'Never shorter than a minimum green time, so drivers are not stopped the moment they get going.',
      importance: 'useful',
      why: 'It sets the rule for cutting a green short, and explains the minimum green in the timings.',
    },
    {
      q: 'Can an emergency switch a light straight from green to red?',
      answer: 'No. A green must go through its full yellow, and a walk in progress must finish.',
      importance: 'useful',
      why: 'Safety rules decide which phases can be interrupted: only a green ends early, and only into its yellow.',
    },
    {
      q: 'Are there turn arrows, or several lanes per road?',
      answer: 'Not now: two roads, one signal each. Turn arrows may come later.',
      importance: 'useful',
      why: 'It keeps the first cycle to four phases, and warns you that a new phase may arrive, which the State pattern absorbs as one new class.',
    },
    {
      q: 'Do real threads with timers run the controllers?',
      answer: 'No. One loop calls tick() on everything, so a single thread drives the whole system.',
      importance: 'useful',
      why: 'It keeps locks out of the parts. Still say what would be shared if ticks and button presses came from different threads.',
    },
    {
      q: 'Should the signals keep a history, for example for reports?',
      answer: 'Not for this round.',
      importance: 'useful',
      why: 'Ruling it out keeps each signal small: the current phase, the time left and what is pending.',
    },
    {
      q: 'What color is the signal housing?',
      answer: 'That is a hardware question.',
      importance: 'irrelevant',
      why: 'Nothing in the classes depends on the hardware.',
    },
    {
      q: 'What brand of bulbs do the signals use?',
      answer: 'It does not matter.',
      importance: 'irrelevant',
      why: 'No class or rule depends on the bulbs.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Cycle each intersection through north-south green and yellow, then east-west green and yellow, with lengths from its timings.',
        'Serve a crossing request with a walk phase after the next yellow, cutting a long green down to its minimum.',
        'Hold a road green for an emergency, ending other phases only in safe ways, and resume the cycle afterwards.',
        'Coordinate a corridor of intersections so an emergency vehicle finds green at each one in turn.',
      ],
      nonFunctional: [
        'Deterministic: time moves only through tick(), so tests step through minutes in microseconds.',
        'Extensible: a new phase, such as a turn arrow, is a new state class.',
        'Loosely coupled: signals never refer to each other, and the corridor rule lives in the control center.',
      ],
      outOfScope: [
        'Real timers, threads and the hardware that switches the lamps.',
        'Sensors that measure queues, and timing that adapts to traffic.',
        'Turn arrows, several lanes per road, and reports.',
      ],
    },
    useCases: [
      'The controller loop ticks every intersection once a second.',
      'A pedestrian presses the button, the green is cut short, and a walk follows the yellow.',
      'A sensor reports an ambulance approaching, and the next two signals on its route turn green and hold.',
      'Once the ambulance has passed, each signal returns to its normal cycle.',
    ],
    api: [
      { signature: 'TrafficSignal(Timings timings)', description: 'A signal that starts with north-south green. Throws NullPointerException without timings.' },
      { signature: 'void tick()', description: 'One second passes. A phase whose time runs out hands over to the next one, unless its green is held for an emergency.' },
      { signature: 'void requestCrossing()', description: 'Someone pressed the crossing button; what it does depends on the current phase.' },
      { signature: 'void preempt(Road road)', description: 'Gives the road green as soon as it is safe, and holds it until release().' },
      { signature: 'Light lightFor(Road road)', description: 'What the road sees now; phase(), secondsLeft() and pedestrianLight() report the rest.' },
      {
        signature: 'void emergencyApproaching(int position)',
        description: "ControlCenter's method: holds north-south green at that signal and the next. Throws IllegalArgumentException for a position outside the corridor.",
      },
    ],
    entities: [
      { name: 'TrafficSignal', why: 'One intersection: the current state, a countdown, a pending request and any emergency hold.' },
      { name: 'SignalState', why: 'One phase: its lights, its length, what follows it, and what a press or an emergency means in it.' },
      { name: 'GreenState', why: 'A road moves. It cuts itself short for pedestrians and ends itself for an emergency on the other road.' },
      { name: 'YellowState', why: 'A road must stop. It chooses what follows: a walk, an emergency green or the other road.' },
      { name: 'WalkState', why: 'Every vehicle waits while people cross, then the road whose turn was next moves.' },
      { name: 'Timings', why: 'The length of each phase, validated once, as an immutable record.' },
      { name: 'ControlCenter', why: 'The mediator for a corridor: it knows the order of the signals and the emergency rule.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'State',
        why: 'Each phase is an object that knows its lights, its length, what follows it, and what a crossing request or an emergency means in it. `TrafficSignal` delegates every question to its current state, so it never switches on the phase, and a turn arrow or a night mode is one new class.',
      },
      {
        pattern: 'Mediator',
        why: '`ControlCenter` holds the corridor and the rule "hold the signal the vehicle approaches, and the next one". Signals never refer to each other or to the center, so the same signal class works in any corridor, and a new coordination rule changes one class.',
      },
      {
        pattern: 'Value Object',
        why: '`Timings` is an immutable record validated in its compact constructor, so no signal can be built with a phase of zero seconds.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Observer',
        why: 'Signals do not announce their phase changes, because nothing in the three parts reacts to them. A display board or a log would subscribe, and the single `enter` method is where a signal would tell them.',
      },
      {
        pattern: 'Singleton',
        why: 'A city has many signals and may have a control center per corridor, and every test builds its own. Nothing here should be global.',
      },
      {
        pattern: 'Strategy',
        why: "The timings vary between intersections, but they are data, not behavior, so a record is enough. Timing that adapts to queues would be a strategy for choosing each green's length.",
      },
      {
        pattern: 'Command',
        why: 'Button presses and emergencies are method calls handled at once. If they had to be queued, logged or undone, they could become command objects.',
      },
    ],
    sequence: emergencySequence,
    states: signalStates,
    solution,
    solutionNotes: {
      'trafficsignal/signal/TrafficSignal.java:26': 'The hold: while an emergency waits on this green, ticks do not count it down. Every other phase keeps counting, so yellows and walks still finish safely.',
      'trafficsignal/signal/TrafficSignal.java:50': 'A press means different things in different phases, so the signal asks its state instead of checking the phase itself.',
      'trafficsignal/signal/TrafficSignal.java:61': 'The same goes for an emergency: the state decides whether to end itself now or to finish first.',
      'trafficsignal/signal/TrafficSignal.java:69': 'Release restarts only a green that was actually held; if the emergency green never arrived, the cycle simply carries on.',
      'trafficsignal/signal/TrafficSignal.java:100': 'Elapsed time comes from the countdown, so the minimum green needs no second timer.',
      'trafficsignal/signal/TrafficSignal.java:112': 'Every change of phase goes through enter, which sets the new state and its full time in one place.',
      'trafficsignal/signal/GreenState.java:40': 'During a hold the press is remembered, but the green is not cut; the walk comes after the release.',
      'trafficsignal/signal/GreenState.java:48': 'A green for the other road ends at once, straight into its own yellow and never straight to red.',
      'trafficsignal/signal/YellowState.java:34': 'An emergency outranks a waiting pedestrian: the request stays remembered and is served after the release.',
      'trafficsignal/signal/WalkState.java:45': 'People are already crossing, so a press during the walk needs nothing more.',
      'trafficsignal/control/ControlCenter.java:15': "A copy of the corridor, so a change to the caller's list later cannot change which signals the center controls.",
      'trafficsignal/control/ControlCenter.java:30': 'The corridor rule lives here and nowhere else: hold the next signal too, so the vehicle never meets a red.',
    },
    demoOutput: demoOutput('traffic-signal-controller-p3'),
    concurrency: `**What would be shared.** In the parts, one loop calls \`tick()\` on every signal, so a single thread drives the system and nothing needs a lock. With real hardware, button presses and sensor events would arrive on other threads while the loop ticks, and each signal's state, countdown, pending request and emergency hold would become shared.

**How to guard it.** One lock per signal, taken by \`tick\`, \`requestCrossing\`, \`preempt\` and \`release\`, because each reads the current state and then changes it: a [[check-then-act]]. Without it, a press that lands between reading the countdown and entering the next phase could be lost, or cut the wrong green.

**Why one lock per signal.** Signals never touch each other's state, so they never need each other's locks, and a lock held for microseconds once a second costs nothing. \`ControlCenter\` calls two signals one after the other, each call taking only that signal's lock, so no thread ever holds two locks and [[deadlock]] cannot happen.

**The simpler alternative.** Put every press and sensor event on one queue, and let the loop thread apply them between ticks. Each signal then stays single-threaded by design, which is [[thread-confinement|thread confinement]] instead of locks.`,
    edgeCases: [
      'A press during the walk: ignored, and no second walk follows.',
      'A press exactly when the green reaches its minimum: the green ends at once.',
      'Several presses before the walk: one walk.',
      'An emergency during a walk or a yellow: that phase finishes first, then the emergency road gets green.',
      'A crossing request during a hold: remembered, and served after the release with only the minimum green.',
      'A release before the emergency green arrived: the cycle carries on as if nothing happened.',
      'An emergency approaching the last signal: only that one is held.',
      'A position outside the corridor, or an empty corridor: IllegalArgumentException.',
    ],
    testsExplained: [
      {
        test: 'preempting the other road ends its green at once, then gives the emergency road green and holds it',
        proves: 'An emergency never skips a yellow, and once its green arrives, ticks no longer end it.',
      },
      { test: 'an emergency during a walk lets the people finish crossing first', proves: 'Only a green can be interrupted; a walk in progress always finishes.' },
      {
        test: 'a crossing request during a hold waits for the release, then gets the minimum green and a walk',
        proves: 'Emergencies outrank pedestrians, but a request is never lost.',
      },
      { test: 'an approaching vehicle gets the signal it approaches and the next one, and no others', proves: 'The corridor rule in ControlCenter touches exactly two signals.' },
      { test: 'a signal is released once the vehicle has passed it, while the next one stays held', proves: 'Each signal returns to its cycle on its own, with a fresh full green.' },
      { test: 'a request after the minimum green ends the green at once', proves: 'The minimum green rule from part 2 still holds after part 3.' },
      { test: 'the phases always come in the same order', proves: 'The cycle order from part 1 survives every state added later.' },
      {
        test: 'signals never refer to each other or to the control center: coordination lives in ControlCenter',
        proves: 'ArchUnit and reflection checks keep the signal package free of the control package, which is the point of a mediator.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if north-south gets a protected left-turn arrow before its green?',
        change:
          'Add one state, `LeftTurnState`, that shows `GREEN_ARROW` to north-south and red to east-west, then hands over to north-south green. The two places that start a green, the end of a yellow and the end of a walk, now ask `LeftTurnState.startOfGreen(road)`, so north-south always begins with its arrow. `Light` and `Phase` gain one value each, and `TrafficSignal` and `ControlCenter` do not change.',
        before: pickFiles(solution, ['trafficsignal/signal/YellowState.java', 'trafficsignal/signal/WalkState.java']),
        after: unitFiles(`${EXT}/ext-turn-arrow`, { only: ['LeftTurnState.java', 'YellowState.java', 'WalkState.java'] }),
      },
      {
        whatIf: 'What if every signal on the corridor should flash at night?',
        change:
          'Night mode is one more state, `FlashingState`, which flashes yellow to north-south and red to east-west and never hands over by itself. `TrafficSignal` gains `enterNightMode` and `leaveNightMode`, and `ControlCenter.nightMode(on)` switches the whole corridor with one call: the mediator sends one decision to every signal it knows. Leaving night mode starts a fresh north-south green.',
        before: pickFiles(solution, ['trafficsignal/signal/TrafficSignal.java', 'trafficsignal/control/ControlCenter.java']),
        after: unitFiles(`${EXT}/ext-night-flashing`, { only: ['FlashingState.java', 'TrafficSignal.java', 'ControlCenter.java'] }),
      },
    ],
    complexity: [
      { operation: 'tick on one signal', time: 'O(1): one countdown, and at most one new state object', space: 'O(1)' },
      { operation: 'requestCrossing, preempt and release', time: 'O(1)', space: 'O(1)' },
      { operation: 'ControlCenter.tick with N signals', time: 'O(N)', space: 'O(N) for the corridor' },
    ],
    mistakes: [
      'One `TrafficSignal` with a switch on the phase in every method. Each new phase or event then edits every switch; state objects keep each phase\'s rules together.',
      'Using `Thread.sleep` or the system clock for the timers, so tests take minutes and fail at random. An explicit tick makes time a parameter.',
      'Letting an emergency jump from green straight to red, or cut a walk short. Only a green may end early, and only into its yellow.',
      'Signals that hold references to their neighbors to pass the emergency along. The corridor rule then lives in every signal, and no signal can be reused elsewhere.',
      'Dropping a crossing request that arrives during an emergency hold, so the pedestrian waits forever.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: ['The cycle runs in the right order with the right lengths, driven by tick().', 'Clear enums for roads, lights and phases, and the signal never shows green on both roads.'],
      },
      {
        level: 'mid',
        signals: [
          'Each phase is a state object, so crossing requests and emergencies are handled phase by phase without switches.',
          'Safety rules are explicit: yellows and walks always finish, and the minimum green is respected.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Puts coordination in a mediator, keeps signals reusable, and explains why a signal must not know its neighbors.',
          'Discusses threads against a single event loop, a lock per signal, and how a turn arrow or night mode lands as one new state.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'An ambulance is coming down the main road. How do the next intersections know?',
      a: 'A sensor tells the control center, which preempts the signal the ambulance is approaching and the next one. The signals never talk to each other: the center knows the corridor, and each signal only knows how to give its own road green safely.',
    },
    {
      q: 'How would you add a left-turn arrow?',
      a: 'Add one state that shows the arrow and then hands over to north-south green, and let the places that start a north-south green begin with it. Nothing else changes, because the signal only talks to its states through the interface.',
    },
    {
      q: 'What if button presses arrive on a different thread from the ticks?',
      a: 'Either guard each signal with one lock taken by every public method, since each reads its state and then changes it, or put every event on a queue that the tick thread drains. The queue keeps each signal single-threaded, which is easier to reason about.',
    },
    {
      q: 'Why not let each signal tell the next one about the emergency?',
      a: 'Then every signal would need to know its neighbors and the corridor rule, and no signal could be reused in another layout. Keeping the rule in a mediator means one class changes when the city changes the rule.',
    },
    {
      q: 'How would you make greens longer when traffic is heavy?',
      a: "Make the green's length a strategy that the green state asks, fed by queue sensors, instead of a fixed number in `Timings`. The states and the cycle stay the same.",
    },
    {
      q: 'How would you test this without waiting for real time?',
      a: 'Drive it with tick(). A test can step through two full cycles in microseconds and check the phase at exact seconds, which is what every test in this problem does.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'The cycle, walks, minimum greens, holds and releases behave exactly as the parts describe, second by second.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'State for the phases, with crossing requests and emergencies handled per state, and a mediator for the corridor.', weight: 20, lessonId: 'state' },
    { area: 'responsibilities', item: 'Each state owns its lights, length and next phase; the signal owns the countdown; the control center owns the corridor rule.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'A new phase is one new state class, and a new coordination rule changes only the control center.', weight: 15, lessonId: 'ocp' },
    { area: 'validation', item: 'Bad timings, unknown positions and an empty corridor are refused with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Signals keep their state private and never refer to each other.', weight: 10, lessonId: 'mediator' },
    { area: 'tests', item: 'Tests drive time with tick() and check exact seconds, including presses and emergencies in every phase.', weight: 10, lessonId: 'testing-design' },
  ],
};

export default problem;
