import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/movie-ticket-booking';

/** The cinema's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'BookingService',
      kind: 'class',
      x: 52,
      y: 2,
      fields: [
        { visibility: '+', name: 'HOLD_TIME', type: 'Duration', isStatic: true, isFinal: true, since: 1 },
        { visibility: '-', name: 'pricing', type: 'PricingPolicy', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'addShow', params: 'show', returns: 'void' },
        { visibility: '+', name: 'searchShows', params: 'movieTitle, date', returns: 'List<Show>' },
        { visibility: '+', name: 'availableSeats', params: 'showId', returns: 'List<String>' },
        { visibility: '+', name: 'book', params: 'showId, seatIds, customer', returns: 'Booking' },
        { visibility: '+', name: 'hold', params: 'showId, seatIds, customer', returns: 'Booking', since: 1 },
        { visibility: '+', name: 'confirm', params: 'bookingId', returns: 'Booking', since: 1 },
        { visibility: '+', name: 'cancel', params: 'bookingId', returns: 'Booking', since: 1 },
        { visibility: '+', name: 'booking', params: 'bookingId', returns: 'Booking', since: 1 },
      ],
    },
    {
      id: 'inventory',
      name: 'SeatInventory',
      kind: 'class',
      x: 52,
      y: 44,
      fields: [{ visibility: '-', name: 'show', type: 'Show', isFinal: true }],
      methods: [
        { visibility: '~', name: 'seats', params: 'seatIds', returns: 'List<Seat>' },
        { visibility: '~', name: 'freeSeatIds', params: '…', returns: 'List<String>' },
        { visibility: '~', name: 'requireFree', params: '…', returns: 'void' },
        { visibility: '~', name: 'add', params: 'booking', returns: 'void' },
        { visibility: '~', name: 'current', params: 'bookingId, now', returns: 'Booking', since: 1 },
        { visibility: '~', name: 'replace', params: 'updated', returns: 'Booking', since: 1 },
      ],
    },
    {
      id: 'pricing',
      name: 'PricingPolicy',
      kind: 'interface',
      x: 108,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'show, seats', returns: 'long', isAbstract: true }],
    },
    {
      id: 'seattypepricing',
      name: 'SeatTypePricing',
      kind: 'class',
      x: 108,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'show, seats', returns: 'long' }],
    },
    {
      id: 'booking',
      name: 'Booking',
      kind: 'record',
      x: 108,
      y: 40,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'showId', type: 'String', isFinal: true },
        { visibility: '-', name: 'seatIds', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'status', type: 'BookingStatus', isFinal: true, since: 1 },
        { visibility: '-', name: 'expiresAt', type: 'Instant', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'holdsSeatsAt', params: 'now', returns: 'boolean', since: 1 },
        { visibility: '+', name: 'moveTo', params: 'next', returns: 'Booking', since: 1 },
      ],
    },
    {
      id: 'status',
      name: 'BookingStatus',
      kind: 'enum',
      x: 108,
      y: 80,
      constants: ['HELD', 'CONFIRMED', 'EXPIRED', 'CANCELLED'],
      fields: [],
      methods: [{ visibility: '+', name: 'canMoveTo', params: 'next', returns: 'boolean' }],
    },
    {
      id: 'show',
      name: 'Show',
      kind: 'record',
      x: 2,
      y: 44,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'movie', type: 'Movie', isFinal: true },
        { visibility: '-', name: 'screen', type: 'Screen', isFinal: true },
        { visibility: '-', name: 'startTime', type: 'LocalDateTime', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'movie',
      name: 'Movie',
      kind: 'record',
      x: 2,
      y: 20,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'minutes', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'screen',
      name: 'Screen',
      kind: 'record',
      x: 2,
      y: 72,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'seats', type: 'List<Seat>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'of', params: '…', returns: 'Screen', isStatic: true }],
    },
    {
      id: 'seat',
      name: 'Seat',
      kind: 'record',
      x: 52,
      y: 78,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'type', type: 'SeatType', isFinal: true },
      ],
      methods: [],
    },
    { id: 'seattype', name: 'SeatType', kind: 'enum', x: 52, y: 100, constants: ['REGULAR', 'PREMIUM'], fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-inventories', from: 'service', to: 'inventory', kind: 'composition', label: 'inventoryByShow', toMultiplicity: '0..*', field: 'inventoryByShow' },
    { id: 'r-pricing', from: 'service', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1', field: 'pricing' },
    { id: 'r-stp', from: 'seattypepricing', to: 'pricing', kind: 'realization' },
    { id: 'r-show', from: 'inventory', to: 'show', kind: 'association', navigable: true, label: 'show', toMultiplicity: '1', field: 'show' },
    { id: 'r-bookings', from: 'inventory', to: 'booking', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '0..*' },
    { id: 'r-status', from: 'booking', to: 'status', kind: 'association', navigable: true, toMultiplicity: '1', field: 'status' },
    { id: 'r-movie', from: 'show', to: 'movie', kind: 'association', navigable: true, label: 'movie', toMultiplicity: '1', field: 'movie' },
    { id: 'r-screen', from: 'show', to: 'screen', kind: 'association', navigable: true, label: 'screen', toMultiplicity: '1', field: 'screen' },
    { id: 'r-seats', from: 'screen', to: 'seat', kind: 'composition', label: 'seats', toMultiplicity: '1..*', field: 'seats' },
    { id: 'r-type', from: 'seat', to: 'seattype', kind: 'association', navigable: true, toMultiplicity: '1', field: 'type' },
  ],
  stages: [
    {
      caption: 'Part 1: BookingService is the facade customers call, and a SeatInventory per show records which booking has each seat.',
      add: ['service', 'inventory', 'pricing', 'seattypepricing', 'booking', 'show', 'movie', 'screen', 'seat', 'seattype', 'r-inventories', 'r-pricing', 'r-stp', 'r-show', 'r-bookings', 'r-movie', 'r-screen', 'r-seats', 'r-type'],
      focus: ['service'],
    },
    {
      caption: 'Part 2: a booking gains a status and an expiry time, and BookingStatus holds the whole lifecycle.',
      add: ['status', 'r-status'],
      focus: ['booking', 'status'],
    },
    {
      caption: 'Part 3: no new classes. Each SeatInventory becomes its show\'s lock, and the indexes shared by every show become concurrent.',
      add: [],
      focus: ['inventory'],
    },
  ],
};

/** Bob holding two premium seats, as the final solution runs it. */
const holdSequence: SequenceSpec = {
  participants: [
    { id: 'bob', label: 'bob', kind: 'actor' },
    { id: 'service', label: 'cinema: BookingService' },
    { id: 'pricing', label: 'pricing: SeatTypePricing' },
    { id: 'inventory', label: 's1: SeatInventory' },
    { id: 'clock', label: 'clock: Clock' },
  ],
  messages: [
    {
      from: 'bob',
      to: 'service',
      label: 'hold("S1", [C1, C2], "bob")',
      kind: 'sync',
      caption: "bob picks two premium seats. The service finds show S1's inventory and checks that C1 and C2 are seats on its screen; the layout never changes, so this needs no lock.",
    },
    {
      from: 'service',
      to: 'pricing',
      label: 'priceCents(show, [C1, C2])',
      kind: 'sync',
      caption: 'Pricing reads only immutable records, so it runs before any lock is taken. A slow pricing rule never makes another customer wait.',
    },
    { from: 'pricing', to: 'service', label: '3600', kind: 'return', caption: 'Two premium seats at $18.00 each.' },
    {
      from: 'service',
      to: 'clock',
      label: 'instant()',
      kind: 'sync',
      caption: "Now the service takes S1's lock, the inventory object itself, and reads the time once. A second customer asking for C2 waits at this lock.",
    },
    { from: 'clock', to: 'service', label: '17:04', kind: 'return', caption: 'In the tests and the demo, a ManualClock decides what time it is.' },
    {
      from: 'service',
      to: 'inventory',
      label: 'requireFree([C1, C2], 17:04)',
      kind: 'sync',
      caption: 'Inside the lock, the inventory checks that no confirmed booking and no live hold has either seat. A hold whose time is up counts as free.',
    },
    {
      from: 'service',
      to: 'inventory',
      label: 'add(B2: HELD until 17:14)',
      kind: 'sync',
      caption: 'Still inside the lock, the booking takes the next id and claims both seats, so the check and the claim are one step for this show.',
    },
    {
      from: 'service',
      to: 'bob',
      label: 'B2',
      kind: 'return',
      caption: 'The lock is released, and bob has ten minutes to pay. confirm will take the lock again just long enough to make B2 CONFIRMED.',
    },
  ],
};

