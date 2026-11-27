import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/parking-lot';

/** The parking lot's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'lot',
      name: 'ParkingLot',
      kind: 'class',
      x: 58,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'floors', type: 'List<ParkingFloor>', isFinal: true, since: 1 },
        { visibility: '-', name: 'allocator', type: 'SpotAllocator', isFinal: true, since: 1 },
        { visibility: '-', name: 'fees', type: 'FeeStrategy', isFinal: true, since: 1 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'ticketById', type: 'Map<String, Ticket>', isFinal: true },
        { visibility: '-', name: 'ticketBySpotId', type: 'Map<String, Ticket>', isFinal: true },
        { visibility: '-', name: 'platesInside', type: 'Set<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'park', params: 'vehicle: Vehicle', returns: 'Ticket' },
        { visibility: '+', name: 'unpark', params: 'ticketId: String', returns: 'Receipt' },
        { visibility: '+', name: 'freeSpotCount', params: '', returns: 'int' },
        { visibility: '+', name: 'freeSpotCount', params: 'size: SpotSize', returns: 'int', since: 1 },
      ],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'ticket', type: 'Ticket', isFinal: true },
        { visibility: '-', name: 'exitTime', type: 'Instant', isFinal: true },
        { visibility: '-', name: 'feeCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'ticket',
      name: 'Ticket',
      kind: 'record',
      x: 2,
      y: 28,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'vehicle', type: 'Vehicle', isFinal: true },
        { visibility: '-', name: 'spotId', type: 'String', isFinal: true },
        { visibility: '-', name: 'entryTime', type: 'Instant', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'vehicle',
      name: 'Vehicle',
      kind: 'record',
      x: 2,
      y: 56,
      fields: [
        { visibility: '-', name: 'plate', type: 'String', isFinal: true },
        { visibility: '-', name: 'type', type: 'VehicleType', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'vtype',
      name: 'VehicleType',
      kind: 'enum',
      x: 2,
      y: 78,
      constants: ['MOTORCYCLE', 'CAR', 'TRUCK'],
      fields: [{ visibility: '-', name: 'smallestSpot', type: 'SpotSize', isFinal: true, since: 1 }],
      methods: [{ visibility: '+', name: 'fits', params: 'size: SpotSize', returns: 'boolean', since: 1 }],
    },
    {
      id: 'floor',
      name: 'ParkingFloor',
      kind: 'record',
      x: 58,
      y: 50,
      fields: [
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'spots', type: 'List<ParkingSpot>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'of', params: 'number, sizes', returns: 'ParkingFloor', isStatic: true }],
    },
    {
      id: 'spot',
      name: 'ParkingSpot',
      kind: 'record',
      x: 58,
      y: 78,
      fields: [
        { visibility: '-', name: 'floor', type: 'int', isFinal: true },
        { visibility: '-', name: 'number', type: 'int', isFinal: true },
        { visibility: '-', name: 'size', type: 'SpotSize', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'id', params: '', returns: 'String' }],
    },
    {
      id: 'size',
      name: 'SpotSize',
      kind: 'enum',
      x: 58,
      y: 108,
      constants: ['SMALL', 'COMPACT', 'LARGE'],
      fields: [],
      methods: [],
    },
    {
      id: 'allocator',
      name: 'SpotAllocator',
      kind: 'interface',
      x: 130,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'findSpot', params: 'vehicle, freeSpots', returns: 'Optional<ParkingSpot>', isAbstract: true }],
    },
    {
      id: 'bestfit',
      name: 'BestFitAllocator',
      kind: 'class',
      x: 130,
      y: 19,
      fields: [{ visibility: '-', name: 'BEST_FIRST', type: 'Comparator<ParkingSpot>', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'findSpot', params: 'vehicle, freeSpots', returns: 'Optional<ParkingSpot>' }],
    },
    {
      id: 'fee',
      name: 'FeeStrategy',
      kind: 'interface',
      x: 130,
      y: 36,
      fields: [],
      methods: [{ visibility: '+', name: 'feeCents', params: 'ticket, exitTime', returns: 'long', isAbstract: true }],
    },
    {
      id: 'hourly',
      name: 'HourlyFeeStrategy',
      kind: 'class',
      x: 130,
      y: 53,
      fields: [{ visibility: '-', name: 'rates', type: 'Map<VehicleType, Long>', isFinal: true }],
      methods: [{ visibility: '+', name: 'feeCents', params: 'ticket, exitTime', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-tickets', from: 'lot', to: 'ticket', kind: 'association', navigable: true, label: 'ticketById', toMultiplicity: '0..*', field: 'ticketById' },
    { id: 'r-creates', from: 'lot', to: 'receipt', kind: 'dependency', label: 'creates' },
    { id: 'r-closes', from: 'receipt', to: 'ticket', kind: 'association', navigable: true, toMultiplicity: '1', field: 'ticket' },
    { id: 'r-vehicle', from: 'ticket', to: 'vehicle', kind: 'association', navigable: true, toMultiplicity: '1', field: 'vehicle' },
    { id: 'r-type', from: 'vehicle', to: 'vtype', kind: 'association', navigable: true, toMultiplicity: '1', field: 'type' },
    { id: 'r-floors', from: 'lot', to: 'floor', kind: 'composition', label: 'floors', toMultiplicity: '1..*', field: 'floors' },
    { id: 'r-spots', from: 'floor', to: 'spot', kind: 'composition', label: 'spots', toMultiplicity: '1..*', field: 'spots' },
    { id: 'r-size', from: 'spot', to: 'size', kind: 'association', navigable: true, toMultiplicity: '1', field: 'size' },
    { id: 'r-fits', from: 'vtype', to: 'size', kind: 'dependency', label: 'fits', fromSide: 'bottom', toSide: 'left' },
    { id: 'r-allocator', from: 'lot', to: 'allocator', kind: 'association', navigable: true, label: 'allocator', toMultiplicity: '1', field: 'allocator' },
    { id: 'r-fees', from: 'lot', to: 'fee', kind: 'association', navigable: true, label: 'fees', toMultiplicity: '1', field: 'fees', fromSide: 'right', toSide: 'left' },
    { id: 'r-bestfit', from: 'bestfit', to: 'allocator', kind: 'realization' },
    { id: 'r-hourly', from: 'hourly', to: 'fee', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: one floor. ParkingLot hands out tickets and prices each stay itself.',
      add: ['lot', 'receipt', 'ticket', 'vehicle', 'vtype', 'r-tickets', 'r-creates', 'r-closes', 'r-vehicle', 'r-type'],
      focus: ['lot'],
    },
    {
      caption: 'Part 2: floors and spot sizes arrive, and choosing a spot and pricing a stay move behind two interfaces.',
      add: ['floor', 'spot', 'size', 'allocator', 'bestfit', 'fee', 'hourly', 'r-floors', 'r-spots', 'r-size', 'r-fits', 'r-allocator', 'r-fees', 'r-bestfit', 'r-hourly'],
      focus: ['allocator', 'fee'],
    },
    {
      caption: 'Part 3: no new classes. One private lock in ParkingLot guards its records for every gate.',
      add: [],
      focus: ['lot'],
    },
  ],
};

/** Parking one car, as the final solution runs it. */
const parkSequence: SequenceSpec = {
  participants: [
    { id: 'gate', label: 'north gate', kind: 'actor' },
    { id: 'lot', label: 'lot: ParkingLot' },
    { id: 'allocator', label: 'allocator: BestFitAllocator' },
    { id: 'clock', label: 'clock: Clock' },
    { id: 'ticket', label: 'ticket: Ticket' },
  ],
  messages: [
    {
      from: 'gate',
      to: 'lot',
      label: 'park(car)',
      kind: 'sync',
      caption: "A gate thread calls park with the car at its barrier. The lot takes its one lock first, so a second gate that calls now waits right here.",
    },
    {
      from: 'lot',
      to: 'allocator',
      label: 'findSpot(car, freeSpots)',
      kind: 'sync',
      caption: 'Inside the lock, the lot checks that the plate is not already inside, lists every free spot and hands the list to its allocator.',
    },
    {
      from: 'allocator',
      to: 'lot',
      label: 'spot 1-2',
      kind: 'return',
      caption: 'BestFitAllocator answers with the smallest free spot a car fits: compact spot 1-2. The lot checks that 1-2 really was in the free list.',
    },
    { from: 'lot', to: 'clock', label: 'instant()', kind: 'sync', caption: 'The lot reads the entry time from the injected clock, never from the system time.' },
    { from: 'clock', to: 'lot', label: '09:00', kind: 'return', caption: 'In the tests and the demo, a ManualClock decides what time it is.' },
    {
      from: 'lot',
      to: 'ticket',
      label: 'new Ticket("T1", car, "1-2", 09:00)',
      kind: 'create',
      caption: 'The lot creates the ticket and records it in its three maps, still inside the lock, so choosing and claiming happen as one step.',
    },
    {
      from: 'lot',
      to: 'gate',
      label: 'T1',
      kind: 'return',
      caption: 'The lot releases the lock and hands back the ticket. Only now can the waiting gate choose, and it finds 1-2 taken.',
    },
  ],
};

