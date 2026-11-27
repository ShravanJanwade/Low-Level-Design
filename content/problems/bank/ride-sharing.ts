import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/ride-sharing';

/** The ride-sharing classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'tariff',
      name: 'Tariff',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'baseCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'centsPerBlock', type: 'long', isFinal: true },
        { visibility: '-', name: 'centsPerMinute', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'fareCents', params: 'blocks, minutes, surge', returns: 'long' }],
    },
    {
      id: 'svc',
      name: 'RideService',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'matcher', type: 'MatchingStrategy', isFinal: true },
        { visibility: '-', name: 'surge', type: 'SurgePricing', isFinal: true, since: 1 },
        { visibility: '-', name: 'tariff', type: 'Tariff', isFinal: true, since: 1 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 1 },
        { visibility: '-', name: 'locationByDriver', type: 'Map<String, Location>', isFinal: true },
        { visibility: '-', name: 'tripById', type: 'Map<String, Trip>', isFinal: true, since: 1 },
        { visibility: '-', name: 'busyDrivers', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'ridersOnTrip', type: 'Set<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'addDriver', params: 'driverId, location', returns: 'void' },
        { visibility: '+', name: 'updateLocation', params: 'driverId, location', returns: 'void' },
        { visibility: '+', name: 'requestRide', params: 'riderId, pickup, dropoff', returns: 'Trip' },
        { visibility: '+', name: 'startTrip', params: 'tripId', returns: 'Trip', since: 1 },
        { visibility: '+', name: 'completeTrip', params: 'tripId', returns: 'Receipt', since: 1 },
        { visibility: '+', name: 'cancelTrip', params: 'tripId', returns: 'Trip', since: 1 },
        { visibility: '+', name: 'availableDriverCount', params: '', returns: 'int' },
      ],
    },
    {
      id: 'matcher',
      name: 'MatchingStrategy',
      kind: 'interface',
      x: 142,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'match', params: 'pickup, freeDrivers', returns: 'Optional<Driver>', isAbstract: true }],
    },
    {
      id: 'nearest',
      name: 'NearestDriverMatcher',
      kind: 'class',
      x: 142,
      y: 18,
      fields: [],
      methods: [{ visibility: '+', name: 'match', params: 'pickup, freeDrivers', returns: 'Optional<Driver>' }],
    },
    {
      id: 'surge',
      name: 'SurgePricing',
      kind: 'interface',
      x: 142,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'surgePercent', params: 'freeDrivers, busyDrivers', returns: 'int', isAbstract: true }],
    },
    {
      id: 'demand',
      name: 'DemandSurgePricing',
      kind: 'class',
      x: 142,
      y: 50,
      fields: [{ visibility: '-', name: 'PEAK_RATIO', type: 'int', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'surgePercent', params: 'freeDrivers, busyDrivers', returns: 'int' }],
    },
    {
      id: 'driver',
      name: 'Driver',
      kind: 'record',
      x: 212,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'location', type: 'Location', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'loc',
      name: 'Location',
      kind: 'record',
      x: 212,
      y: 24,
      fields: [
        { visibility: '-', name: 'x', type: 'int', isFinal: true },
        { visibility: '-', name: 'y', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'distanceTo', params: 'other: Location', returns: 'int' }],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'record',
      x: 2,
      y: 70,
      fields: [
        { visibility: '-', name: 'trip', type: 'Trip', isFinal: true },
        { visibility: '-', name: 'rideMinutes', type: 'long', isFinal: true },
        { visibility: '-', name: 'fareCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'trip',
      name: 'Trip',
      kind: 'record',
      x: 64,
      y: 70,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'riderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'driverId', type: 'String', isFinal: true },
        { visibility: '-', name: 'pickup', type: 'Location', isFinal: true },
        { visibility: '-', name: 'dropoff', type: 'Location', isFinal: true },
        { visibility: '-', name: 'surgePercent', type: 'int', isFinal: true, since: 1 },
        { visibility: '-', name: 'status', type: 'TripStatus', isFinal: true, since: 1 },
        { visibility: '-', name: 'statusSince', type: 'Instant', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'blocks', params: '', returns: 'int', since: 1 },
        { visibility: '+', name: 'moveTo', params: 'next, at', returns: 'Trip', since: 1 },
      ],
    },
    {
      id: 'status',
      name: 'TripStatus',
      kind: 'enum',
      x: 120,
      y: 70,
      constants: ['MATCHED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      fields: [],
      methods: [{ visibility: '+', name: 'canMoveTo', params: 'next: TripStatus', returns: 'boolean' }],
    },
  ],
  relations: [
    { id: 'r-matcher', from: 'svc', to: 'matcher', kind: 'association', navigable: true, label: 'matcher', toMultiplicity: '1', field: 'matcher' },
    { id: 'r-nearest', from: 'nearest', to: 'matcher', kind: 'realization' },
    { id: 'r-chooses', from: 'matcher', to: 'driver', kind: 'dependency', label: 'chooses' },
    { id: 'r-location', from: 'driver', to: 'loc', kind: 'association', navigable: true, toMultiplicity: '1', field: 'location' },
    { id: 'r-opens', from: 'svc', to: 'trip', kind: 'dependency', label: 'opens' },
    { id: 'r-surge', from: 'svc', to: 'surge', kind: 'association', navigable: true, label: 'surge', toMultiplicity: '1', field: 'surge' },
    { id: 'r-demand', from: 'demand', to: 'surge', kind: 'realization' },
    { id: 'r-tariff', from: 'svc', to: 'tariff', kind: 'association', navigable: true, label: 'tariff', toMultiplicity: '1', field: 'tariff' },
    { id: 'r-status', from: 'trip', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1', field: 'status' },
    { id: 'r-receipt', from: 'receipt', to: 'trip', kind: 'association', navigable: true, label: 'trip', toMultiplicity: '1', field: 'trip' },
  ],
  stages: [
    {
      caption: 'Part 1: matching. RideService asks a MatchingStrategy to choose among the free drivers and opens a Trip with the driver it picks.',
      add: ['svc', 'matcher', 'nearest', 'driver', 'loc', 'trip', 'r-matcher', 'r-nearest', 'r-chooses', 'r-location', 'r-opens'],
      focus: ['svc', 'matcher'],
    },
    {
      caption: 'Part 2: the lifecycle and fares. Trip gains a status and its surge, SurgePricing quotes the multiplier, and Tariff and Receipt price the ride.',
      add: ['tariff', 'surge', 'demand', 'receipt', 'status', 'r-surge', 'r-demand', 'r-tariff', 'r-status', 'r-receipt'],
      focus: ['trip', 'status', 'surge'],
    },
    {
      caption: 'Part 3: no new classes. One private lock in RideService guards its records for every rider.',
      add: [],
      focus: ['svc'],
    },
  ],
};

/** One rider's request, as the final solution runs it. */
const requestSequence: SequenceSpec = {
  participants: [
    { id: 'rider', label: 'rider R1', kind: 'actor' },
    { id: 'svc', label: 'rides: RideService' },
    { id: 'surge', label: 'surge: DemandSurgePricing' },
    { id: 'matcher', label: 'matcher: NearestDriverMatcher' },
    { id: 'trip', label: 'trip: Trip' },
  ],
  messages: [
    {
      from: 'rider',
      to: 'svc',
      label: 'requestRide(R1, (0, 0), (4, 5))',
      kind: 'sync',
      caption: 'A phone thread calls requestRide. The service takes its one lock first, so a second rider who calls now waits right here.',
    },
    {
      from: 'svc',
      to: 'surge',
      label: 'surgePercent(4, 0)',
      kind: 'sync',
      caption: 'Inside the lock, the service checks that R1 has no open trip, lists the four free drivers and asks for the surge: 4 free, 0 busy.',
    },
    { from: 'surge', to: 'svc', label: '100', kind: 'return', caption: 'Busy drivers are fewer than free ones, so the fare is normal: 100 percent.' },
    {
      from: 'svc',
      to: 'matcher',
      label: 'match((0, 0), freeDrivers)',
      kind: 'sync',
      caption: 'The service hands the free drivers, each at their latest location, to its matcher, still inside the lock.',
    },
    {
      from: 'matcher',
      to: 'svc',
      label: 'D1',
      kind: 'return',
      caption: 'D1 and D2 are both 2 blocks away, and D1 wins the tie by id. The service checks that D1 really was in the free list.',
    },
    {
      from: 'svc',
      to: 'trip',
      label: 'new Trip("T1", R1, D1, ..., 100, MATCHED, 09:00)',
      kind: 'create',
      caption: 'The service opens the trip with the quoted surge and marks D1 and R1 busy, all inside the lock, so choosing and claiming are one step.',
    },
    {
      from: 'svc',
      to: 'rider',
      label: 'T1',
      kind: 'return',
      caption: 'The lock is released and R1 gets the trip. Only now can the waiting rider choose, and D1 is no longer on their list.',
    },
  ],
};