/** A booking's lifecycle in the final solution. */
const bookingStates: StateSpec = {
  states: [
    { id: 'expired', label: 'EXPIRED', x: 4, y: 6, description: 'The hold ran out. Its seats are back on sale, and the booking cannot come back.' },
    { id: 'held', label: 'HELD', x: 40, y: 6, description: 'The seats are reserved until expiresAt while the customer pays.' },
    { id: 'confirmed', label: 'CONFIRMED', x: 80, y: 6, description: 'Paid for. The seats stay taken until someone cancels.' },
    { id: 'cancelled', label: 'CANCELLED', x: 40, y: 24, description: 'Given up by the customer. Its seats are back on sale.' },
  ],
  initial: 'held',
  initialAt: { x: 47, y: 1.5 },
  transitions: [
    { id: 'confirm', from: 'held', to: 'confirmed', event: 'confirm', guard: 'before expiresAt' },
    { id: 'expire', from: 'held', to: 'expired', event: 'time is up', action: 'free seats' },
    { id: 'cancel-hold', from: 'held', to: 'cancelled', event: 'cancel', action: 'free seats' },
    { id: 'cancel-confirmed', from: 'confirmed', to: 'cancelled', event: 'cancel', action: 'free seats' },
  ],
  events: ['confirm', 'cancel', 'time is up'],
  rejections: {
    'held:confirm': 'At expiresAt or later the hold has already expired: confirm marks it EXPIRED, frees its seats and throws HoldExpiredException.',
    'confirmed:confirm': 'This booking is already confirmed, so confirm throws IllegalStateException and nothing changes.',
    'confirmed:time is up': 'Only holds expire. A confirmed booking keeps its seats until someone cancels it.',
    'expired:confirm': 'The hold ran out, and its seats may already belong to someone else. confirm throws HoldExpiredException.',
    'expired:cancel': 'EXPIRED is final, so there is nothing to cancel: cancel throws IllegalStateException.',
    'expired:time is up': 'This hold has already expired.',
    'cancelled:confirm': 'A cancelled booking never comes back: confirm throws IllegalStateException, and the customer holds the seats again instead.',
    'cancelled:cancel': 'This booking is already cancelled, so cancel throws IllegalStateException.',
    'cancelled:time is up': 'Only holds expire, and this booking is already cancelled.',
  },
  description: 'Expiry is lazy: nothing fires at expiresAt. The next call that looks at the hold compares the time and marks it EXPIRED.',
};

