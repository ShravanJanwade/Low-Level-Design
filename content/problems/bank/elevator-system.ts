import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/elevator-system';

/** The elevator system's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'controller',
      name: 'ElevatorController',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'cars', type: 'Map<String, Elevator>', isFinal: true },
        { visibility: '-', name: 'dispatch', type: 'DispatchStrategy', isFinal: true },
        { visibility: '-', name: 'waiting', type: 'Map<HallCall, Elevator>', isFinal: true },
        { visibility: '-', name: 'alarm', type: 'boolean', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'call', params: 'floor, direction', returns: 'Elevator' },
        { visibility: '+', name: 'requestStop', params: 'carId, floor', returns: '' },
        { visibility: '+', name: 'step', params: '', returns: '' },
        { visibility: '+', name: 'startMaintenance', params: 'carId', returns: '', since: 2 },
        { visibility: '+', name: 'endMaintenance', params: 'carId', returns: '', since: 2 },
        { visibility: '+', name: 'fireAlarm', params: '', returns: '', since: 2 },
        { visibility: '+', name: 'allClear', params: '', returns: '', since: 2 },
      ],
    },
    {
      id: 'dispatch',
      name: 'DispatchStrategy',
      kind: 'interface',
      x: 51,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'choose', params: 'call, cars', returns: 'CarStatus', isAbstract: true }],
    },
    { id: 'nearest', name: 'NearestCarDispatch', kind: 'class', x: 51, y: 21, fields: [], methods: [] },
    {
      id: 'status',
      name: 'CarStatus',
      kind: 'record',
      x: 80,
      y: 21,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'floor', type: 'int', isFinal: true },
        { visibility: '-', name: 'direction', type: 'Direction', isFinal: true },
        { visibility: '-', name: 'pendingStops', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'hallCall',
      name: 'HallCall',
      kind: 'record',
      x: 51,
      y: 33,
      fields: [
        { visibility: '-', name: 'floor', type: 'int', isFinal: true },
        { visibility: '-', name: 'direction', type: 'Direction', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'elevator',
      name: 'Elevator',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'floor', type: 'int' },
        { visibility: '-', name: 'direction', type: 'Direction' },
        { visibility: '-', name: 'state', type: 'ElevatorState' },
        { visibility: '-', name: 'stops', type: 'Set<Integer>', isFinal: true },
        { visibility: '-', name: 'scheduler', type: 'SchedulingStrategy', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'request', params: 'floor', returns: '' },
        { visibility: '+', name: 'step', params: '', returns: '' },
        { visibility: '+', name: 'status', params: '', returns: 'CarStatus', since: 1 },
        { visibility: '+', name: 'inService', params: '', returns: 'boolean', since: 2 },
      ],
    },
    {
      id: 'state',
      name: 'ElevatorState',
      kind: 'enum',
      x: 2,
      y: 92,
      constants: ['IDLE', 'MOVING_UP', 'MOVING_DOWN', 'DOORS_OPEN', 'MAINTENANCE', 'EMERGENCY'],
      fields: [],
      methods: [
        { visibility: '~', name: 'tick', params: 'car', returns: 'ElevatorState', isAbstract: true },
        { visibility: '~', name: 'takesCalls', params: '', returns: 'boolean', since: 2 },
      ],
    },
    {
      id: 'scheduler',
      name: 'SchedulingStrategy',
      kind: 'interface',
      x: 48,
      y: 56,
      fields: [],
      methods: [{ visibility: '+', name: 'nextStop', params: 'currentFloor, direction, stops', returns: 'int', isAbstract: true }],
    },
    { id: 'look', name: 'LookScheduler', kind: 'class', x: 44, y: 76, fields: [], methods: [] },
    { id: 'fcfs', name: 'FirstComeFirstServed', kind: 'class', x: 72, y: 76, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-scheduler', from: 'elevator', to: 'scheduler', kind: 'association', navigable: true, label: 'scheduler', toMultiplicity: '1', field: 'scheduler' },
    { id: 'r-look', from: 'look', to: 'scheduler', kind: 'realization' },
    { id: 'r-fcfs', from: 'fcfs', to: 'scheduler', kind: 'realization' },
    { id: 'r-state', from: 'elevator', to: 'state', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-cars', from: 'controller', to: 'elevator', kind: 'association', navigable: true, label: 'cars', toMultiplicity: '1..*', field: 'cars' },
    { id: 'r-dispatch', from: 'controller', to: 'dispatch', kind: 'association', navigable: true, label: 'dispatch', toMultiplicity: '1', field: 'dispatch' },
    { id: 'r-nearest', from: 'nearest', to: 'dispatch', kind: 'realization' },
    { id: 'r-waiting', from: 'controller', to: 'hallCall', kind: 'association', navigable: true, label: 'waiting', toMultiplicity: '0..*', field: 'waiting' },
    { id: 'r-reads', from: 'dispatch', to: 'status', kind: 'dependency', label: 'reads' },
  ],
  stages: [
    {
      caption: 'Part 1: one car. Its state decides what each tick does, and a SchedulingStrategy picks the floor to head for.',
      add: ['elevator', 'state', 'scheduler', 'look', 'fcfs', 'r-scheduler', 'r-look', 'r-fcfs', 'r-state'],
      focus: ['scheduler'],
    },
    {
      caption: 'Part 2: an ElevatorController gives each hall call to the car its DispatchStrategy chooses, from copies of every car.',
      add: ['controller', 'dispatch', 'nearest', 'status', 'hallCall', 'r-cars', 'r-dispatch', 'r-nearest', 'r-waiting', 'r-reads'],
      focus: ['controller', 'dispatch'],
    },
    {
      caption: 'Part 3: no new classes. One lock in the controller guards every call, and two new states take cars out of service.',
      add: [],
      focus: ['controller', 'state'],
    },
  ],
};

/** A hall call from a panel thread, as the final solution handles it. */
const callSequence: SequenceSpec = {
  participants: [
    { id: 'panel', label: 'panel on floor 6', kind: 'actor' },
    { id: 'building', label: 'building: ElevatorController' },
    { id: 'carB', label: 'b: Elevator' },
    { id: 'dispatch', label: 'dispatch: NearestCarDispatch' },
  ],
  messages: [
    {
      from: 'panel',
      to: 'building',
      label: 'call(6, UP)',
      kind: 'sync',
      caption: 'A panel thread presses UP on floor 6. The controller takes its lock first, so a press on another floor waits here.',
    },
    {
      from: 'building',
      to: 'carB',
      label: 'status()',
      kind: 'sync',
      caption: 'Under the lock, it checks that the fire alarm is off and that no car is already coming for 6 UP, then asks each car in service for a copy of its status.',
    },
    { from: 'carB', to: 'building', label: 'CarStatus(B, 8, NONE, 0)', kind: 'return', caption: 'Car B is idle on floor 8. Car A, on floor 0, answers the same way.' },
    { from: 'building', to: 'dispatch', label: 'choose(6 UP, statuses)', kind: 'sync', caption: 'The dispatch strategy gets only the copies, so it can choose a car but never move one.' },
    { from: 'dispatch', to: 'building', label: 'B', kind: 'return', caption: 'B on floor 8 is two floors away; A is six.' },
    {
      from: 'building',
      to: 'carB',
      label: 'request(6)',
      kind: 'sync',
      caption: 'The controller gives B the stop and records the call as waiting for B, still under the lock, so choosing and recording are one step.',
    },
    {
      from: 'building',
      to: 'panel',
      label: 'B',
      kind: 'return',
      caption: 'The lock is released. A second press of 6 UP now finds the call waiting and gets car B too.',
    },
  ],
};