const parts = [
  problemPart('parking-lot', 1, diagram, {
    requirement: 'Part 1: one floor of numbered spots. Park a vehicle, give it a ticket, and charge by the hour when it leaves.',
    brief: `Build \`ParkingLot\` in \`parkinglot.service\` for a lot with a single floor. \`Vehicle\`, \`Ticket\`, \`Receipt\`, the three exceptions and \`ManualClock\` are given; the tests call:

- \`new ParkingLot(int spotCount, long centsPerHour, Clock clock)\`. Spot ids are \`"1-1"\`, \`"1-2"\` and so on: floor 1, then the spot number. Throw \`IllegalArgumentException\` for fewer than one spot or a negative rate.
- \`Ticket park(Vehicle vehicle)\` gives the vehicle the free spot with the lowest number. Ticket ids are \`"T1"\`, \`"T2"\` and so on, never reused, and the entry time comes from the clock. Any vehicle fits any spot for now.
- \`Receipt unpark(String ticketId)\` frees the spot and returns the exit time and the fee. Each started hour costs \`centsPerHour\`, with a one-hour minimum: at 200 cents an hour, 2 hours 30 minutes costs 600 and 10 minutes costs 200.
- \`int freeSpotCount()\` says how many spots are free.

Throw \`VehicleAlreadyParkedException\` when a vehicle with the same plate is inside, \`NoSpotAvailableException\` when every spot is taken, and \`TicketNotFoundException\` for an unknown ticket id or one already used. A refused call changes nothing.`,
    hints: [
      'Three facts must stay in step: which ticket holds each spot, which tickets are still active, and which plates are inside. A map or set for each answers its question in one lookup.',
      'For the fee, count whole hours with `Duration.toHours()`, add one if any part of an hour is left over, then charge at least one hour.',
      'Run every check that can fail (the plate, then a free spot) before you change any map, so a refused car leaves no trace. A counter field makes the ticket ids: `"T" + nextTicketNumber++`.',
    ],
    solutionNotes:
      'One floor needs no spot class yet: a list of spot ids in order, plus a map from spot id to ticket, finds the lowest free spot in one scan. Every check runs before any change, so a refused vehicle leaves the lot exactly as it was. The fee rule lives in one private method, which part 2 lifts into its own class.',
    openFirst: 'parkinglot/service/ParkingLot.java',
  }),
  problemPart('parking-lot', 2, diagram, {
    requirement: 'Part 2: the lot now has several floors and three spot sizes, and each vehicle type pays its own hourly rate.',
    brief: `Two rules will keep changing, so each gets an interface (given): \`SpotAllocator\` chooses a spot and \`FeeStrategy\` prices a stay. \`SpotSize\`, \`ParkingSpot\` and \`ParkingFloor\` are given too, and \`ParkingFloor.of(2, COMPACT, LARGE)\` builds floor 2 with spots \`"2-1"\` and \`"2-2"\`.

- Replace the constructor with \`ParkingLot(List<ParkingFloor> floors, SpotAllocator allocator, FeeStrategy fees, Clock clock)\`. Throw \`IllegalArgumentException\` for no floors or a floor number listed twice. The single hourly rate goes away.
- Sizes: a motorcycle fits any spot, a car fits \`COMPACT\` or \`LARGE\`, and a truck fits only \`LARGE\`.
- \`park\` passes the allocator every free spot, floor by floor, and claims the spot it returns. An empty answer means \`NoSpotAvailableException\`, and a spot that was not in the list means \`IllegalStateException\`.
- \`BestFitAllocator\` uses [[best-fit|best fit]]: the smallest free spot the vehicle fits, then the lowest floor, then the lowest spot number.
- \`HourlyFeeStrategy(Map<VehicleType, Long> centsPerHour)\` charges each started hour at the vehicle type's rate, with a one-hour minimum. Throw \`IllegalArgumentException\` for a missing or negative rate, or an exit before the entry.
- \`unpark\` asks the fee strategy for the fee. Add \`int freeSpotCount(SpotSize size)\`.

A design check makes sure \`ParkingLot\` names only the two interfaces, never \`BestFitAllocator\` or \`HourlyFeeStrategy\`; \`Main\` chooses them. The part 1 rules still hold.`,
    hints: [
      'Give each `VehicleType` the smallest spot size it fits. Because `SpotSize` lists the sizes from smallest to largest, `size.compareTo(smallestSpot) >= 0` is the whole fit rule.',
      'Best fit is one comparator: by size, then floor, then spot number. Keep the free spots that fit the vehicle and take the minimum.',
      'Build the free list from the floors, call `allocator.findSpot(vehicle, free)`, and check `free.contains(spot)` before you claim it. In `unpark`, the fee is `fees.feeCents(ticket, exit)`.',
    ],
    solutionNotes:
      'The two rules that change, choosing a spot and pricing a stay, moved out of `ParkingLot` into `BestFitAllocator` and `HourlyFeeStrategy`, injected through the constructor. The lot still owns the one thing that never varies: who is parked where. `VehicleType` carries the fit rule itself, so no class needs a switch on the vehicle type.',
    openFirst: 'parkinglot/service/ParkingLot.java',
  }),
  problemPart('parking-lot', 3, diagram, {
    requirement: 'Part 3: four entry gates now call the lot at the same time, and no spot may ever go to two vehicles.',
    brief: `Each gate runs on its own thread, and all of them share one \`ParkingLot\`. Make every public method of \`ParkingLot\` safe to call from several threads at once:

- No spot is ever given to two vehicles, and no plate ever holds two tickets.
- When more cars arrive than there are free spots, exactly as many park as there are spots, and the rest get \`NoSpotAvailableException\`.
- \`unpark\`, \`freeSpotCount()\` and \`freeSpotCount(size)\` always see the lot in a consistent state.

The racing tests hold each gate inside \`SpotAllocator.findSpot\`, after it has chosen, until every gate has chosen or is waiting for a lock. Without a guard, two gates choose the same free spot and then both claim it. The public methods stay the same, and the part 2 tests still apply.`,
    hints: [
      'Parking is a [[check-then-act]]: list the free spots, choose one, claim it. Ask which of those steps another gate could run in between.',
      'Guard all of the lot\'s records with one lock, and hold it from the plate check to the last map update in `park`. Read the counts under the same lock.',
      'A `private final Object lock` with `synchronized (lock)` blocks in `park`, `unpark` and both counts is enough. The fee strategy touches no shared state, so call it after the lock is released.',
    ],
    solutionNotes:
      'One private lock guards the three maps and the ticket counter, and `park` holds it across choosing and claiming, so the check-then-act becomes one atomic step. `unpark` frees the spot under the lock and prices the stay after releasing it. One lock is the right size: a park takes microseconds, and best fit compares spots on every floor.',
    openFirst: 'parkinglot/service/ParkingLot.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'parking-lot',
  number: 2,
  title: 'Parking lot',
  tier: 1,
  flagship: true,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design a parking lot. Vehicles drive in, get a spot and a ticket, and pay when they leave.',
  askTheInterviewer: [
    {
      q: 'What kinds of vehicles and spots are there, and which vehicle fits which spot?',
      answer: 'Motorcycles, cars and trucks, and small, compact and large spots. A vehicle fits a spot of its own size or bigger, so a motorcycle fits anywhere and a truck needs a large spot.',
      importance: 'mustAsk',
      why: 'This fixes two [[enum|enums]], `VehicleType` and `SpotSize`, and the fit rule between them. Get it wrong and every allocation test fails.',
    },
    {
      q: 'How is parking charged?',
      answer: 'By the started hour, at a rate that depends on the vehicle type. Every stay pays for at least one hour.',
      importance: 'mustAsk',
      why: 'It decides the fee rule, keeps money in `long` cents, and calls for an injected [[clock]] so tests can control time.',
    },
    {
      q: 'How many entrances are there, and do they work at the same time?',
      answer: 'Several entry gates, all letting cars in at once.',
      importance: 'mustAsk',
      why: "Several gates make the lot's records [[shared-mutable-state|shared mutable state]]. Skip this question and you can design a lot that hands one spot to two cars.",
    },
    {
      q: 'When several spots fit, which one should a vehicle get?',
      answer: 'Keep big spots for big vehicles: the smallest spot that fits, then the lowest floor. The owner may change this rule later.',
      importance: 'mustAsk',
      why: 'This is the allocation rule, and "may change" marks it as a [[variation-point|variation point]] that belongs behind an interface.',
    },
    {
      q: 'What should happen when no spot fits?',
      answer: 'Turn the vehicle away at the gate with a clear message.',
      importance: 'useful',
      why: 'It calls for a domain exception such as `NoSpotAvailableException`, not a null ticket that a gate might forget to check.',
    },
    {
      q: 'Does the driver get a ticket, and pay on the way out?',
      answer: 'Yes: a ticket on entry with the spot and the time, and a receipt with the fee on exit.',
      importance: 'useful',
      why: 'It gives you two [[value-object|value objects]], `Ticket` and `Receipt`, and shows that the fee is worked out at exit from the entry time.',
    },
    {
      q: 'Can the same car be parked twice?',
      answer: 'No. One plate holds one ticket at a time.',
      importance: 'useful',
      why: 'It is a lot-wide [[invariant]]. With several gates, it must be checked under the same lock as the spot claim.',
    },
    {
      q: 'Will the fee rules change?',
      answer: "Yes, often. Weekend rates and monthly passes are already on the owner's list.",
      importance: 'useful',
      why: 'It confirms that pricing changes on its own schedule, so a `FeeStrategy` interface earns its place.',
    },
    {
      q: 'Roughly how many cars come through at the busiest time?',
      answer: 'A few hundred an hour.',
      importance: 'useful',
      why: 'It tells you that one lock for the whole lot is plenty: a park call takes microseconds, and cars arrive seconds apart.',
    },
    {
      q: 'Do tickets need to survive a restart?',
      answer: 'No. Keep everything in memory for this round.',
      importance: 'useful',
      why: 'It takes storage out of the round, so the lot can keep its records in maps instead of a repository.',
    },
    {
      q: 'Should drivers be able to reserve a spot in advance?',
      answer: 'Not today.',
      importance: 'useful',
      why: 'Reservations would add holds that expire and a booking flow. Ruling them out keeps the round to parking and paying.',
    },
    {
      q: 'What brand of barrier arm will the gates use?',
      answer: 'That is hardware. Your design ends at the call the gate makes.',
      importance: 'irrelevant',
      why: "The classes you design stop at the lot's public methods, and no barrier model changes them.",
    },
    {
      q: 'What color should the tickets be?',
      answer: 'Any color you like.',
      importance: 'irrelevant',
      why: 'Printing is presentation. Nothing in the model depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Park a vehicle in a free spot that fits it, and give the driver a ticket with the spot and the entry time.',
        "Free the spot when the vehicle leaves, and charge each started hour at its vehicle type's rate, with a one-hour minimum.",
        'Turn away a vehicle when no fitting spot is free, and refuse a plate that is already inside.',
        'Report how many spots are free, in total and by size.',
        'Let several entry gates park cars at the same time without ever giving one spot to two vehicles.',
      ],
      nonFunctional: [
        'Extensible: new fee rules and new ways of choosing a spot plug in without editing `ParkingLot`.',
        'Thread-safe: every public method of `ParkingLot` can be called from several gate threads at once.',
        'In-memory storage only, with time from an injected `Clock`, so tests and demos repeat exactly.',
      ],
      outOfScope: [
        "Taking payment: the lot works out the fee, and collecting it is another system's job.",
        'Reservations, monthly billing and running several lots in one city.',
        'Keeping tickets across restarts, and the gate hardware itself.',
      ],
    },
    useCases: [
      'A driver pulls up at a gate, the lot picks a spot that fits, and the gate prints a ticket.',
      'A driver leaves, the lot frees the spot, and the gate shows the fee on a receipt.',
      'The sign at the entrance asks how many spots of each size are free.',
      'Four gates let cars in at the same moment, and every car gets its own spot.',
    ],
    api: [
      {
        signature: 'ParkingLot(List<ParkingFloor> floors, SpotAllocator allocator, FeeStrategy fees, Clock clock)',
        description: 'Builds the lot from its floors and the two rules. Throws IllegalArgumentException for no floors or a floor listed twice, and NullPointerException for a missing collaborator.',
      },
      {
        signature: 'Ticket park(Vehicle vehicle)',
        description: 'Gives the vehicle the spot its allocator chooses and returns the ticket. Throws VehicleAlreadyParkedException or NoSpotAvailableException, and is safe to call from any gate.',
      },
      {
        signature: 'Receipt unpark(String ticketId)',
        description: 'Frees the spot and returns the receipt, priced by the fee strategy. Throws TicketNotFoundException for an unknown or used ticket.',
      },
      {
        signature: 'int freeSpotCount(SpotSize size)',
        description: 'How many spots of one size are free on every floor. The overload with no argument counts every free spot.',
      },
      {
        signature: 'Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots)',
        description: "SpotAllocator's one method: picks one of the free spots for the vehicle, or returns empty when none fits.",
      },
      {
        signature: 'long feeCents(Ticket ticket, Instant exitTime)',
        description: "FeeStrategy's one method: the price of one stay, in cents.",
      },
    ],
    entities: [
      { name: 'ParkingLot', why: 'The service every gate calls. It owns who is parked where, and one lock guards it.' },
      { name: 'ParkingFloor', why: "A floor's fixed layout; its static factory method numbers the spots." },
      { name: 'ParkingSpot', why: 'An immutable record of floor, number and size. Who is in it is the lot\'s business, not the spot\'s.' },
      { name: 'Vehicle', why: 'A plate and a type, as read at the gate.' },
      { name: 'VehicleType', why: 'An enum that knows the smallest spot each kind of vehicle fits.' },
      { name: 'SpotSize', why: 'An enum ordered from smallest to largest, which turns the fit rule into one comparison.' },
      { name: 'Ticket', why: 'Who parked where, and since when. The fee is worked out from it at exit.' },
      { name: 'Receipt', why: 'The exit time and the fee in cents, pointing back to its ticket.' },
      { name: 'SpotAllocator', why: 'The variation point for choosing a spot; BestFitAllocator is the rule today.' },
      { name: 'FeeStrategy', why: 'The variation point for pricing; HourlyFeeStrategy is the rule today.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Two rules vary independently: how a spot is chosen and how a stay is priced. Each sits behind a one-method interface, `SpotAllocator` and `FeeStrategy`, injected into `ParkingLot`, so a new rule is a new class and the lot never changes.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`ParkingFloor.of(2, COMPACT, LARGE)` says what it builds and numbers the spots in one place, so no caller can number them wrong.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The lot receives its allocator, fee strategy and clock through its constructor, and `Main` is the [[composition-root|composition root]] that chooses them. The tests pass a manual clock and a gated allocator the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Vehicle`, `ParkingSpot`, `Ticket` and `Receipt` are immutable [[record|records]], so gate threads can share them without any lock.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'There is one lot today, but a static instance would let every test share one lot and its tickets, and each part 3 test needs a fresh lot with its own gated allocator. Create one `ParkingLot` in `Main` and inject it; a second lot later is one more `new`.',
      },
      {
        pattern: 'Factory Method',
        why: 'No subclass needs to decide what gets created. The floor layout is data, so a static factory builds spots from a list of sizes, and vehicles differ only by an enum value.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a park or an exit. The display board extension adds it: the lot tells its listeners how many spots are free after each change.',
      },
      {
        pattern: 'Repository',
        why: 'Tickets live only as long as the lot, in three maps that change together under one lock. If other services had to store or search tickets, a `TicketRepository` would be the next step.',
      },
    ],
    sequence: parkSequence,
    solution,
    solutionNotes: {
      'parkinglot/service/ParkingLot.java:29': 'A private lock object, not `this`, so no code outside the lot can take it and stall the gates.',
      'parkinglot/service/ParkingLot.java:35': 'The three records change together, so one lock guards all three. With a lock per map, a gate could see a ticket in one map and not yet in the next.',
      'parkinglot/service/ParkingLot.java:52': 'The whole check-then-act sits in one synchronized block: the plate check, the choice and the claim.',
      'parkinglot/service/ParkingLot.java:56': "The allocator runs inside the lock, because its choice stays true only while no other gate can claim a spot.",
      'parkinglot/service/ParkingLot.java:57': 'The ticket counter is guarded by the same lock, so two gates never print the same ticket id.',
      'parkinglot/service/ParkingLot.java:78': 'Pricing happens after the lock is released. The fee strategy reads only the ticket and the clock, so a slow rule never holds up a gate.',
      'parkinglot/service/ParkingLot.java:101': "The lot checks the allocator's answer. A buggy rule can fail a park, but it can never put two cars in one spot.",
      'parkinglot/model/VehicleType.java:17': 'SpotSize lists the sizes from smallest to largest, so the whole fit rule is one comparison.',
      'parkinglot/strategy/BestFitAllocator.java:12': 'Best fit is one comparator: size first, then floor and spot number as [[tie-breaker|tie-breakers]].',
      'parkinglot/strategy/HourlyFeeStrategy.java:13': 'An EnumMap keyed by vehicle type and filled in the constructor, so a caller who changes their own map later cannot change the prices.',
      'parkinglot/strategy/HourlyFeeStrategy.java:40': 'Any part of an hour counts as a started hour; Math.max three lines down adds the one-hour minimum.',
      'parkinglot/model/ParkingFloor.java:28': 'A [[static-factory-method|static factory method]]: the floor numbers its own spots, so ids such as 2-1 are built in one place.',
      'parkinglot/Main.java:42': 'Main is the composition root, the only place that names BestFitAllocator and HourlyFeeStrategy.',
      'parkinglot/Main.java:77': 'invokeAll returns only when every gate has finished, so the summary line never depends on timing.',
    },
    demoOutput: demoOutput('parking-lot-p3'),
    concurrency: `**What is shared.** The lot's three records (tickets by id, tickets by spot and plates inside) and its ticket counter. Every gate thread reads and changes them, and one \`park\` is a [[check-then-act]]: list the free spots, choose one, claim it. Two gates that both list before either claims will choose the same spot, and that is the [[race-condition|race]] the part 3 tests force.

**What guards it.** One private lock object inside \`ParkingLot\`. The \`park\` method holds it from the plate check to the last map update, so choosing and claiming are one atomic step, and \`unpark\` and both counts take the same lock. The fee strategy runs after \`unpark\` releases it, because pricing reads only the ticket and the clock.

**Why one lock for the whole lot.** [[lock-granularity|Lock granularity]] trades simplicity against gates working in parallel. A park takes microseconds while a car takes seconds to reach the barrier, so four busy gates almost never wait. A lock per floor would fight best fit, which compares spots on every floor, and the one-plate rule, which spans the lot; a lock per size fails too, since a car can take a compact or a large spot and would need two locks taken in a fixed [[lock-ordering|order]].

**When to split it.** Only when measurements show gates waiting, for example in a lot with hundreds of gates. Then you could claim spots with [[compare-and-set]] on a flag per spot and retry when you lose, or [[lock-striping|stripe]] the lock by floor; both are far more code to get right.`,
    edgeCases: [
      'A truck arrives when only small and compact spots are free: NoSpotAvailableException, and nothing changes.',
      'The same plate pulls up at two gates at once: one ticket, and the other gate gets VehicleAlreadyParkedException.',
      'A ticket is used twice, or an id was never issued: TicketNotFoundException.',
      'A ten-minute stay pays one full hour, exactly 60 minutes pays one hour, and 61 minutes pays two.',
      'An allocator returns a spot that is not free: IllegalStateException, so a buggy rule cannot double-book.',
      'No floors, a floor listed twice, or a missing or negative rate: IllegalArgumentException when the lot or the fee rule is built.',
      'An exit time before the entry time: IllegalArgumentException from HourlyFeeStrategy.',
    ],
    testsExplained: [
      {
        test: 'two gates race for the last free spot: one car parks and the other is turned away',
        proves: 'Choosing and claiming are one atomic step. The test holds both gates after they choose, so only a lock around the whole of park lets the second gate see the spot taken.',
      },
      {
        test: 'four gates park four cars at the same moment, and every car gets its own spot',
        proves: 'No spot and no ticket id is handed out twice, even when every gate chooses at the same moment.',
      },
      {
        test: 'the same car pulling up at two gates at once gets exactly one ticket',
        proves: 'The one-plate rule is checked under the same lock as the claim. Guarding only the spots would let a twin plate park twice.',
      },
      {
        test: 'a car takes a compact spot on floor 2 before a large spot on floor 1',
        proves: 'Best fit puts size before floor, so large spots stay free for trucks.',
      },
      {
        test: 'a truck is turned away when every large spot is taken, even with smaller spots free',
        proves: 'The fit rule refuses spots that are too small, and a refusal changes nothing.',
      },
      {
        test: "the lot rejects an allocator's choice that is not a free spot",
        proves: "The lot checks a plug-in's answer instead of trusting it.",
      },
      {
        test: 'ParkingLot depends only on the strategy interfaces, never on a concrete strategy',
        proves: 'An ArchUnit rule shows the lot never names BestFitAllocator or HourlyFeeStrategy, so new rules plug in without editing it.',
      },
      {
        test: 'a stay of two and a half hours is charged three hours',
        proves: 'Every started hour counts, at the rate of the vehicle type.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if monthly pass holders park for free?',
        change:
          'Add one class, `MonthlyPassFeeStrategy`, that implements `FeeStrategy`: it answers 0 for a plate with a pass and hands every other ticket to the rule it wraps. Wrapping an object of the same interface to add behavior is the [[decorator-pattern|Decorator pattern]]. `Main` builds the pass rule around the hourly one, and `ParkingLot` does not change, which is the [[open-closed-principle|Open/Closed Principle]] at work.',
        before: pickFiles(solution, ['parkinglot/Main.java']),
        after: unitFiles(`${EXT}/ext-monthly-pass`, { only: ['MonthlyPassFeeStrategy.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if the owner wants the lowest floor filled first, so the top floor can close at night?',
        change:
          'Write `LowestFloorAllocator`, another `SpotAllocator` whose comparator puts the floor before the size, and pass it to the lot in `Main`. Nothing else changes, and the part 3 tests still pass, because the lock lives in the lot and not in the rule. In the demo, the third car now takes floor 1\'s large spot instead of floor 2\'s compact one.',
        before: pickFiles(solution, ['parkinglot/Main.java']),
        after: unitFiles(`${EXT}/ext-lowest-floor`, { only: ['LowestFloorAllocator.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a sign at the entrance shows the free spots of each size, updated after every park and exit?',
        change:
          'This is the [[observer-pattern|Observer pattern]]: `ParkingLot` keeps a list of `OccupancyListener` objects and tells them after each change, and `DisplayBoard` is one listener. The lot takes a [[snapshot]] of the counts inside its lock but calls the listeners after releasing it, so a slow sign never holds up a gate. Two gates can then deliver their updates in either order, so each `FreeSpots` carries a [[version-number|version number]] and the board keeps the newest.',
        before: pickFiles(solution, ['parkinglot/service/ParkingLot.java', 'parkinglot/Main.java']),
        after: unitFiles(`${EXT}/ext-display-board`, { only: ['OccupancyListener.java', 'FreeSpots.java', 'DisplayBoard.java', 'ParkingLot.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'park, with S spots in the lot', time: 'O(S): list the free spots, then the allocator scans them', space: 'O(S) for the list of free spots' },
      { operation: 'unpark', time: 'O(1) on average: three hash map removals', space: 'O(1)' },
      { operation: 'freeSpotCount(size)', time: 'O(S)', space: 'O(S)' },
      { operation: 'freeSpotCount()', time: 'O(1)', space: 'O(1)' },
    ],
    mistakes: [
      'Locking only the claim, such as a synchronized `occupy()` on the spot, while choosing outside the lock. Two gates still choose the same spot, and one of them then fails or overwrites the other.',
      'Swapping `HashMap` for `ConcurrentHashMap` and calling the lot thread-safe. Each map is safe on its own, but "is it free? then take it" spans several calls and several maps.',
      'Making `ParkingLot` a Singleton. Every test then shares one lot and its tickets, and a second lot means rewriting every caller.',
      '`Car`, `Motorcycle` and `Truck` subclasses that differ only in size. An enum that knows the smallest spot each type fits says the same with less code.',
      'Money as `double` dollars, or time from `System.currentTimeMillis()`. Use `long` cents and an injected `Clock`, or the fee tests cannot control time.',
      'Returning `null` when the lot is full. A gate will forget to check, so throw `NoSpotAvailableException` instead.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Park, unpark and tickets work, with clear names and enums for vehicle types and spot sizes.',
          'Bad input and a full lot fail with named exceptions, and money is kept in cents.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Fee and allocation rules sit behind injected interfaces, and the lot never names a concrete rule.',
          'Tests control time with a manual clock, and the candidate spots the check-then-act in `park` and guards it with one lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Explains the lock's size with numbers, keeps pricing outside the lock, and checks the allocator's answer.",
          'Weighs per-floor locks and compare-and-set against one lock, and spots the ordering problem in a live display board.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two cars reach the last free spot at the same moment. What happens?',
      a: "Both gates call `park`, but only one can hold the lot's lock. The first chooses and claims the spot inside the lock, and the second then finds no free spot and gets `NoSpotAvailableException`. Without the lock, both would choose the same spot before either claimed it, and the racing test shows exactly that.",
    },
    {
      q: 'How would you add a monthly pass that parks for free?',
      a: 'Write a `MonthlyPassFeeStrategy` that returns 0 for pass holders and asks the wrapped hourly rule for everyone else, then wire it in `Main`. `ParkingLot` does not change, because it only knows `FeeStrategy`.',
    },
    {
      q: 'Why is ParkingLot not a Singleton?',
      a: 'One lot is true today, not a rule of the domain, and a static instance would leak tickets from one test into the next. Create one lot in `Main` and inject it: production still has exactly one, and every test gets a fresh one.',
    },
    {
      q: 'How would you show the free spots on a display board?',
      a: 'Let the lot notify listeners after each park and exit, with a snapshot of the counts taken inside the lock. Call the listeners after releasing it, and number each snapshot so the board can ignore one that arrives late.',
    },
    {
      q: 'Would a lock per floor be faster?',
      a: 'Only if gates were waiting, and with a park call taking microseconds they are not. Per-floor locks also break best fit, which compares spots on every floor, and the one-plate rule spans the whole lot, so you would need several locks in a fixed order. Measure before you split.',
    },
    {
      q: 'What changes if a truck could take two adjacent large spots?',
      a: 'The allocator returns a list of spots, the ticket holds several spot ids, and `park` claims all of them under the same lock. The fit rule changes from "this spot fits" to "these spots together fit".',
    },
    {
      q: 'How would you run several lots in one city?',
      a: 'A small directory maps lot ids to `ParkingLot` objects, each with its own lock. A gate calls only its own lot, so lots never wait for each other and no global lock is needed.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Park, unpark, fees and refusals behave as the parts describe, including the one-hour minimum and a refused car that changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the whole check-then-act in `park`, the one-plate rule included, and the counts are read under it.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Choosing a spot and pricing a stay sit behind `SpotAllocator` and `FeeStrategy`, injected into the lot.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy where the rules vary, and no Singleton for the lot.', weight: 10, lessonId: 'strategy' },
    { area: 'responsibilities', item: '`ParkingLot` tracks who is parked where; choosing and pricing live in their own classes, and `VehicleType` owns the fit rule.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad input and rule violations fail fast with named exceptions, and a refused call leaves no trace.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: "No public mutable state: spots, tickets and receipts are immutable records, and the lot's maps are private.", weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests control time with a manual clock and force the race with a gate, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