const parts = [
  problemPart('movie-ticket-booking', 1, diagram, {
    requirement: 'Part 1: customers find the shows of a movie on a given day and book seats for one of them.',
    brief: `Build \`BookingService\` in \`movieticketbooking.service\`, the one class customers call. The records \`Movie\`, \`Screen\`, \`Seat\`, \`Show\` and \`Booking\`, the enum \`SeatType\` and the two exceptions are given, and so is pricing: \`PricingPolicy\` prices seats, and \`SeatTypePricing\` charges a fixed price for each seat type. \`Screen.of("Screen 1", 3, 4, 1)\` lays out rows A to C of four seats each, with the last row premium. The tests call:

- \`new BookingService(PricingPolicy pricing)\`.
- \`void addShow(Show show)\` lists a show. Throw \`IllegalArgumentException\` if a show with the same id is already listed.
- \`List<Show> searchShows(String movieTitle, LocalDate date)\` returns the shows of that movie starting on that date, earliest first, then by show id. Match the title ignoring case; no match gives an empty list.
- \`List<String> availableSeats(String showId)\` lists the ids of the free seats, in the screen's order.
- \`Booking book(String showId, List<String> seatIds, String customer)\` books every seat or none. Booking ids are \`"B1"\`, \`"B2"\` and so on across all shows, and the price is \`pricing.priceCents(show, seats)\` with the seats in the order asked.

Throw \`ShowNotFoundException\` for an unknown show id, \`IllegalArgumentException\` for no seats, a seat listed twice, a seat id that is not on the show's screen or a blank customer, and \`SeatUnavailableException\` when any seat is already booked. Check every seat before you price or record anything, so a refused booking changes nothing and uses up no id.`,
    hints: [
      'Seats belong to a show, not to the screen: seat A1 at 6 pm and A1 at 9 pm are sold separately. Give each show its own record of which seats are taken.',
      'All or nothing: look up every seat and check that every one is free before you claim any. Collect the taken ones so the exception can name them all.',
      'For search, stream the listed shows, keep those whose `movie().title()` equals the title ignoring case and whose `startTime().toLocalDate()` is the date, then sort with `Comparator.comparing(Show::startTime).thenComparing(Show::id)`.',
    ],
    solutionNotes:
      '`BookingService` is a [[facade-pattern|facade]]: callers see five methods, while a `SeatInventory` per show records which booking has each seat. `book` looks up and checks every seat before it prices or claims any, so a refused booking leaves no trace and uses no id. The service never names `SeatTypePricing`; `Main` passes it in.',
    openFirst: 'movieticketbooking/service/BookingService.java',
  }),
  problemPart('movie-ticket-booking', 2, diagram, {
    requirement: 'Part 2: choosing seats now holds them for ten minutes while the customer pays, and a hold that is not confirmed in time expires.',
    brief: `A [[seat-hold|hold]] keeps seats for \`BookingService.HOLD_TIME\` (ten minutes, given) while the customer pays. \`BookingStatus\` (\`HELD\`, \`CONFIRMED\`, \`EXPIRED\`, \`CANCELLED\`), \`ManualClock\`, \`BookingNotFoundException\` and \`HoldExpiredException\` are given, and \`Booking\` needs \`status()\` and \`expiresAt()\`.

- Replace the constructor with \`BookingService(PricingPolicy pricing, Clock clock)\`, and read the time only from the clock.
- \`Booking hold(String showId, List<String> seatIds, String customer)\` follows the rules of \`book\` and returns a \`HELD\` booking whose \`expiresAt\` is now plus \`HOLD_TIME\`.
- A hold counts while the time is before \`expiresAt\`. From \`expiresAt\` on it has expired: its seats are free for anyone, and the next call that looks at it marks it \`EXPIRED\`. No background thread is needed.
- \`Booking confirm(String bookingId)\` turns a hold that still counts into \`CONFIRMED\`. If the hold's time is up, throw \`HoldExpiredException\`; confirming a booking that is \`CONFIRMED\` or \`CANCELLED\` throws \`IllegalStateException\`.
- \`Booking cancel(String bookingId)\` moves a live hold or a confirmed booking to \`CANCELLED\` and frees its seats. An \`EXPIRED\` or \`CANCELLED\` booking throws \`IllegalStateException\`.
- \`Booking booking(String bookingId)\` returns the booking as it stands now. These three methods throw \`BookingNotFoundException\` for an unknown id.
- \`book\` now holds and confirms in one step, and \`availableSeats\` leaves out seats under a live hold.

A design check makes sure \`BookingService\` names only \`PricingPolicy\`, never \`SeatTypePricing\`. The part 1 rules still hold.`,
    hints: [
      'Store the expiry time in each booking and compare it with `clock.instant()` whenever you need to know whether a hold still counts. Expiry then needs no timer at all.',
      'Write the lifecycle once: a method that says which moves are allowed (a hold may become anything else, a confirmed booking only cancelled, and nothing leaves EXPIRED or CANCELLED), and throw `IllegalStateException` for the rest.',
      'Keep two maps per show: booking id to booking, and seat id to the id of the booking that has it. A seat is free when nobody has it or its booking no longer counts at this moment; when a booking ends, remove only the seat entries that still point to it.',
    ],
    solutionNotes:
      '`Booking` is an immutable [[record]], and each move through the lifecycle returns a new one, so a booking a caller holds never changes under them. `BookingStatus.canMoveTo` is the whole [[state-machine|state machine]], and `SeatInventory.current` applies expiry [[lazy-expiration|lazily]] whenever a booking is looked at. `book` became hold-then-confirm, so there is one path into the seats.',
    openFirst: 'movieticketbooking/service/BookingService.java',
  }),
  problemPart('movie-ticket-booking', 3, diagram, {
    requirement: 'Part 3: many customers now book at once, and two users racing for the same seat must never both get it.',
    brief: `Customers call one \`BookingService\` from many threads at once. Make every public method safe to call concurrently:

- No seat is ever held or booked by two bookings, and a hold for several seats gets all of them or none.
- When users race for the same seat, exactly one gets it and the others get \`SeatUnavailableException\`.
- Booking ids stay unique, and \`availableSeats\`, \`booking\`, \`confirm\` and \`cancel\` always see a show in a consistent state.

The racing tests hold each user inside \`PricingPolicy.priceCents\`, after the seats were checked, until every user has priced or is waiting for a lock. Without a guard, two users both see seat C2 free and then both claim it. The public methods stay the same, and the part 2 tests still apply.`,
    hints: [
      'Holding seats is a [[check-then-act]]: check that every seat is free, then claim them all. Ask which of those steps another user could run in between.',
      'Guard each show with its own lock, held from the availability check to the last seat claimed, and take the same lock in `confirm`, `cancel`, `booking` and `availableSeats`. Shows never share seats, so they never need each other\'s locks.',
      '`synchronized (inventory)` around those steps works when the inventory objects never leave the service. Price the seats before taking the lock, and use an `AtomicLong` for booking ids and `ConcurrentHashMap` for the indexes that every show shares.',
    ],
    solutionNotes:
      "Each show's `SeatInventory` is its lock, so checking and claiming seats are one atomic step per show while other shows carry on in parallel. Pricing moved before the lock because it reads nothing shared. The counter and the two indexes span every show, so they became an `AtomicLong` and concurrent maps instead of one lock for the whole cinema.",
    openFirst: 'movieticketbooking/service/BookingService.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'movie-ticket-booking',
  number: 15,
  title: 'Movie ticket booking',
  tier: 2,
  flagship: true,
  styles: ['MC', 'OOD'],
  minutes: 90,
  prompt: 'Design a movie ticket booking system. Customers find a show, pick their seats and pay.',
  askTheInterviewer: [
    {
      q: 'How long does a seat hold last, and what happens when it runs out?',
      answer: 'Ten minutes. Then the seats go back on sale, and the customer has to start again.',
      importance: 'mustAsk',
      why: 'It fixes the hold time, calls for an injected [[clock]] so tests can move time, and decides that expiry frees the seats.',
    },
    {
      q: 'Can two customers try to book the same seat at the same moment?',
      answer: 'All the time for a popular show. One seat must never be sold twice.',
      importance: 'mustAsk',
      why: "It makes each show's seats [[shared-mutable-state|shared mutable state]] and turns a hold into a [[check-then-act]] that needs a lock.",
    },
    {
      q: 'Does a customer book several seats at once, and could they get only some of them?',
      answer: 'Several at once, and all or nothing: a family of four does not want three seats.',
      importance: 'mustAsk',
      why: 'All or nothing means checking every seat before claiming any, under one lock. It also rules out locking seats one at a time.',
    },
    {
      q: 'What states can a booking be in?',
      answer: 'Held while the customer pays, then confirmed, expired or cancelled.',
      importance: 'mustAsk',
      why: 'It hands you the lifecycle to model and the moves to refuse, such as confirming a hold that has expired.',
    },
    {
      q: 'Do we take the payment?',
      answer: 'No. Assume a payment service exists; you confirm a hold once the payment succeeds.',
      importance: 'useful',
      why: 'It keeps payment out of the design and explains the two steps: hold, then confirm.',
    },
    {
      q: 'How do customers find a show?',
      answer: 'By movie title and date. Searching by city and theater can come later.',
      importance: 'useful',
      why: 'It defines `searchShows(title, date)` and keeps theaters and cities out of the model for now.',
    },
    {
      q: 'Do seats have different prices?',
      answer: 'Regular and premium seats, and the pricing rules change often.',
      importance: 'useful',
      why: 'It means money in `long` cents, a `SeatType` enum, and pricing as a [[variation-point|variation point]] behind an interface.',
    },
    {
      q: 'Can a confirmed booking be cancelled?',
      answer: 'Yes, and its seats go back on sale. Refund rules are another team\'s problem.',
      importance: 'useful',
      why: 'CONFIRMED gets exactly one way out, to CANCELLED, and cancelling must free the seats.',
    },
    {
      q: 'Is seat A1 in two different shows the same seat?',
      answer: 'No. A1 at 6 pm and A1 at 9 pm are sold separately.',
      importance: 'useful',
      why: 'Availability belongs to a show, not to the seat in the layout, so a shared `Seat` object must not carry a booked flag.',
    },
    {
      q: 'How busy does it get?',
      answer: 'Thousands of customers across hundreds of shows on a busy night, but any one show sees a few bookings a second.',
      importance: 'useful',
      why: 'Contention is per show, so a lock per show is plenty, while one lock for everything would make every show wait for every other.',
    },
    {
      q: 'Do bookings need to survive a restart?',
      answer: 'Not in this round. Keep everything in memory.',
      importance: 'useful',
      why: "It takes storage out of the round, so each show's bookings live in maps inside the service.",
    },
    {
      q: 'Which snacks come with a premium ticket?',
      answer: 'None that matter here.',
      importance: 'irrelevant',
      why: 'Snacks touch no seat, hold or price in this design.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'List shows, and find the shows of a movie on a given day, earliest first.',
        'Show which seats of a show are free, and book several seats at once, all or none.',
        'Hold seats for ten minutes while the customer pays, then confirm the hold; a hold that runs out frees its seats.',
        "Cancel a hold or a confirmed booking, and report any booking's status.",
        'Never give one seat to two bookings, even when customers race for it.',
      ],
      nonFunctional: [
        'Thread-safe: every public method of `BookingService` can be called from many threads, with one lock per show.',
        'Testable time: holds expire by an injected `Clock`, so tests move a manual clock instead of sleeping.',
        'Pricing behind `PricingPolicy`, so new rules plug in without editing the service; in-memory storage only.',
      ],
      outOfScope: [
        'Taking the payment: confirm is called once payment has succeeded elsewhere.',
        'Theaters, cities, user accounts and drawing the seat map.',
        'Refund rules, and keeping bookings between runs.',
      ],
    },
    useCases: [
      "A customer searches for tonight's shows of a movie and picks one.",
      'They choose two seats, which are held for ten minutes while they pay.',
      'Payment succeeds and the hold is confirmed; or they walk away, and the seats come free when the hold expires.',
      'Two customers click the same seat at the same moment, and exactly one of them gets it.',
      'The box office sells a seat on the spot with book.',
    ],
    api: [
      {
        signature: 'BookingService(PricingPolicy pricing, Clock clock)',
        description: 'Builds the service from its pricing rule and its clock. Throws NullPointerException for either one missing.',
      },
      {
        signature: 'List<Show> searchShows(String movieTitle, LocalDate date)',
        description: 'The shows of a movie that start on that date, earliest first; the title ignores case.',
      },
      {
        signature: 'List<String> availableSeats(String showId)',
        description: 'The ids of the seats no confirmed booking or live hold has, in the screen\'s order. Throws ShowNotFoundException.',
      },
      {
        signature: 'Booking hold(String showId, List<String> seatIds, String customer)',
        description: 'Holds every seat or none for ten minutes and returns the HELD booking. Throws SeatUnavailableException, naming the taken seats, and is safe from any thread.',
      },
      {
        signature: 'Booking confirm(String bookingId)',
        description: 'Turns a live hold into a CONFIRMED booking. Throws HoldExpiredException when its time is up, and IllegalStateException for a booking that is no longer held.',
      },
      {
        signature: 'Booking cancel(String bookingId)',
        description: 'Cancels a live hold or a confirmed booking and frees its seats. Throws IllegalStateException for an expired or cancelled one.',
      },
      {
        signature: 'Booking book(String showId, List<String> seatIds, String customer)',
        description: 'Holds and confirms in one step, as the box office does.',
      },
      {
        signature: 'long priceCents(Show show, List<Seat> seats)',
        description: "PricingPolicy's one method: the total price of these seats at this show, in cents.",
      },
    ],
    entities: [
      { name: 'BookingService', why: 'The facade customers call. It finds the right show, prices seats and coordinates holds.' },
      { name: 'SeatInventory', why: "One show's seats and bookings, and that show's lock." },
      { name: 'Show', why: 'Which movie plays on which screen, and when.' },
      { name: 'Movie', why: 'A title and a running time.' },
      { name: 'Screen', why: 'A fixed layout of seats; its static factory names every seat.' },
      { name: 'Seat', why: 'A seat id and its type. Whether it is free depends on the show.' },
      { name: 'SeatType', why: 'Regular or premium, which is what the price depends on.' },
      { name: 'Booking', why: 'An immutable record of a customer\'s seats, price, status and expiry time.' },
      { name: 'BookingStatus', why: 'The four statuses, and the one method that says which moves are allowed.' },
      { name: 'PricingPolicy', why: 'The variation point for prices.' },
      { name: 'SeatTypePricing', why: 'Today\'s pricing rule: a fixed price per seat type.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Facade',
        why: '`BookingService` is the one class customers call. Behind it sit a `SeatInventory` per show, the pricing rule and the clock, and none of them leaks out: callers see searches, holds and bookings, never the maps or the locks.',
      },
      {
        pattern: 'Strategy',
        why: 'Prices change often, so pricing sits behind `PricingPolicy`, injected into the service. The part 3 tests use the same seam to hold each customer between the seat check and the claim.',
      },
      {
        pattern: 'Value Object',
        why: '`Show`, `Seat`, `Screen`, `Movie` and `Booking` are immutable records. A new status means a new `Booking`, so a booking a caller holds never changes under them and can be read from any thread without a lock.',
      },
      {
        pattern: 'Pessimistic Locking',
        why: 'A hold reserves the seats before the customer pays, so nobody can take them in the meantime, and its time limit makes an abandoned checkout give them back. This is [[pessimistic-locking|pessimistic locking]] at the business level, and the code lock lasts only microseconds.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`Screen.of("Screen 1", 3, 4, 1)` lays out and names every seat in one place, so ids such as C4 are always built the same way.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The service receives its pricing rule and its clock through the constructor, and `Main` is the [[composition-root|composition root]]. Tests pass a manual clock to move time and a gated pricing rule to force the race.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'The four statuses have no behavior of their own, so one `canMoveTo` method on the `BookingStatus` enum is the whole lifecycle. State classes would pay off if each status priced refunds or changed seats in its own way.',
      },
      {
        pattern: 'Singleton',
        why: 'Each test needs a fresh service with its own clock and pricing rule, and a static instance would carry bookings from one test to the next. `Main` creates one service and passes it around.',
      },
      {
        pattern: 'Optimistic Locking',
        why: 'Checking a version only at payment time would let two customers both reach the payment page for seat C2, and one would need a refund. Holding first refuses the second customer before anyone pays.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a seat coming free. A waiting list that tells the next customer would be the natural place for it.',
      },
      {
        pattern: 'Repository',
        why: 'Shows and bookings live in memory inside the service. Keeping them between runs would bring a `BookingRepository` and conditional updates in the database.',
      },
    ],
    sequence: holdSequence,
    states: bookingStates,
    solution,
    solutionNotes: {
      'movieticketbooking/service/BookingService.java:35': 'The comment names the guards: the two indexes and the counter span every show, and each inventory guards what is inside it.',
      'movieticketbooking/service/BookingService.java:38': 'Booking ids come from an AtomicLong, because holds for two different shows run at the same time under two different locks.',
      'movieticketbooking/service/BookingService.java:48': 'putIfAbsent checks and inserts in one atomic step, so two threads listing the same show id cannot both succeed.',
      'movieticketbooking/service/BookingService.java:77': "The screen's layout never changes, so finding the seats needs no lock.",
      'movieticketbooking/service/BookingService.java:78': 'Pricing reads only immutable records, so it runs before the lock, and a slow pricing rule never makes another customer wait.',
      'movieticketbooking/service/BookingService.java:79': 'One lock per show: the SeatInventory itself. It never leaves this class, so no outside code can take it.',
      'movieticketbooking/service/BookingService.java:81': 'The check of the [[check-then-act]], inside the same lock as the claim three lines down.',
      'movieticketbooking/service/BookingService.java:82': 'The id is taken only after the check has passed, so a refused hold uses up no id.',
      'movieticketbooking/service/BookingService.java:84': 'The claim. Checking and claiming are one step for this show, which is what the racing tests prove.',
      'movieticketbooking/service/BookingService.java:94': "Every read applies expiry first, under the show's lock, so no background thread races with customers.",
      'movieticketbooking/service/SeatInventory.java:24': "Guarded by this inventory's own monitor, which BookingService holds around every call that reads or changes a booking.",
      'movieticketbooking/service/SeatInventory.java:82': '[[lazy-expiration|Lazy expiration]]: a hold whose time is up becomes EXPIRED the first time anyone looks at it.',
      'movieticketbooking/service/SeatInventory.java:93': 'remove(seat, id) frees a seat only if this booking still has it; an expired hold\'s seats may already belong to a newer hold.',
      'movieticketbooking/service/SeatInventory.java:101': 'A seat is free when nobody has it, or when its booking no longer counts at this moment.',
      'movieticketbooking/model/Booking.java:34': 'A hold counts strictly before expiresAt; at expiresAt exactly, it has expired.',
      'movieticketbooking/model/Booking.java:42': 'A new record for each move, so a booking someone else holds never changes under them.',
      'movieticketbooking/model/BookingStatus.java:13': 'The whole lifecycle in one switch: a hold may move anywhere, a confirmed booking only to CANCELLED, and the last two are final.',
      'movieticketbooking/Main.java:36': 'Main is the composition root, the only place that names SeatTypePricing.',
      'movieticketbooking/Main.java:69': 'invokeAll returns only when every customer is done, so the summary line never depends on timing.',
    },
    demoOutput: demoOutput('movie-ticket-booking-p3'),
    concurrency: `**What is shared.** Each show's seats and bookings, the index from booking id to show, and the booking counter. One \`hold\` is a [[check-then-act]]: check that every seat is free, then claim them all. Two users who both check before either claims will both get seat C2, and that [[double-booking|double booking]] is exactly what the part 3 tests force.

**What guards it.** One lock per show: each \`SeatInventory\` object is its show's lock, held from the availability check to the last seat claimed in \`hold\`, and for every read and change in \`confirm\`, \`cancel\`, \`booking\` and \`availableSeats\`. Pricing runs before the lock, because it reads only immutable records. The counter is an [[atomic-variable|AtomicLong]] and the two indexes are [[concurrent-hash-map|concurrent maps]], because holds for different shows run at the same time.

**Why a lock per show.** No rule spans two shows, so a show is the natural [[aggregate]] to lock, and a busy premiere never slows down a quiet matinee. A lock per seat would fight multi-seat holds: bob's C1 and C2 would need two locks taken in a fixed [[lock-ordering|order]] to avoid [[deadlock]], and a hold that failed halfway would have to give back the seats it had taken. One lock for the whole cinema would also be correct, but every show would wait for every other, which is too coarse a [[lock-granularity|lock granularity]] for a busy night.

**Why holds, not long locks.** Paying takes seconds or minutes, far too long to keep any lock. The hold is a business-level lock with a time limit, a [[lease]]: the seats stay reserved while the customer pays, and if they walk away the hold simply stops counting at \`expiresAt\`. Expiry happens lazily under the show's lock, so no background thread races with customers.`,
    edgeCases: [
      'A hold looked at exactly at `expiresAt` has expired: confirm throws HoldExpiredException and its seats are free.',
      "An expired hold's seats are taken by someone else, and then its owner tries to confirm: HoldExpiredException, and the new hold keeps the seats.",
      'A hold for C1 and C2 when C2 is taken: nothing is held, and the exception names C2.',
      'Confirming twice, or confirming a cancelled booking: IllegalStateException.',
      'Cancelling a hold whose time is up: IllegalStateException, because EXPIRED is final.',
      'A seat id that is not on the screen, a seat listed twice, or no seats: IllegalArgumentException before anything is priced or held.',
      'The same seat id in two different shows: two separate seats, so both can be sold.',
      'Search with the title in another case, or a date with no shows: a match ignoring case, or an empty list.',
    ],
    testsExplained: [
      {
        test: 'two users race for the same seat: one holds it and the other is refused',
        proves: "Checking and claiming are one step. The test holds both users after they checked, so only a lock around the whole of hold lets the second see C2 taken.",
      },
      {
        test: 'four users race for overlapping pairs of seats, and no seat is ever held twice',
        proves: 'A hold gets all its seats or none even under contention: exactly two of the four pairs win, and every seat has one owner.',
      },
      {
        test: 'two users race for a seat whose hold has just expired, and only one gets it',
        proves: 'An expired hold frees its seat for exactly one newcomer, and lazy expiry happens under the same lock as the claim.',
      },
      {
        test: 'a box-office sale and an online hold race for the same seat, and only one gets it',
        proves: 'book goes through the same guarded path as hold, so the two ways in can never both win.',
      },
      {
        test: 'a hold still counts a second before ten minutes and has expired at ten minutes exactly',
        proves: 'The expiry boundary, tested with a manual clock instead of sleeping.',
      },
      {
        test: "an expired hold's seats go to the next customer, and the old hold cannot be confirmed",
        proves: 'A late payment never steals seats back from the customer who took them after the hold ran out.',
      },
      {
        test: 'a request that includes a taken seat is refused, and none of its seats are booked',
        proves: 'All or nothing: a refusal leaves every seat of the request free.',
      },
      {
        test: 'cancelling a hold whose time is up is refused, because it has already expired',
        proves: 'EXPIRED is final, and the lifecycle refuses moves out of it.',
      },
      {
        test: 'BookingService depends only on the PricingPolicy interface, never on a concrete pricing rule',
        proves: 'An ArchUnit rule shows the service never names SeatTypePricing, so new pricing rules plug in without editing it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if weekend shows cost a quarter more?',
        change:
          'Add `WeekendPricing`, a `PricingPolicy` that wraps another one and adds a percentage when the show starts on a Saturday or a Sunday. Wrapping an object of the same interface to add behavior is the [[decorator-pattern|Decorator pattern]], and `BookingService` does not change: only `Main` builds the new rule around the old one. The racing tests still pass, because pricing runs before the lock and touches nothing shared.',
        before: pickFiles(solution, ['movieticketbooking/Main.java']),
        after: unitFiles(`${EXT}/ext-weekend-pricing`, { only: ['WeekendPricing.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if members get fifteen minutes to pay instead of ten?',
        change:
          'Hold time becomes a second variation point: a `HoldPolicy` interface whose one method, `holdTime(customer)`, says how long a hold lasts, with `MemberHoldPolicy` as the rule. `BookingService` gains a constructor that takes the policy and asks it for each hold; the old constructor passes a policy that always answers `HOLD_TIME`, so every existing caller and test still works. The policy is called before the lock, like pricing.',
        before: pickFiles(solution, ['movieticketbooking/service/BookingService.java', 'movieticketbooking/Main.java']),
        after: unitFiles(`${EXT}/ext-member-holds`, { only: ['HoldPolicy.java', 'MemberHoldPolicy.java', 'BookingService.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'hold or book k seats', time: 'O(k): map lookups, the check and the claims', space: 'O(k) for the booking' },
      { operation: 'availableSeats(showId) on a screen of n seats', time: 'O(n)', space: 'O(n) for the list' },
      { operation: 'confirm, cancel or booking(id)', time: 'O(1) to find it, plus O(k) to free its seats', space: 'O(1)' },
      { operation: 'searchShows over S listed shows', time: 'O(S log S): filter, then sort the matches', space: 'O(S)' },
    ],
    mistakes: [
      'Checking availability and claiming seats in two separate synchronized methods. Each is safe on its own, but another user can claim in between.',
      'Holding a lock while the customer pays. Holds exist so that the slow step happens outside every lock.',
      'A background thread that sweeps expired holds every minute, racing with customers and forcing tests to sleep. Compare `expiresAt` with the clock when you look instead.',
      'Reading `System.currentTimeMillis()` for expiry, so tests have to wait ten real minutes. Inject a `Clock` and move a manual one.',
      'Claiming seats one by one and failing halfway, so a refused hold leaves some of its seats taken.',
      'A booked flag on the shared `Seat` object, so booking A1 for the 6 pm show also blocks it at 9 pm.',
      'Making the service a Singleton or locking on it from outside. A private lock per show is the right size, and it stays private.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Search, free seats and all-or-nothing booking work, with named exceptions and money in cents.',
          'Booking statuses are an enum, and time comes from a clock.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Expiry is lazy and tested with a manual clock, and the allowed moves of the lifecycle live in one place.',
          'Spots the check-then-act in hold and guards the check and the claim with one lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Picks a lock per show and explains why not per seat (multi-seat holds and lock ordering) or global (shows waiting for each other).',
          'Explains the hold as a lease that keeps payment outside the lock, and compares it with an optimistic check at payment time.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two users click the same seat at the same moment. What happens?',
      a: "Both call `hold`, but only one can hold the show's lock. The first checks that C2 is free and claims it inside the lock; the second then finds it taken and gets `SeatUnavailableException`. Without the lock, both would pass the check before either claimed, and the racing tests show exactly that.",
    },
    {
      q: 'Why not keep the lock while the customer pays?',
      a: 'Paying takes seconds or minutes, and every other customer of that show would wait the whole time. The hold is the lock the business needs: it reserves the seats for ten minutes, while the code lock lasts only as long as the check and the claim. `confirm` takes the lock again just long enough to change the status.',
    },
    {
      q: 'How are expired holds cleaned up?',
      a: "Lazily. A hold stores its `expiresAt`, and every call that looks at a seat or a booking compares it with the clock under the show's lock, so an expired hold simply stops counting. No timer thread races with customers, and tests move a manual clock instead of sleeping. A sweeper that drops old bookings to save memory could run later, under the same lock.",
    },
    {
      q: 'Would optimistic locking work instead of holds?',
      a: 'It would stop double booking: each seat carries a version, and payment succeeds only if the version has not changed. But two customers could both reach the payment page for the same seat, and one would be refunded at the last step. A hold turns that into an immediate refusal before anyone pays.',
    },
    {
      q: 'How would this work across several servers?',
      a: 'A Java lock covers only one process. Route every request for a show to the same server, or move the check and the claim into the database as one conditional update that sets a seat\'s holder only where it is free or its hold has expired. The expiry time travels with the row, so lazy expiry still works.',
    },
    {
      q: 'How would you let members hold seats for longer?',
      a: 'Make hold time a `HoldPolicy` that says how long a customer\'s hold lasts, injected like pricing. The service asks it for each hold, and a constructor that defaults to ten minutes keeps every old caller working.',
    },
    {
      q: 'What changes if customers ask for the best two seats instead of picking them?',
      a: "Add a seat selector, a strategy that picks k free seats from the show's free list, such as the most central pair. It has to run inside the show's lock, because its choice stays true only while nobody else can claim.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Search, all-or-nothing holds, expiry and the booking lifecycle behave as the parts describe, the expiry boundary included.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the check and the claim for each show, expiry is applied under it, and ids stay unique across shows.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'responsibilities', item: '`BookingService` stays a thin facade, `SeatInventory` owns a show\'s seats, and the status enum owns the lifecycle.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Unknown shows, seats and bookings, and moves the lifecycle forbids, fail with named exceptions and change nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'extensibility', item: 'Pricing sits behind `PricingPolicy` and time behind `Clock`, both injected.', weight: 10, lessonId: 'dependency-injection' },
    { area: 'patterns', item: 'A facade for the entry point, an enum state machine where behavior does not vary by state, and no Singleton.', weight: 10, lessonId: 'facade' },
    { area: 'encapsulation', item: 'Bookings are immutable records, and the inventories and their locks never leave the service.', weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'A manual clock tests expiry, racing tests force the race with a gate, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'time', item: 'Booking works before holds arrive, and holds work before the locking.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