/** A car's modes. Ticks inside "In service" are described in the caption. */
const carModes: StateSpec = {
  states: [
    { id: 'inService', label: 'In service', x: 26, y: 10, description: 'IDLE, MOVING_UP, MOVING_DOWN or DOORS_OPEN: the car takes calls.' },
    { id: 'maintenance', label: 'Maintenance', x: 62, y: 24, description: 'Out of service for a technician.' },
    { id: 'emergency', label: 'Emergency', x: 2, y: 30, description: 'Recalled by the fire alarm to floor 0.' },
  ],
  initialAt: { x: 34, y: 4 },
  initial: 'inService',
  transitions: [
    { id: 't-maint', from: 'inService', to: 'maintenance', event: 'start maintenance', action: 'hand calls on', fromSide: 'right', toSide: 'top' },
    { id: 't-back', from: 'maintenance', to: 'inService', event: 'end maintenance', fromSide: 'left', toSide: 'bottom' },
    { id: 't-alarm', from: 'inService', to: 'emergency', event: 'fire alarm', action: 'drop stops', fromSide: 'left', toSide: 'top' },
    { id: 't-clear', from: 'emergency', to: 'maintenance', event: 'all clear', fromSide: 'right', toSide: 'bottom' },
  ],
  events: ['start maintenance', 'end maintenance', 'fire alarm', 'all clear'],
  rejections: {
    'inService:end maintenance': 'The car is in service, not in maintenance.',
    'inService:all clear': 'There is no alarm to clear, so nothing changes.',
    'maintenance:start maintenance': 'The car is already in maintenance.',
    'maintenance:fire alarm': 'A car in maintenance is already out of service, so the alarm leaves it alone.',
    'maintenance:all clear': 'Only recalled cars wait for the all clear.',
    'emergency:start maintenance': 'A recalled car belongs to the fire service until the all clear, which sends it to maintenance.',
    'emergency:end maintenance': 'The car is recalled, not in maintenance.',
    'emergency:fire alarm': 'The car is already recalled.',
  },
  description:
    'Inside In service, each tick moves the car one floor toward the stop its scheduler picks, or opens or closes its doors. In Emergency, each tick moves it one floor toward floor 0, where it waits.',
};