/** The trip's lifecycle, as TripStatus.canMoveTo allows it. */
const tripStates: StateSpec = {
  states: [
    { id: 'matched', label: 'MATCHED', x: 12, y: 6, description: 'A driver is claimed and on the way to the pickup. The surge is already fixed.' },
    { id: 'inProgress', label: 'IN_PROGRESS', x: 52, y: 6, description: 'The rider is in the car, and the ride time is running.' },
    { id: 'completed', label: 'COMPLETED', x: 100, y: 6, description: 'The rider is at the drop-off and has a receipt. The driver is free there.' },
    { id: 'cancelled', label: 'CANCELLED', x: 12, y: 24, description: 'The rider gave up before pickup. The driver is free where they are.' },
  ],
  initial: 'matched',
  initialAt: { x: 4, y: 8.5 },
  transitions: [
    { id: 't-pickup', from: 'matched', to: 'inProgress', event: 'pick up', action: 'start timing', fromSide: 'right', toSide: 'left' },
    { id: 't-dropoff', from: 'inProgress', to: 'completed', event: 'drop off', action: 'price ride, free driver', fromSide: 'right', toSide: 'left' },
    { id: 't-cancel', from: 'matched', to: 'cancelled', event: 'cancel', action: 'free driver', fromSide: 'bottom', toSide: 'top' },
  ],
  events: ['pick up', 'drop off', 'cancel'],
  rejections: {
    'matched:drop off': 'The rider is not in the car yet, so completeTrip throws InvalidTripStateException and the trip stays MATCHED.',
    'inProgress:cancel': 'The rider is already in the car, so cancelTrip throws InvalidTripStateException. This ride ends with drop off.',
    'completed:drop off': 'This trip is already COMPLETED, and the rider has their receipt. Completing it again throws InvalidTripStateException.',
    '*:pick up': 'Only a MATCHED trip can start: startTrip throws InvalidTripStateException, and nothing changes.',
    '*:drop off': 'Only a trip IN_PROGRESS can be completed: completeTrip throws InvalidTripStateException, and nothing changes.',
    '*:cancel': 'Only a MATCHED trip can be cancelled: cancelTrip throws InvalidTripStateException, and nothing changes.',
  },
  description:
    'A trip starts MATCHED the moment a driver is claimed, so a request that finds no driver never creates one. COMPLETED and CANCELLED are final: the service keeps the ended trip, but it never moves again.',
};

const parts = [
  problemPart('ride-sharing', 1, diagram, {
    requirement: 'Part 1: riders ask for a ride from a pickup to a drop-off, and the service matches each one with the nearest free driver.',
    brief: `Build \`RideService\` in \`ridesharing.service\` and \`NearestDriverMatcher\` in \`ridesharing.strategy\`. \`Location\`, \`Driver\`, \`Trip\`, the three exceptions and the \`MatchingStrategy\` interface are given. \`Location.distanceTo\` counts [[manhattan-distance|blocks along the grid]], across plus up, so (0, 0) to (3, 4) is 7 blocks. The tests call:

- \`new RideService(MatchingStrategy matcher)\`.
- \`void addDriver(String driverId, Location location)\` registers a free driver. Throw \`IllegalArgumentException\` if the id is already registered.
- \`void updateLocation(String driverId, Location location)\` moves a driver to where they just reported. Throw \`DriverNotFoundException\` for an id that was never added.
- \`Trip requestRide(String riderId, Location pickup, Location dropoff)\` passes the matcher every free driver as a \`Driver\` at their latest location, in the order they were added, and opens a trip with the driver it picks. Trip ids are \`"T1"\`, \`"T2"\` and so on, and a refused request uses up no id.
- \`int availableDriverCount()\` counts the drivers with no open trip.

A driver with a trip is busy, and in this part every trip stays open. \`requestRide\` throws \`IllegalArgumentException\` when the pickup and drop-off are the same place, \`RiderAlreadyOnTripException\` when the rider already has a trip, \`NoDriverAvailableException\` when the matcher returns empty, and \`IllegalStateException\` when it picks a driver who was not in the list. A refused call changes nothing.

\`NearestDriverMatcher\` picks the free driver closest to the pickup. A tie goes to the driver whose id comes first in alphabetical order (\`"D1"\` before \`"D2"\`), and an empty list gives an empty answer. A design check makes sure \`RideService\` names only the \`MatchingStrategy\` interface, and \`Main\` chooses the matcher.`,
    hints: [
      'Two facts decide who is free: where each driver is, and which drivers are on a trip. A map from driver id to location, plus a set of busy driver ids, answers each question in one lookup.',
      'The matcher is one comparator: blocks to the pickup first, then the driver id. `Comparator.comparingInt(...).thenComparing(Driver::id)` with `stream().min(...)` returns the `Optional` the interface wants.',
      'In `requestRide`, run every check before any change: the drop-off, the rider, then the matcher\'s answer with `free.contains(driver)`. Only then build the trip with `"T" + nextTripNumber++` and mark the driver and the rider busy.',
    ],
    solutionNotes:
      'The service keeps two facts: a `LinkedHashMap` of where each driver is, in the order they joined, and a set of busy driver ids. Each request builds the free drivers as `Driver` [[value-object|value objects]] and lets the matcher choose, so the nearest-driver rule lives in one small class. Every check runs before any change, so a refused request leaves no trace and uses up no trip id.',
    openFirst: 'ridesharing/service/RideService.java',
  }),
  problemPart('ride-sharing', 2, diagram, {
    requirement: 'Part 2: trips now go from matched to picked up to dropped off, riders can cancel before pickup, and each ride is priced at drop-off, with a surge when drivers run short.',
    brief: `\`TripStatus\`, \`Tariff\`, \`Receipt\`, \`ManualClock\`, \`InvalidTripStateException\`, \`TripNotFoundException\` and the \`SurgePricing\` interface are given. Replace the constructor with \`RideService(MatchingStrategy matcher, SurgePricing surge, Tariff tariff, Clock clock)\`, and give \`Trip\` its \`status()\` and \`surgePercent()\`: a [[record]] can grow new components, and each change of status can make a new \`Trip\`.

- \`requestRide\` asks for the surge before it matches: \`surge.surgePercent(freeDrivers, busyDrivers)\`, where the free count includes the driver about to be matched. The new trip is \`MATCHED\` and keeps that surge to the end.
- \`Trip startTrip(String tripId)\`: the driver has picked the rider up, and the trip is \`IN_PROGRESS\`.
- \`Receipt completeTrip(String tripId)\`: the trip is \`COMPLETED\`, and the driver is free again at the drop-off. The fare is \`baseCents\`, plus \`centsPerBlock\` for each block from pickup to drop-off and \`centsPerMinute\` for each started minute from \`startTrip\` to \`completeTrip\`, times the surge percentage over 100, rounded down to the cent. With the tariff (250, 100, 20), a 6-block ride of 12 minutes at 150 percent costs 1090 × 150 / 100 = 1635 cents.
- \`Trip cancelTrip(String tripId)\`, before pickup only: the trip is \`CANCELLED\`, and the driver is free where they are.
- \`DemandSurgePricing\` returns 200 when busy drivers are at least three times the free ones, 150 when they at least match them, and 100 otherwise. Throw \`IllegalArgumentException\` for a negative count.

A move the lifecycle forbids, such as completing a \`MATCHED\` trip or cancelling one \`IN_PROGRESS\`, throws \`InvalidTripStateException\` and changes nothing. An unknown trip id throws \`TripNotFoundException\`, and a rider whose trip has ended may request again. A design check makes sure \`RideService\` names only the two strategy interfaces. The part 1 rules still hold.`,
    hints: [
      'Put the lifecycle in one place: `TripStatus.canMoveTo(next)` as a switch, and a `Trip.moveTo(next, at)` that throws `InvalidTripStateException` for a forbidden move and returns the trip in its new status otherwise.',
      'Keep every trip in a map by id and replace it on each move. A `statusSince` component records when the trip entered its status, so at drop-off the ride time is `Duration.between(started.statusSince(), now)`.',
      'Read the surge before matching, from `free.size()` and the number of busy drivers. When a trip completes, move its driver to `trip.dropoff()`; when it is cancelled, leave the location alone. Minutes are `toMinutes()`, plus one if any seconds are left over.',
    ],
    solutionNotes:
      '`Trip` became an immutable record that carries its surge, its status and the moment it entered that status, and `moveTo` refuses any move that `TripStatus.canMoveTo` forbids, so the lifecycle lives in one switch. The service only swaps trip versions in its map and frees drivers when trips end. The two price rules stay apart: `DemandSurgePricing` sets the multiplier when the ride is requested, and `Tariff.fareCents` prices the finished ride.',
    openFirst: 'ridesharing/service/RideService.java',
  }),
  problemPart('ride-sharing', 3, diagram, {
    requirement: 'Part 3: riders all over the city now request at the same moment, and no driver may ever be matched with two riders.',
    brief: `Every rider's phone calls the service on its own thread, and all of them share one \`RideService\`. Make every public method safe to call from many threads at once:

- No driver is ever matched with two riders, and no rider ever holds two open trips.
- When more riders ask than there are free drivers, exactly as many are matched as there are drivers, and the rest get \`NoDriverAvailableException\`.
- Each rider's surge counts the drivers who are free and busy at their own match: three riders matched at once into three free drivers see 0, 1 and 2 busy drivers.
- \`startTrip\`, \`completeTrip\`, \`cancelTrip\` and \`availableDriverCount\` always see the service in a consistent state.

The racing tests hold each rider inside \`MatchingStrategy.match\`, after it has chosen, until every rider has chosen or is waiting for a lock. Without a guard, every rider chooses the same nearest driver and then claims them. The public methods stay the same, and the part 2 tests still apply.`,
    hints: [
      'A request is a [[check-then-act]]: list the free drivers, choose one, claim them. Ask which of those steps another rider could run in between, and where the surge is read.',
      'Guard all of the service\'s records with one lock, and hold it from the rider check to the last update in `requestRide`, with the surge and the match inside. Take the same lock in every other public method.',
      'A `private final Object lock` with `synchronized (lock)` blocks is enough. In `completeTrip`, change the records under the lock and work out the fare after releasing it: pricing reads only the immutable trips.',
    ],
    solutionNotes:
      'One private lock guards the drivers\' locations, the busy sets, the trips and the trip counter, and `requestRide` holds it from the rider check through the surge, the match and the claim, so the check-then-act is one atomic step. The other methods take the same lock, and `completeTrip` prices the ride after releasing it. One lock is the right size here: matching compares every free driver, and the surge reads counts across the whole city.',
    openFirst: 'ridesharing/service/RideService.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'ride-sharing',
  number: 25,
  title: 'Ride sharing',
  tier: 2,
  flagship: false,
  styles: ['MC', 'OOD'],
  minutes: 90,
  prompt: 'Design the backend of a ride-sharing app. Riders ask for a ride, a nearby driver picks them up, and the rider pays at the end.',
  askTheInterviewer: [
    {
      q: 'How do we decide which driver is nearest?',
      answer: "Treat the city as a grid of blocks. Distance is how many blocks a car drives, across plus up, from the driver's last reported spot to the pickup. When two drivers are equally near, take the one whose id comes first.",
      importance: 'mustAsk',
      why: 'It fixes the distance on `Location` and the [[tie-breaker]], so every match is predictable and every test can say which driver wins. [[manhattan-distance|Grid distance]] also keeps the arithmetic in whole numbers.',
    },
    {
      q: 'Can many riders request at the same moment?',
      answer: 'Yes. Thousands of phones call the service at once, and a driver must never get two riders.',
      importance: 'mustAsk',
      why: 'The free drivers become [[shared-mutable-state|shared mutable state]]. Choosing a driver and claiming them is a [[check-then-act]] that has to happen as one step.',
    },
    {
      q: 'What stages does a trip go through?',
      answer: 'A driver is matched, picks the rider up and drops them off. The rider may cancel before pickup, but not after.',
      importance: 'mustAsk',
      why: 'These are the trip\'s states and the moves between them, a small [[state-machine|state machine]]. Every call that breaks it needs a clear error.',
    },
    {
      q: 'How is the fare worked out?',
      answer: 'A base fare, plus a price for each block from pickup to drop-off and for each started minute of the ride, all in cents.',
      importance: 'mustAsk',
      why: 'It fixes the `Tariff`, keeps money in `long` cents, and calls for an injected [[clock]], so tests can time a ride.',
    },
    {
      q: 'When do prices surge, and when is the surge fixed?',
      answer: 'When busy drivers match or outnumber the free ones, fares go up by half; at three busy drivers for every free one, they double. The multiplier is fixed when the rider requests, so they pay what they were quoted.',
      importance: 'mustAsk',
      why: '[[surge-pricing|Surge pricing]] is a rule the business will keep tuning, so it belongs behind an interface. Fixing it at request time means the trip has to remember its quote.',
    },
    {
      q: 'Will the way we match drivers change?',
      answer: 'Probably. Ratings, car types and pickup estimates are all on the roadmap.',
      importance: 'useful',
      why: 'It marks matching as a [[variation-point|variation point]]. A `MatchingStrategy` interface lets a new rule arrive as a new class.',
    },
    {
      q: 'What happens when no driver is free?',
      answer: 'Tell the rider straight away. There is no waiting list for now.',
      importance: 'useful',
      why: 'It calls for a domain exception such as `NoDriverAvailableException`, and it rules out a queue of waiting riders.',
    },
    {
      q: 'Can a rider book two rides at once?',
      answer: 'No. One open trip per rider.',
      importance: 'useful',
      why: 'It is a service-wide [[invariant]]. With many phones, it must be checked under the same lock as the driver claim.',
    },
    {
      q: 'Where is a driver after a trip, or after a cancellation?',
      answer: 'At the drop-off after a trip. After a cancellation, wherever they last reported.',
      importance: 'useful',
      why: 'It decides which location the next match uses. Get it wrong and the next rider is sent a driver from across town.',
    },
    {
      q: 'Can a driver decline a ride?',
      answer: 'Not in this round. A matched driver takes the trip.',
      importance: 'useful',
      why: 'Declines would add an offer state, a timeout and a fallback to the next driver. Ruling them out keeps the round to matching, the trip and the fare.',
    },
    {
      q: 'Do we need real roads and live traffic?',
      answer: 'No. The grid is enough, and everything stays in memory.',
      importance: 'useful',
      why: 'It takes maps and storage out of the round, so distance is one line of arithmetic and the records live in maps.',
    },
    {
      q: 'Which map provider should the app use?',
      answer: "That is the app's front end. Your design starts at the service it calls.",
      importance: 'irrelevant',
      why: 'Drawing the map changes nothing in the classes you design.',
    },
    {
      q: 'Should drivers get a badge after a hundred trips?',
      answer: 'Maybe one day, but not today.',
      importance: 'irrelevant',
      why: 'Rewards are a separate feature, and no part of this round depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        "Register drivers and keep each one's latest reported location.",
        'Match a rider with the nearest free driver, breaking ties by driver id, and refuse when no driver is free.',
        'Move each trip from matched to in progress to completed, or to cancelled before pickup, and refuse any other move.',
        'Price each completed ride from a base fare, its blocks and its started minutes, times the surge quoted at request time.',
        'Let many riders request at once without ever giving one driver two riders.',
      ],
      nonFunctional: [
        'Extensible: new matching and surge rules plug in without editing `RideService`.',
        'Thread-safe: every public method of `RideService` can be called from many threads at once.',
        'Deterministic and in memory: distance in whole blocks, money in `long` cents, and time from an injected `Clock`.',
      ],
      outOfScope: [
        "Taking payment: the service works out the fare, and charging the card is another system's job.",
        'Drivers declining rides, waiting lists of riders, and shared rides with several pickups.',
        'Real roads, live traffic, and keeping trips across restarts.',
      ],
    },
    useCases: [
      'A rider at a corner asks for a ride, and the nearest free driver is matched with the surge of the moment.',
      'A driver picks the rider up, and the trip is under way.',
      'The driver drops the rider off, and the rider gets a receipt with the fare.',
      'A rider cancels while the driver is still on the way, and the driver is free for the next rider.',
      'Hundreds of riders ask at the same moment, and every matched rider gets a driver of their own.',
    ],
    api: [
      {
        signature: 'RideService(MatchingStrategy matcher, SurgePricing surge, Tariff tariff, Clock clock)',
        description: 'Builds the service from its two rules, its prices and its clock. Throws NullPointerException for a missing collaborator.',
      },
      {
        signature: 'void addDriver(String driverId, Location location)',
        description: 'Registers a free driver. Throws IllegalArgumentException for an id that is already registered.',
      },
      {
        signature: 'void updateLocation(String driverId, Location location)',
        description: 'Moves a driver to where they just reported. Throws DriverNotFoundException for an unknown id.',
      },
      {
        signature: 'Trip requestRide(String riderId, Location pickup, Location dropoff)',
        description: 'Matches the rider with the driver the matcher picks and opens a MATCHED trip with the surge of the moment. Throws NoDriverAvailableException, RiderAlreadyOnTripException or IllegalArgumentException, and is safe to call from any thread.',
      },
      {
        signature: 'Trip startTrip(String tripId)',
        description: 'Moves a MATCHED trip to IN_PROGRESS. Throws InvalidTripStateException for a trip in any other status, and TripNotFoundException for an unknown id.',
      },
      {
        signature: 'Receipt completeTrip(String tripId)',
        description: 'Completes a trip that is IN_PROGRESS, frees the driver at the drop-off and returns the fare.',
      },
      {
        signature: 'Trip cancelTrip(String tripId)',
        description: 'Cancels a MATCHED trip and frees the driver where they are.',
      },
      {
        signature: 'Optional<Driver> match(Location pickup, List<Driver> freeDrivers)',
        description: "MatchingStrategy's one method: picks one of the free drivers, or none.",
      },
      {
        signature: 'int surgePercent(int freeDrivers, int busyDrivers)',
        description: "SurgePricing's one method: the fare multiplier as a percentage, where 100 is the normal fare.",
      },
    ],
    entities: [
      { name: 'RideService', why: 'The service every phone calls. It owns who is free and who is riding, and one lock guards it.' },
      { name: 'Driver', why: 'A free driver as the matcher sees them: an id and the latest location, in an immutable snapshot.' },
      { name: 'Location', why: 'A point on the grid that can count the blocks to another point.' },
      { name: 'Trip', why: 'One ride: the rider, the driver, the pickup, the drop-off, the surge quoted and where it stands. Each move makes a new Trip.' },
      { name: 'TripStatus', why: 'The four states, and the moves allowed between them.' },
      { name: 'MatchingStrategy', why: 'The variation point for choosing a driver; NearestDriverMatcher is the rule today.' },
      { name: 'SurgePricing', why: 'The variation point for the multiplier; DemandSurgePricing is the rule today.' },
      { name: 'Tariff', why: 'The prices before surge, and the arithmetic that turns blocks and minutes into cents.' },
      { name: 'Receipt', why: 'The completed trip, how many minutes it ran and the fare.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Two rules change on their own schedules: who gets matched and how big the surge is. Each sits behind a one-method interface, `MatchingStrategy` and `SurgePricing`, injected into `RideService`, so a new rule is a new class and the service never changes.',
      },
      {
        pattern: 'Dependency Injection',
        why: '`RideService` receives its matcher, surge pricing, tariff and clock through its constructor, and `Main` is the [[composition-root|composition root]] that chooses them. The racing tests inject a gated matcher the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Location`, `Driver`, `Trip`, `Tariff` and `Receipt` are immutable [[record|records]]. Threads share them without a lock, and a trip\'s history is a series of new versions rather than edits.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'The [[state-pattern|State pattern]] gives each state a class with its own behavior. Here a status changes only which moves are allowed, and the trip\'s data stays the same, so one enum with `canMoveTo` says it all. If each status priced or cancelled differently, state classes would start to pay off.',
      },
      {
        pattern: 'Singleton',
        why: 'There is one dispatch service in production, but a static instance would share drivers and trips between tests, and each racing test needs a fresh service with its own gated matcher. Create one in `Main` and inject it.',
      },
      {
        pattern: 'Observer',
        why: "Nothing in the three parts reacts to a match or a drop-off. Telling the rider's phone that the driver has arrived would add it: the service would notify listeners after each change, outside its lock.",
      },
      {
        pattern: 'Repository',
        why: 'Trips live only as long as the service, in maps that change together under one lock. If trips had to survive a restart or be searched by other services, a `TripRepository` would come next.',
      },
    ],
    sequence: requestSequence,
    states: tripStates,
    solution,
    solutionNotes: {
      'ridesharing/service/RideService.java:32': 'A private lock object, not `this`, so no code outside the service can take it and stall the riders.',
      'ridesharing/service/RideService.java:37': 'The records change together, so one lock guards them all. With a lock per collection, a rider could see a driver busy in one set and not yet in the trips.',
      'ridesharing/service/RideService.java:78': 'The whole check-then-act sits in one synchronized block: the rider check, the surge, the match and the claim.',
      'ridesharing/service/RideService.java:83': 'The surge is read inside the lock, before the match. A rider quoted outside it could pay the normal fare while the last free driver is being claimed.',
      'ridesharing/service/RideService.java:84': "The matcher runs inside the lock, because its choice stays true only while no other rider can claim a driver.",
      'ridesharing/service/RideService.java:85': 'The trip counter is guarded by the same lock, so two riders never get the same trip id.',
      'ridesharing/service/RideService.java:113': 'Pricing happens after the lock is released. It reads only the two immutable trip versions, so a slow tariff never holds up a request.',
      'ridesharing/service/RideService.java:164': "The service checks the matcher's answer. A buggy rule can fail a request, but it can never hand out a driver who is already busy.",
      'ridesharing/model/Trip.java:40': 'The lifecycle is checked in one place: every move goes through `moveTo`, and `TripStatus.canMoveTo` says which moves exist.',
      'ridesharing/model/Trip.java:43': 'Each move makes a new Trip instead of changing this one, so a trip already handed to a caller never changes under them.',
      'ridesharing/model/TripStatus.java:12': 'A switch expression over the enum lists every allowed move. A new status that it does not handle fails to compile.',
      'ridesharing/strategy/NearestDriverMatcher.java:16': 'Nearest is one comparator: blocks to the pickup first, then the driver id as the [[tie-breaker]].',
      'ridesharing/strategy/DemandSurgePricing.java:16': 'Comparing the busy drivers with three times the free ones avoids dividing by zero when no driver is free.',
      'ridesharing/model/Tariff.java:17': 'Multiply before dividing, in `long` cents, so the only rounding is one step down at the very end.',
      'ridesharing/Main.java:36': 'Main is the composition root, the only place that names NearestDriverMatcher and DemandSurgePricing.',
      'ridesharing/Main.java:87': 'invokeAll returns only when every request has finished, so the summary lines never depend on timing.',
    },
    demoOutput: demoOutput('ride-sharing-p3'),
    concurrency: `**What is shared.** The service's records: where each driver is, which drivers and riders are on a trip, every trip by id, and the trip counter. Every phone thread reads and changes them, and one request is a [[check-then-act]]: list the free drivers, choose one, claim them. Two riders who both list before either claims will choose the same nearest driver, and that is the [[race-condition|race]] the part 3 tests force.

**What guards it.** One private lock object inside \`RideService\`. \`requestRide\` holds it from the rider check to the last update, with the surge quote and the match inside, so choosing and claiming are one atomic step and each quote counts the riders matched before it. Every other public method takes the same lock, and \`completeTrip\` prices the ride after releasing it, because pricing reads only immutable trips.

**Why one lock for the whole city.** [[lock-granularity|Lock granularity]] trades simplicity against serving riders in parallel. Matching an in-memory list takes microseconds, while a rider takes seconds to tap a button, so the lock is almost never contended. A lock per driver would not help: the nearest rule compares every free driver, the one-trip rule spans every rider, and the surge counts drivers across the whole city.

**When to split it.** Only when measurements show requests waiting, for example if matching called a slow service for pickup estimates. Then you would choose outside the lock from a [[snapshot]] of the free drivers and claim under it with a re-check, choosing again if another rider won, which is the second extension below. A real dispatch system also splits the city into zones with a lock each, so riders in different zones never wait for each other.`,
    edgeCases: [
      'Two drivers equally near: the one whose id comes first gets the ride, so every run matches the same driver.',
      'Every driver busy, or none registered: NoDriverAvailableException, and no trip id is used up.',
      'The same rider asking from two phones at once: one trip, and the other request gets RiderAlreadyOnTripException.',
      'A pickup that equals the drop-off: IllegalArgumentException before anything changes.',
      'A ride of 12 minutes and 30 seconds is charged 13 minutes, and the wait before pickup is free.',
      'A surged fare that comes to half a cent is rounded down.',
      'Cancelling after pickup, completing before pickup, or completing twice: InvalidTripStateException, and the trip stays as it was.',
      'A matcher that picks a driver who is not free: IllegalStateException, so a buggy rule cannot give one driver two riders.',
    ],
    testsExplained: [
      {
        test: 'two riders race for the only free driver: one is matched and the other is turned away',
        proves: 'Choosing and claiming are one atomic step. The test holds both riders after they choose, so only a lock around the whole request lets the second rider see the driver taken.',
      },
      {
        test: 'four riders request at the same moment, and each gets a different driver',
        proves: 'No driver and no trip id is handed out twice, even when every rider chooses at the same moment.',
      },
      {
        test: 'riders matched at once are each quoted a surge that counts the riders matched before them',
        proves: 'The surge is read under the same lock as the claim. A quote taken before the lock would show every rider 0 busy drivers.',
      },
      {
        test: 'the same rider requesting from two phones at once gets exactly one trip',
        proves: 'The one-trip rule is checked under the same lock as the claim. Guarding only the drivers would let one rider hold two trips.',
      },
      {
        test: 'a completed ride costs the base fare plus each block and each started minute',
        proves: 'The tariff arithmetic is right: 250 + 6 × 100 + 12 × 20 cents for a 6-block ride of 12 minutes.',
      },
      {
        test: 'only the ride itself is timed: waiting for pickup costs nothing',
        proves: 'Ride time runs from startTrip to completeTrip, which is why a trip records when it entered its status.',
      },
      {
        test: 'the surge is fixed at request time, even if more drivers get busy before the ride ends',
        proves: 'The trip keeps the quote it was given, so demand that rises later never changes a fare.',
      },
      {
        test: 'a trip already under way cannot be cancelled',
        proves: 'The lifecycle refuses a forbidden move, and the driver stays busy.',
      },
      {
        test: 'distance is counted in blocks along the grid, not in a straight line',
        proves: 'Matching uses grid distance: a driver 3 blocks away beats one 4 blocks away, even though the second is nearer in a straight line.',
      },
      {
        test: 'RideService depends only on the strategy interfaces, never on a concrete strategy',
        proves: 'An ArchUnit rule shows the service never names NearestDriverMatcher or DemandSurgePricing, so new rules plug in without editing it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if riders should never be matched with a driver more than 10 blocks away?',
        change:
          'Add `MaxDistanceMatcher`, another `MatchingStrategy` that keeps only the free drivers within the limit and hands them to the matcher it wraps. Wrapping an object of the same interface to add behavior is the [[decorator-pattern|Decorator pattern]], so any matching rule can get a distance cap. `Main` builds it around `NearestDriverMatcher`, and `RideService` does not change, which is the [[open-closed-principle|Open/Closed Principle]] at work. In the demo, a rider 29 blocks from the nearest free driver is now turned away.',
        before: pickFiles(solution, ['ridesharing/Main.java']),
        after: unitFiles(`${EXT}/ext-max-distance`, { only: ['MaxDistanceMatcher.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if matching called a slow service for pickup estimates, so holding the lock while it answers would stall every other rider?',
        change:
          'Move the match outside the lock. `requestRide` takes a [[snapshot]] of the free drivers under the lock, lets the matcher choose without it, then takes the lock again to check that the driver is still free and still where the matcher saw them. If another rider won, it chooses again from what is left: [[optimistic-locking|optimistic locking]], with the lock held only for the short check and claim. The surge is now read at the claim, and the test in the unit shows a second rider matched while the first is still choosing.',
        before: pickFiles(solution, ['ridesharing/service/RideService.java']),
        after: unitFiles(`${EXT}/ext-slow-matching`, { only: ['RideService.java', 'SlowMatchingTest.java'] }),
      },
    ],
    complexity: [
      { operation: 'requestRide, with D drivers', time: 'O(D): list the free drivers, then the matcher scans them', space: 'O(D) for the list of free drivers' },
      { operation: 'startTrip, completeTrip and cancelTrip', time: 'O(1) on average: hash map lookups and updates', space: 'O(1)' },
      { operation: 'availableDriverCount', time: 'O(1)', space: 'O(1)' },
    ],
    mistakes: [
      'Locking only the claim, such as a synchronized `assign()` on the driver, while choosing outside the lock. Every rider still chooses the same nearest driver, and the second claim overwrites or fails the first.',
      'Swapping `HashMap` for `ConcurrentHashMap` and calling the service thread-safe. Each collection is safe on its own, but "is this driver free? then take them" spans several calls and several collections.',
      'Reading the surge outside the lock. Riders who ask together are all quoted the normal fare while the last drivers are being claimed.',
      'Straight-line distance with `Math.sqrt` and `double`. A car on a street grid drives blocks, and doubles make ties and tests unreliable.',
      'A status any caller can set, such as `trip.setStatus(COMPLETED)`. Keep the allowed moves in one place, or a trip will be completed before pickup.',
      'Working out the surge again at drop-off. The rider agreed to the quote when they asked, so the trip must keep it.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Request, match and the trip lifecycle work, with an enum for the statuses and named exceptions for refusals.',
          'Money is in `long` cents and distance is a whole number of blocks, with ties broken by id.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Matching and surge sit behind injected interfaces, and the lifecycle rule lives in one place.',
          'Spots the check-then-act in `requestRide`, guards it with one lock, and tests it with a manual clock and a gated matcher.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Keeps the surge quote under the same lock as the claim, prices outside the lock, and checks the matcher's answer.",
          'Explains when to match outside the lock with a re-check, and how zones would split the lock in a real city.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two riders tap Request at the same moment, and one driver is free. What happens?',
      a: "Both phones call `requestRide`, but only one can hold the service's lock. The first chooses and claims the driver inside the lock, so the second finds no free driver and gets `NoDriverAvailableException`. Without the lock, both would choose the same driver before either claimed, and the racing test shows exactly that.",
    },
    {
      q: 'How would you add a new matching rule, such as preferring highly rated drivers?',
      a: 'Write another `MatchingStrategy`, for example one that keeps the drivers within a few blocks and picks the best rating, and wire it in `Main`. The driver snapshot would carry the rating. `RideService` does not change, because it only knows the interface.',
    },
    {
      q: 'What if a rider cancels at the same moment the driver taps Pick up?',
      a: 'Both calls take the same lock, so one runs first. If the cancel wins, the trip is CANCELLED and the start throws `InvalidTripStateException`; if the start wins, the cancel is refused. Because `moveTo` checks the status inside the lock, a trip can never end up both cancelled and under way.',
    },
    {
      q: 'Why fix the surge when the ride is requested, and not at drop-off?',
      a: 'The rider agreed to a price when they asked. Working the surge out again at drop-off would charge for demand that rose later, so the trip keeps its quote, and a hidden test completes a trip after demand rises to prove it.',
    },
    {
      q: 'How would you charge a fee for cancelling late?',
      a: 'Let `cancelTrip` return a receipt and give `Tariff` a cancellation fee. When a trip has been MATCHED for longer than a grace period, the receipt charges the fee. The trip\'s `statusSince` already says when it was matched.',
    },
    {
      q: 'Would a lock per driver be faster?',
      a: 'Only if requests were waiting, and with matching in memory they are not. The nearest rule compares every free driver and the surge counts every driver, so one request would need many locks taken in a fixed order. Measure first; if the city grows, split it into zones with a lock each.',
    },
    {
      q: 'How would drivers decline a ride?',
      a: 'Add an OFFERED status before MATCHED, with a deadline from the clock. The driver accepts or declines, and on a decline or a timeout the service frees the driver and offers the ride to the next nearest one.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Matching, the lifecycle, fares and refusals behave as the parts describe, including the tie-break, the started minute and a refused request that changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the whole request (the rider check, the surge quote, the match and the claim), and every other method takes the same lock.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Matching and surge sit behind `MatchingStrategy` and `SurgePricing`, injected into the service.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy where the rules vary, an enum for the lifecycle, and no Singleton for the service.', weight: 10, lessonId: 'strategy' },
    { area: 'responsibilities', item: '`RideService` tracks who is free and who is riding; `Trip` and `TripStatus` own the lifecycle, and `Tariff` owns the fare arithmetic.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad input and forbidden moves fail fast with named exceptions, and nothing changes when a call is refused.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: "No public mutable state: trips, drivers and receipts are immutable records, and the service's collections are private.", weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests control time with a manual clock and force the race with a gated matcher, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