const parts = [
  problemPart('elevator-system', 1, diagram, {
    requirement: 'Part 1: one elevator car that moves a floor per tick and serves its stops in a chosen order.',
    brief: `Build \`Elevator\` in \`elevator.service\`. \`Direction\`, \`ElevatorState\` and the \`SchedulingStrategy\` interface are given; the tests call:

- \`new Elevator(String id, int topFloor, SchedulingStrategy scheduler)\`: floors 0 to \`topFloor\`, starting on floor 0, \`IDLE\`, direction \`NONE\`. Throw \`IllegalArgumentException\` for a top floor below 1.
- \`request(int floor)\`: adds a stop, once, keeping the order of requests. Throw \`IllegalArgumentException\` for a floor outside the building. A request for the car's own floor while its doors are open is ignored.
- \`step()\`: one tick. If the car is on a pending stop, its doors open (\`DOORS_OPEN\`) and the floor goes into \`servedFloors()\`. Otherwise it moves one floor toward the floor its scheduler picks (\`MOVING_UP\` or \`MOVING_DOWN\`). Open doors close on the next tick (\`IDLE\`), and an \`IDLE\` car with no stops stays put with direction \`NONE\`.
- \`currentFloor()\`, \`state()\`, \`direction()\`, \`stops()\` in request order, and \`servedFloors()\` oldest first.

Write two schedulers: \`FirstComeFirstServed\` heads for the stop requested first, and \`LookScheduler\` heads for the nearest stop ahead in the car's direction, then the nearest behind; with no direction, the nearest stop, the lower one on a tie. Whatever the scheduler, the doors open at any pending stop the car reaches. A scheduler that picks the car's own floor, or one outside the building, is an \`IllegalStateException\`.`,
    hints: [
      'Write down what one tick does in each state. IDLE with stops and the two MOVING states all do the same thing: open the doors if this floor is a stop, otherwise move one floor toward the next stop.',
      'Keep the stops in a `LinkedHashSet<Integer>`: it keeps the request order for first come, first served and ignores repeats. Remember the direction across stops, and reset it to NONE when the car runs out of stops.',
      'For LOOK, find the smallest stop above and the largest stop below the car, then use a switch on the direction to pick one. The car should call `scheduler.nextStop(floor, direction, stops)` and check the answer before moving.',
    ],
    solutionNotes:
      'Each `ElevatorState` constant implements `tick`, so the state decides what a step does, and `Elevator.step()` is one line. The schedulers are pure functions of the floor, the direction and the stops, which makes them easy to test on their own. Stopping at a pending floor is the car’s rule, not the scheduler’s, so every scheduler gets it for free.',
    openFirst: 'elevator/service/Elevator.java',
  }),
  problemPart('elevator-system', 2, diagram, {
    requirement: 'Part 2: several cars now share the hall buttons, and a dispatch strategy decides which car answers each call.',
    brief: `\`HallCall\` (floor, direction), \`CarStatus\` (a copy of a car's id, floor, direction and number of stops) and the \`DispatchStrategy\` interface are given.

- \`new ElevatorController(List<Elevator> cars, DispatchStrategy dispatch)\`. Throw \`IllegalArgumentException\` for no cars, an id listed twice, or cars that serve different floors.
- \`Elevator call(int floor, Direction direction)\`: passes the strategy a \`CarStatus\` for every car, gives the chosen car the floor as a stop, and returns that car. Pressing a button that is already waiting returns the same car and changes nothing. There is no UP button on the top floor and no DOWN button on floor 0; those, and floors outside the building, throw \`IllegalArgumentException\`. A dispatcher that returns a car it was not offered is an \`IllegalStateException\`.
- \`step()\` steps every car, and a hall call stops waiting when its car opens its doors on that floor.
- \`requestStop(String carId, int floor)\` for a button inside a car, \`assignedTo(int floor, Direction direction)\`, and \`elevator(String id)\`, which throws \`IllegalArgumentException\` for an unknown id.
- \`NearestCarDispatch\`: the car whose floor is closest to the call; on a tie, the car listed first.

Give \`Elevator\` a \`status()\` method that returns its \`CarStatus\`. Design checks make sure the controller never names \`NearestCarDispatch\`, and the car never names a concrete scheduler.`,
    hints: [
      'Keep the waiting calls in a `Map<HallCall, Elevator>`. A press first looks there, and only a new call goes to the dispatcher.',
      'Build the list of `CarStatus` copies in car order, and check that the strategy’s answer is one of them before you look the car up by id.',
      'In `step()`, after stepping a car, remove the waiting calls for that car on its floor whenever its state is DOORS_OPEN.',
    ],
    solutionNotes:
      'The controller owns the hall calls; the cars only know their own stops. The dispatcher sees copies of the cars, so it can compare them but never move one. A second press finds the call waiting before the dispatcher is asked again, which part 3 will need to make atomic.',
    openFirst: 'elevator/service/ElevatorController.java',
  }),
  problemPart('elevator-system', 3, diagram, {
    requirement: 'Part 3: hall panels call from their own threads while the building runs, and cars need maintenance and fire-alarm modes.',
    brief: `\`CallRefusedException\` and the \`MAINTENANCE\` and \`EMERGENCY\` states are given.

- Make every public method of \`ElevatorController\` safe to call from several threads at once. Two presses of the same button bring one car, and calls made at the same moment must each see the others: a dispatcher that counts stops must see every call already given out.
- \`startMaintenance(String carId)\`: the car stops where it is, drops its stops and takes no calls. Its waiting hall calls go to the cars still in service, through the dispatch strategy; with none left, they are dropped. A car that is not in service throws \`IllegalStateException\`.
- \`endMaintenance(String carId)\`: back to \`IDLE\`; a car not in maintenance throws \`IllegalStateException\`.
- \`fireAlarm()\`: every car in service drops its stops and moves down a floor each tick until it waits on floor 0 (\`EMERGENCY\`). Waiting calls are dropped, and \`call\` throws \`CallRefusedException\` until \`allClear()\`. A car in maintenance stays in maintenance.
- \`allClear()\`: calls are taken again, and recalled cars go to \`MAINTENANCE\` for an inspection.
- A stop for a car that is not in service, and a call when no car is in service, throw \`CallRefusedException\`.

The racing tests hold each call inside \`DispatchStrategy.choose\` until every thread has chosen or is waiting for a lock. Without a guard, two calls choose before either is recorded.`,
    hints: [
      'A hall call is a [[check-then-act]]: is a car already coming, choose one, record it. Ask what happens if another call runs between those steps.',
      'Give the controller one `private final Object lock` and hold it in every public method. The cars need no locks of their own if only the controller ever touches them.',
      'Add the two states as `ElevatorState` constants with their own `tick`: MAINTENANCE stays put, and EMERGENCY moves one floor toward 0. In `startMaintenance`, collect the car’s waiting calls and give each one out again inside the same lock.',
    ],
    solutionNotes:
      'One lock guards the waiting calls, the alarm flag and every car, and the cars are confined to it, so a hall call, a hand-over and a step can never interleave. The dispatcher runs inside the lock, because its choice is only true while the cars cannot change. Maintenance and the alarm are two more enum constants, each with its own tick.',
    openFirst: 'elevator/service/ElevatorController.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'elevator-system',
  number: 13,
  title: 'Elevator system',
  tier: 2,
  flagship: true,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design an elevator system for a building. People call a car from their floor and choose a floor inside it.',
  askTheInterviewer: [
    {
      q: 'How many cars and floors are there?',
      answer: 'Start with one car. Later, several cars serve the same floors, numbered from 0 at the ground.',
      importance: 'mustAsk',
      why: 'It decides whether you need a dispatcher at all, and part 2 adds one.',
    },
    {
      q: 'In what order should a car serve its stops?',
      answer: 'Like most real elevators: keep going while there are stops ahead, then turn back. First come, first served should be possible too.',
      importance: 'mustAsk',
      why: 'The order varies, so it belongs behind a scheduling strategy. The first rule is [[look-scheduling|LOOK]].',
    },
    {
      q: 'When several cars could answer a hall call, which one should?',
      answer: 'The nearest car for now. The owner wants to try other rules later.',
      importance: 'mustAsk',
      why: 'That is a second variation point, a dispatch strategy, separate from the order a car serves its stops.',
    },
    {
      q: 'Can calls arrive while cars are moving, from several floors at once?',
      answer: 'Yes. Any panel can be pressed at any time, and each panel runs on its own thread.',
      importance: 'mustAsk',
      why: 'The controller becomes [[shared-mutable-state|shared mutable state]], so choosing a car and recording the call must happen under one lock.',
    },
    {
      q: 'Should the simulation run in real seconds, or in steps?',
      answer: 'In steps. Each step moves a car one floor, or opens or closes its doors.',
      importance: 'useful',
      why: 'A [[simulation-tick|tick]] makes every run identical, so tests can say exactly where a car is. Real time would make them slow and flaky.',
    },
    {
      q: 'What happens when two people press the same button?',
      answer: 'One car comes. The second press changes nothing.',
      importance: 'useful',
      why: 'Calls must be merged, and with several threads that merge is a check-then-act.',
    },
    {
      q: 'Are there special modes?',
      answer: 'Yes. Maintenance takes a car out of service, and a fire alarm sends every car to the ground floor.',
      importance: 'useful',
      why: 'A mode changes what a car accepts and what a tick does, so modes are states.',
    },
    {
      q: 'What happens to calls waiting for a car that goes into maintenance?',
      answer: 'Another car takes them.',
      importance: 'useful',
      why: 'The hand-over must happen under the same lock as calls, or a call can be lost between two cars.',
    },
    {
      q: 'Do cars have a capacity or a weight limit?',
      answer: 'Ignore load for this round.',
      importance: 'useful',
      why: 'Without capacity, a car never refuses a stop because it is full. Load could later become part of the dispatch rule.',
    },
    {
      q: 'Do we need to keep calls across a restart?',
      answer: 'No, everything stays in memory.',
      importance: 'useful',
      why: 'The controller can keep waiting calls in a map, with no storage layer.',
    },
    {
      q: 'What color should the call buttons light up?',
      answer: 'That is not part of this design.',
      importance: 'irrelevant',
      why: 'Button lights belong to the user interface, and no class depends on them.',
    },
    {
      q: 'Which motor drives the cars?',
      answer: 'Hardware is out of scope.',
      importance: 'irrelevant',
      why: 'The design stops at "move one floor"; the motor behind it changes nothing.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Move each car one floor per tick, opening its doors at every pending stop it reaches.',
        'Serve a car’s stops in LOOK order, or first come, first served, as the building chooses.',
        'Give each hall call to one car chosen by a dispatch strategy, and merge repeated presses.',
        'Take a car out of service for maintenance, handing its waiting calls to the other cars.',
        'On a fire alarm, send every car in service to floor 0 and refuse calls until the all clear.',
      ],
      nonFunctional: [
        'Thread-safe: hall panels call the controller from many threads while it runs.',
        'Deterministic: time moves only when step() is called, so every test and demo repeats exactly.',
        'Extensible: new scheduling and dispatch rules plug in without editing the car or the controller.',
      ],
      outOfScope: ['Car capacity and weight limits.', 'Door sensors, motors and the timing of real seconds.', 'Keeping state across restarts.'],
    },
    useCases: [
      'A person on floor 6 presses UP, and the nearest car comes.',
      'A passenger in car B presses 8, and B rides there.',
      'Four people on four floors press at the same moment, and each call is given out once.',
      'A technician takes car B out of service, and car A takes over its calls.',
      'The fire alarm sends every car to the ground floor.',
    ],
    api: [
      { signature: 'Elevator(String id, int topFloor, SchedulingStrategy scheduler)', description: 'A car on floor 0, IDLE. Throws IllegalArgumentException for a top floor below 1.' },
      { signature: 'Elevator call(int floor, Direction direction)', description: 'Gives a hall call to the car the dispatch strategy chooses and returns it; a waiting call keeps its car. Throws CallRefusedException during the fire alarm.' },
      { signature: 'void requestStop(String carId, int floor)', description: 'A button inside a car. Throws CallRefusedException when that car is not in service.' },
      { signature: 'void step()', description: 'One tick for every car. A hall call ends when its car opens its doors on that floor.' },
      { signature: 'void startMaintenance(String carId)', description: 'Takes a car out of service and gives its waiting calls to the other cars. Throws IllegalStateException for a car not in service.' },
      { signature: 'void fireAlarm()', description: 'Recalls every car in service to floor 0, drops waiting calls and refuses new ones.' },
      { signature: 'void allClear()', description: 'Takes calls again and sends recalled cars to MAINTENANCE for an inspection.' },
      { signature: 'int nextStop(int currentFloor, Direction direction, List<Integer> stops)', description: "SchedulingStrategy's one method: the floor a car heads for next." },
      { signature: 'CarStatus choose(HallCall call, List<CarStatus> cars)', description: "DispatchStrategy's one method: which car answers a call." },
    ],
    entities: [
      { name: 'ElevatorController', why: 'The hub every panel calls. It owns the waiting calls and the one lock.' },
      { name: 'Elevator', why: 'One car: its floor, direction, stops and state. It moves only when stepped.' },
      { name: 'ElevatorState', why: 'An enum whose constants each say what a tick does.' },
      { name: 'SchedulingStrategy', why: 'The order a car serves its stops; LookScheduler and FirstComeFirstServed are two answers.' },
      { name: 'DispatchStrategy', why: 'Which car answers a hall call; NearestCarDispatch is the first answer.' },
      { name: 'HallCall', why: 'A floor and a direction, the key for merging repeated presses.' },
      { name: 'CarStatus', why: 'A copy of a car for the dispatcher, so it can compare cars without moving one.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'State',
        why: 'A car’s state decides what a tick does: move, open, close, stay put, or head for the ground. The states carry no data of their own, since the car holds its floor and stops, so `ElevatorState` is an enum whose constants each implement `tick`. Adding the two modes in part 3 was two new constants.',
      },
      {
        pattern: 'Strategy',
        why: 'Two rules vary independently: the order a car serves its stops (`SchedulingStrategy`, with first come, first served and LOOK) and which car answers a call (`DispatchStrategy`). Both are injected, and design checks prove neither the car nor the controller names a concrete rule.',
      },
      {
        pattern: 'Mediator',
        why: '`ElevatorController` sits between panels and cars: panels never pick a car, and cars never refer to each other. Moving the calls of a car in maintenance to another car happens in that one place.',
      },
      {
        pattern: 'Value Object',
        why: '`HallCall` and `CarStatus` are immutable [[record|records]]. The dispatcher gets copies, so it can read every car and change none.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'There is one controller per building, but tests build many buildings, and a static instance would share calls between them. `Main` creates the controller and passes it on.',
      },
      {
        pattern: 'Observer',
        why: 'Cars do not announce their arrivals; the controller checks each car right after stepping it. That keeps the order of events fixed, which a deterministic simulation needs.',
      },
      {
        pattern: 'Command',
        why: 'A hall call is plain data, a floor and a direction. It is never undone or replayed, so a record is enough.',
      },
    ],
    sequence: callSequence,
    states: carModes,
    solution,
    solutionNotes: {
      'elevator/service/ElevatorController.java:20': 'One private lock for the whole building; the comments on the fields below say what it guards.',
      'elevator/service/ElevatorController.java:24': 'Waiting calls, keyed by floor and direction: the record a second press checks before anything else.',
      'elevator/service/ElevatorController.java:44': 'The check (is the alarm on, is a car already coming) and the act (choose, give, record) all happen under one lock.',
      'elevator/service/ElevatorController.java:84': 'Calls from a car going into maintenance are given out again under the same lock, so none is lost between two cars.',
      'elevator/service/ElevatorController.java:99': 'The alarm flag, the waiting calls and every car change together, so no call slips in halfway.',
      'elevator/service/ElevatorController.java:135': 'The dispatcher runs under the lock, because its choice is only true while no other call can change the cars. It sees copies, so it cannot move a car.',
      'elevator/service/ElevatorController.java:136': 'A dispatcher’s answer is checked, like any plug-in’s.',
      'elevator/service/Elevator.java:14': 'The car is not thread-safe on purpose: the controller’s lock confines it, a technique called [[thread-confinement|thread confinement]].',
      'elevator/service/Elevator.java:62': 'One call is one tick, and the current state decides what it does, so tests control time exactly.',
      'elevator/service/Elevator.java:143': 'Whatever the scheduler, the doors open at any pending stop the car reaches.',
      'elevator/service/Elevator.java:148': 'A scheduler that picks the car’s own floor, or one outside the building, is refused instead of followed.',
      'elevator/service/ElevatorState.java:46': 'EMERGENCY is one more constant: its tick moves the car a floor toward the ground.',
      'elevator/strategy/LookScheduler.java:15': 'LOOK in three cases: the nearest stop ahead, else the nearest behind; with no direction, the nearest stop.',
      'elevator/Main.java:27': 'Four panel threads call at once. Main joins them and prints the stops sorted, so the output never depends on timing.',
    },
    demoOutput: demoOutput('elevator-system-p3'),
    concurrency: `**What is shared.** The controller's waiting calls, its alarm flag, and every car's floor, stops and state. Hall panels call \`call\` from their own threads while a simulation thread calls \`step\`, and a call is a [[check-then-act]]: is a car already coming, then choose a car, then record it.

**What guards it.** One private lock in \`ElevatorController\`, held by every public method. The cars have no locks of their own: they are confined to the controller, which only touches them while holding its lock, so choosing, recording and stepping never interleave.

**Why one lock for the building.** [[lock-granularity|Lock granularity]] is a trade-off, and here the coarse lock wins. A dispatcher reads every car to choose, so per-car locks would all have to be taken on every call, in a fixed [[lock-ordering|order]] to avoid [[deadlock]]; and a call takes microseconds while people press buttons seconds apart.

**What the tests force.** A gated dispatcher holds each call after it has chosen a car, until every thread has chosen or is waiting for the lock. Without the lock, two presses bring two cars, four calls pile onto the car that looked least busy, and a car can be given a call as it goes into maintenance.`,
    edgeCases: [
      'Two presses of the same button: one car, and one stop on it.',
      'UP on the top floor, DOWN on floor 0, or a floor outside the building: IllegalArgumentException.',
      'A car going into maintenance with waiting calls: they move to the other cars, or are dropped when no car is in service.',
      'Every car in maintenance: a hall call throws CallRefusedException.',
      'A car already in maintenance when the fire alarm sounds: it stays in maintenance.',
      'A button pressed inside a recalled car, or a car in maintenance: CallRefusedException.',
      'A scheduler that picks the car’s own floor: IllegalStateException, so a bad rule cannot stall a car.',
    ],
    testsExplained: [
      {
        test: 'two people pressing UP on floor 5 at the same moment bring one car',
        proves: 'The is-a-car-coming check and the record happen under one lock, so the second press finds the first call waiting.',
      },
      {
        test: 'four floors calling at once are shared out two per car by a fewest-stops dispatcher',
        proves: 'Each choice sees every call given out before it, so a load-based dispatcher spreads the calls instead of piling them on one car.',
      },
      {
        test: 'a car sent into maintenance while a call is being given to it hands the call to the other car',
        proves: 'Maintenance waits for the call to be recorded, then hands it on, so no car in maintenance holds a stop.',
      },
      {
        test: 'a fire alarm while a call is being given out leaves no car holding a call',
        proves: 'The alarm clears every waiting call after the one being recorded, never before it.',
      },
      {
        test: 'LOOK keeps going up for 7 and 9 before turning back for 2',
        proves: 'LOOK serves the stops ahead first; first come, first served would go 7, 2, 9.',
      },
      {
        test: 'whatever the scheduler, the doors open at a stop the car reaches on its way',
        proves: 'Stopping at a pending floor is the car’s rule, so every scheduler gets it.',
      },
      {
        test: 'ElevatorController depends only on the DispatchStrategy interface, never on a concrete dispatcher',
        proves: 'An ArchUnit rule proves the controller never names NearestCarDispatch, so new rules plug in without edits.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if the building wants SCAN, which sweeps to the end of the shaft before turning back?',
        change:
          'Add `ScanScheduler`, another `SchedulingStrategy` that heads for the top or bottom floor when nothing is left ahead, which is [[scan-scheduling|SCAN]]. `Elevator` does not change, because it only asks its scheduler where to head, and `Main` passes the new rule to each car. The demo’s extra car shows the sweep: with stops 8 and 2 pressed at floor 6, it rides on to floor 9 before turning back.',
        before: pickFiles(solution, ['elevator/Main.java']),
        after: unitFiles(`${EXT}/ext-scan`, { only: ['ScanScheduler.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if the building switches to a fewest-stops dispatcher for the morning rush, while it runs?',
        change:
          'Add `FewestStopsDispatch`, and give the controller `useDispatch(DispatchStrategy)`. The dispatch field stops being final, so it joins the state the lock guards: the switch takes the lock, and a call that is already choosing finishes with the old rule. Nothing else changes.',
        before: pickFiles(solution, ['ElevatorController.java', 'elevator/Main.java']),
        after: unitFiles(`${EXT}/ext-rush-hour`, { only: ['FewestStopsDispatch.java', 'ElevatorController.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'step, with C cars, S stops per car and W waiting calls', time: 'O(C × (S + W)): each scheduler scans its stops, and each opening scans the waiting calls', space: 'O(S) for each car’s copy of its stops' },
      { operation: 'call', time: 'O(C): copy every car’s status, then the dispatcher scans the copies', space: 'O(C) for the copies' },
      { operation: 'startMaintenance', time: 'O(W × C): each handed-over call is dispatched again', space: 'O(W)' },
    ],
    mistakes: [
      'Checking for a waiting call outside the lock and recording it inside: two presses still bring two cars.',
      'Running the simulation in real time with Thread.sleep, which makes tests slow and flaky; a step method makes them exact.',
      'Putting dispatching, scheduling and every car’s movement in one controller class. Each rule belongs in its own strategy.',
      'Giving the dispatcher the live Elevator objects. It could move a car by mistake; give it copies.',
      'A lock per car, taken one after another while choosing: it risks deadlock and still is not atomic across cars.',
      'Forgetting the waiting calls of a car that goes into maintenance, so those people wait forever.',
    ],
    levelSignals: [
      { level: 'entry', signals: ['One car moves floor by floor and stops at the requested floors.', 'Floors and directions are checked, with clear exceptions.'] },
      { level: 'mid', signals: ['Scheduling and dispatch sit behind interfaces, with LOOK as the usual rule.', 'Time is a step method, so every test is deterministic.'] },
      {
        level: 'senior',
        signals: [
          'Names the check-then-act in a hall call, guards the controller with one lock, and explains why per-car locks are worse.',
          'Designs the modes so calls are handed over or dropped on purpose, never lost.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two people press UP on floor 5 at the same moment. How many cars come?',
      a: 'One. Both presses take the controller’s lock in turn: the first finds no car coming, chooses one and records it, and the second finds the call waiting and gets the same car. Without the lock, both could choose before either recorded, and two cars would come.',
    },
    {
      q: 'How would you add SCAN?',
      a: 'Write a `ScanScheduler` that heads for the end of the shaft when nothing is left ahead, and pass it to the cars. The car only asks its scheduler where to go, so nothing else changes.',
    },
    {
      q: 'Why is time a step method instead of real seconds?',
      a: 'Steps make every run identical, so a test can say exactly where a car is after five ticks. A real clock would make the tests slow and flaky, and the results would depend on the machine.',
    },
    {
      q: 'How would you choose a car in a busy building?',
      a: 'Swap the dispatch strategy: fewest stops, or a cost that adds distance to stops and prefers cars already heading toward the call. The controller stays the same, and the strategy can even change while it runs, under the lock.',
    },
    {
      q: 'Why not a lock per car?',
      a: 'Choosing a car reads every car, so a call would have to take every car’s lock, in a fixed order, and stepping would too. One lock is simpler, and each call is short.',
    },
    {
      q: 'What happens to passengers inside a car that goes into maintenance?',
      a: 'In this model the car stops where it is and drops its stops, which assumes the technician takes over an empty car. A real system would add a draining state that takes no new calls but finishes its stops before maintenance starts.',
    },
    {
      q: 'Where is the Mediator in this design?',
      a: 'Panels never choose cars, and cars never talk to each other; the controller decides who serves what and moves calls between cars. If cars referred to each other directly, every new rule would touch every car.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Cars move a floor per tick, stop at pending floors and serve in LOOK or first-come order; the modes behave as described.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the whole of a hall call, the maintenance hand-over and the alarm, and the cars are confined to it.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Scheduling and dispatch rules sit behind injected interfaces.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'State for what a tick does, Strategy for both rules and Mediator for the controller, each with a reason.', weight: 10, lessonId: 'choosing-patterns' },
    { area: 'responsibilities', item: 'The car moves, the scheduler orders stops, the dispatcher chooses cars, and the controller coordinates.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad floors, impossible buttons and refused calls fail fast with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Deterministic tests drive time with step(), and racing tests hold threads in place to prove the lock.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
