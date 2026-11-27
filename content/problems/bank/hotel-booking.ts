import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/hotel-booking';

/** The hotel's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'hotel',
      name: 'Hotel',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'bookedPerNight', type: 'Map<RoomType, Map<LocalDate, Integer>>', isFinal: true },
        { visibility: '-', name: 'bookings', type: 'Map<String, Booking>', isFinal: true },
        { visibility: '-', name: 'pricing', type: 'PricingPolicy', isFinal: true },
        { visibility: '-', name: 'cancellation', type: 'CancellationPolicy', isFinal: true, since: 1 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'nextBookingNumber', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'search', params: 'stay: Stay', returns: 'List<RoomOffer>' },
        { visibility: '+', name: 'book', params: 'guest, type, stay', returns: 'Booking' },
        { visibility: '+', name: 'cancel', params: 'bookingId: String', returns: 'Cancellation', since: 1 },
        { visibility: '+', name: 'findBooking', params: 'bookingId: String', returns: 'Optional<Booking>' },
      ],
    },
    {
      id: 'offer',
      name: 'RoomOffer',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'type', type: 'RoomType', isFinal: true },
        { visibility: '-', name: 'roomsLeft', type: 'int', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'cancellation',
      name: 'Cancellation',
      kind: 'record',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'bookingId', type: 'String', isFinal: true },
        { visibility: '-', name: 'refundCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'booking',
      name: 'Booking',
      kind: 'record',
      x: 50,
      y: 46,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'guest', type: 'String', isFinal: true },
        { visibility: '-', name: 'type', type: 'RoomType', isFinal: true },
        { visibility: '-', name: 'stay', type: 'Stay', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'status', type: 'BookingStatus', isFinal: true, since: 1 },
      ],
      methods: [{ visibility: '+', name: 'cancelled', params: '', returns: 'Booking', since: 1 }],
    },
    {
      id: 'stay',
      name: 'Stay',
      kind: 'record',
      x: 2,
      y: 78,
      fields: [
        { visibility: '-', name: 'checkIn', type: 'LocalDate', isFinal: true },
        { visibility: '-', name: 'checkOut', type: 'LocalDate', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'of', params: 'checkIn, checkOut', returns: 'Stay', isStatic: true },
        { visibility: '+', name: 'nights', params: '', returns: 'List<LocalDate>' },
        { visibility: '+', name: 'nightCount', params: '', returns: 'int' },
      ],
    },
    {
      id: 'type',
      name: 'RoomType',
      kind: 'enum',
      x: 62,
      y: 78,
      constants: ['SINGLE', 'DOUBLE', 'SUITE'],
      fields: [],
      methods: [],
    },
    {
      id: 'status',
      name: 'BookingStatus',
      kind: 'enum',
      x: 100,
      y: 78,
      constants: ['CONFIRMED', 'CANCELLED'],
      fields: [],
      methods: [],
    },
    {
      id: 'pricing',
      name: 'PricingPolicy',
      kind: 'interface',
      x: 150,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'type, stay', returns: 'long', isAbstract: true }],
    },
    {
      id: 'nightly',
      name: 'NightlyRates',
      kind: 'class',
      x: 150,
      y: 18,
      fields: [{ visibility: '-', name: 'centsPerNight', type: 'Map<RoomType, Long>', isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: 'type, stay', returns: 'long' }],
    },
    {
      id: 'policy',
      name: 'CancellationPolicy',
      kind: 'interface',
      x: 150,
      y: 38,
      fields: [],
      methods: [{ visibility: '+', name: 'refundCents', params: 'booking, today', returns: 'long', isAbstract: true }],
    },
    {
      id: 'flexible',
      name: 'FlexibleCancellation',
      kind: 'class',
      x: 130,
      y: 56,
      fields: [],
      methods: [{ visibility: '+', name: 'refundCents', params: 'booking, today', returns: 'long' }],
    },
    {
      id: 'strict',
      name: 'StrictCancellation',
      kind: 'class',
      x: 186,
      y: 56,
      fields: [{ visibility: '-', name: 'DAYS_NOTICE', type: 'long', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'refundCents', params: 'booking, today', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-bookings', from: 'hotel', to: 'booking', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '0..*', field: 'bookings' },
    { id: 'r-offers', from: 'hotel', to: 'offer', kind: 'dependency', label: 'creates' },
    { id: 'r-stay', from: 'booking', to: 'stay', kind: 'association', navigable: true, toMultiplicity: '1', field: 'stay' },
    { id: 'r-type', from: 'booking', to: 'type', kind: 'association', navigable: true, toMultiplicity: '1', field: 'type' },
    { id: 'r-pricing', from: 'hotel', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1', field: 'pricing' },
    { id: 'r-nightly', from: 'nightly', to: 'pricing', kind: 'realization' },
    { id: 'r-status', from: 'booking', to: 'status', kind: 'association', navigable: true, toMultiplicity: '1', field: 'status' },
    { id: 'r-refunds', from: 'hotel', to: 'cancellation', kind: 'dependency', label: 'creates' },
    { id: 'r-policy', from: 'hotel', to: 'policy', kind: 'association', navigable: true, label: 'cancellation', toMultiplicity: '1', field: 'cancellation' },
    { id: 'r-flexible', from: 'flexible', to: 'policy', kind: 'realization' },
    { id: 'r-strict', from: 'strict', to: 'policy', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: search and book. Hotel counts the rooms sold per type and night, and a PricingPolicy prices each stay.',
      add: ['hotel', 'offer', 'booking', 'stay', 'type', 'pricing', 'nightly', 'r-bookings', 'r-offers', 'r-stay', 'r-type', 'r-pricing', 'r-nightly'],
      focus: ['hotel', 'pricing'],
    },
    {
      caption: 'Part 2: cancellations. A second interface decides each refund, and a booking now carries its status.',
      add: ['status', 'cancellation', 'policy', 'flexible', 'strict', 'r-status', 'r-refunds', 'r-policy', 'r-flexible', 'r-strict'],
      focus: ['policy', 'booking'],
    },
    {
      caption: 'Part 3: no new classes. The overbooking limit raises the sellable count, and one private lock guards the hotel for every desk.',
      add: [],
      focus: ['hotel'],
    },
  ],
};

/** Booking one room, as the final solution runs it. */
const bookSequence: SequenceSpec = {
  participants: [
    { id: 'desk', label: 'front desk', kind: 'actor' },
    { id: 'hotel', label: 'hotel: Hotel' },
    { id: 'clock', label: 'clock: Clock' },
    { id: 'pricing', label: 'pricing: NightlyRates' },
    { id: 'booking', label: 'b1: Booking' },
  ],
  messages: [
    {
      from: 'desk',
      to: 'hotel',
      label: 'book("Asha", SINGLE, 24th to 27th)',
      kind: 'sync',
      caption: 'A desk thread asks for one single room for the nights of the 24th, 25th and 26th. The 27th is the check-out day, not a night.',
    },
    { from: 'hotel', to: 'clock', label: 'today?', kind: 'sync', caption: 'Before it takes the lock, the hotel checks the guest name and reads today from the injected clock.' },
    { from: 'clock', to: 'hotel', label: '2026-12-01', kind: 'return', caption: 'The stay starts after today, so it is allowed. In the tests and the demo, a ManualClock decides the date.' },
    {
      from: 'hotel',
      to: 'pricing',
      label: 'priceCents(SINGLE, stay)',
      kind: 'sync',
      caption: 'Now inside its one lock, the hotel has counted the singles left on each night: one. A second desk calling book right now waits at the lock.',
    },
    { from: 'pricing', to: 'hotel', label: '24000', kind: 'return', caption: 'NightlyRates charges three nights at $80.00. The hotel never names NightlyRates; Main chose it.' },
    {
      from: 'hotel',
      to: 'booking',
      label: 'new Booking("B1", "Asha", SINGLE, stay, 24000)',
      kind: 'create',
      caption: 'Still inside the lock, the hotel takes the next id, stores the booking and adds one sold single to each of the three nights.',
    },
    {
      from: 'hotel',
      to: 'desk',
      label: 'B1',
      kind: 'return',
      caption: 'The hotel releases the lock and returns the booking. The waiting desk now counts zero singles left and gets NoAvailabilityException.',
    },
  ],
};

const parts = [
  problemPart('hotel-booking', 1, diagram, {
    requirement: 'Part 1: guests search a range of nights, see which room types are free and at what price, and book one room of a type.',
    brief: `Build \`Hotel\` in \`hotelbooking.service\` and the pricing rule \`NightlyRates\`. \`RoomType\`, \`Stay\`, \`Booking\`, \`RoomOffer\`, \`NoAvailabilityException\`, the \`PricingPolicy\` interface and \`ManualClock\` are given. A \`Stay\` covers the nights from check-in up to, but not including, check-out, and \`Stay.of("2026-12-24", "2026-12-27")\` is three nights. The tests call:

- \`new Hotel(Map<RoomType, Integer> rooms, PricingPolicy pricing, Clock clock)\`: how many rooms of each type the hotel has. A type missing from the map has none. Throw \`IllegalArgumentException\` for a negative count.
- \`List<RoomOffer> search(Stay stay)\` lists every room type with a room free on each night of the stay, in \`RoomType\` order. \`roomsLeft\` is the smallest number free on any one night, and the price is \`pricing.priceCents(type, stay)\`.
- \`Booking book(String guest, RoomType type, Stay stay)\` takes one room of the type for every night of the stay, at the policy's price. Booking ids are \`"B1"\`, \`"B2"\` and so on.
- \`Optional<Booking> findBooking(String bookingId)\` finds a booking by its id.
- \`new NightlyRates(Map<RoomType, Long> centsPerNight)\` charges the type's rate for each night. Throw \`IllegalArgumentException\` when a type has no rate or a negative one.

Throw \`NoAvailabilityException\` when any night of the stay is full; a refused booking changes nothing and uses up no id. A stay that starts before today, by the clock, throws \`IllegalArgumentException\` from both \`search\` and \`book\`, and so does a blank guest name (a null one throws \`NullPointerException\`). A design check makes sure \`Hotel\` names only \`PricingPolicy\`, never \`NightlyRates\`.`,
    hints: [
      'Guests book a room type, not a room number, so you need no room objects. Count how many rooms of each type are sold on each night, and a stay is free when every one of its nights has a room left.',
      'A map from room type to a map from date to rooms sold answers every question: `stay.nights()` lists the dates, and the rooms left for a stay is the smallest "rooms minus sold" over those dates.',
      'In `book`, run every check first (the guest, the date, then the rooms left), then price the stay, take the id with `"B" + nextBookingNumber++`, store the booking and add one to each night with `merge(night, 1, Integer::sum)`.',
    ],
    solutionNotes:
      'The hotel sells types, so its inventory is a count per type and night, not a calendar per room. The rooms left for a stay is the minimum over its nights, and the [[half-open-interval|half-open]] `Stay` makes back-to-back stays share no night. Every check runs before any change, so a refused booking leaves no trace and uses no id.',
    openFirst: 'hotelbooking/service/Hotel.java',
  }),
  problemPart('hotel-booking', 2, diagram, {
    requirement: 'Part 2: guests may cancel, and each rate comes with its own cancellation policy that decides the refund.',
    brief: `Refund rules will keep changing, so the given \`CancellationPolicy\` interface, \`long refundCents(Booking booking, LocalDate today)\`, is the [[variation-point|variation point]]. \`BookingStatus\`, \`Cancellation\` and \`BookingNotFoundException\` are given, and \`Booking\` now carries a status: a new booking is \`CONFIRMED\`, and \`booking.cancelled()\` returns the same booking marked \`CANCELLED\`.

- Replace the constructor with \`Hotel(Map<RoomType, Integer> rooms, PricingPolicy pricing, CancellationPolicy cancellation, Clock clock)\`.
- \`Cancellation cancel(String bookingId)\` frees the booking's nights and returns the refund the policy gives for today's date. \`findBooking\` still finds the booking, now \`CANCELLED\`.
- \`FlexibleCancellation\` refunds the whole price before the check-in day, and nothing from the check-in day on.
- \`StrictCancellation\` refunds half the price, rounded down to the cent, when check-in is seven or more days away, and nothing after that.

Throw \`BookingNotFoundException\` for an unknown id. Throw \`IllegalStateException\` for a booking that is already cancelled, for a stay that is over (today is the check-out date or later), and for a refund below zero or above the price; a refused cancel changes nothing. A design check makes sure \`Hotel\` names only the two interfaces, and the part 1 rules still hold.`,
    hints: [
      'The refund depends on the policy and on the date, so the hotel reads today from its clock and asks the policy. The hotel itself only checks that the answer fits between zero and the price.',
      '`Booking` is a record, so you never change one: put `booking.cancelled()` in the map under the same id, then take one sold room off each of its nights.',
      'Write the four refusals as guard clauses at the top of `cancel`, before anything changes. For the strict rule, `ChronoUnit.DAYS.between(today, checkIn) >= 7` is "a week or more ahead".',
    ],
    solutionNotes:
      'The refund rule moved behind `CancellationPolicy`, injected beside `PricingPolicy`, so `Hotel` knows neither the flexible nor the strict rule. A cancelled booking is a new immutable record under the same id, and freeing its nights reuses the helper that `book` uses with the opposite sign. The hotel checks the policy\'s answer, so a buggy rule can fail a cancel but never pay more than the guest paid.',
    openFirst: 'hotelbooking/service/Hotel.java',
  }),
  problemPart('hotel-booking', 3, diagram, {
    requirement: 'Part 3: three front desks and the website now book at the same time, and the hotel may sell a few rooms more than it has.',
    brief: `The manager allows [[overbooking]], because some guests always cancel, and every desk runs on its own thread.

- Replace the constructor with \`Hotel(Map<RoomType, Integer> rooms, int overbookingLimit, PricingPolicy pricing, CancellationPolicy cancellation, Clock clock)\`. Each type with at least one room may sell \`overbookingLimit\` extra rooms on every night, and a type with no rooms is never sold. Throw \`IllegalArgumentException\` for a negative limit.
- \`search\` counts the extra rooms among the rooms left, and the limit applies to each night separately.
- Make every public method of \`Hotel\` safe to call from several threads at once. A night never sells more rooms than it may, no two bookings share an id, and a booking is refunded at most once: the second of two cancels gets \`IllegalStateException\`.

The racing tests hold each desk inside \`PricingPolicy.priceCents\` (or \`CancellationPolicy.refundCents\` for cancels) until every desk has got there or is waiting for a lock. Without a guard, every desk has already counted a free room by then. The part 1 and part 2 rules still hold.`,
    hints: [
      'Booking is a [[check-then-act]]: count the rooms left on each night, then record the booking. Ask what another desk could do between the two, and the same for checking and changing a booking\'s status in `cancel`.',
      'Guard the nightly counts, the bookings and the id counter with one lock. Hold it from the count to the last update in `book`, and from the status check to the last update in `cancel`.',
      'A `private final Object lock` with `synchronized (lock)` blocks in `search`, `book`, `cancel` and `findBooking` is enough. Pricing may run inside the lock or before it, but a locked check followed by a separately locked update brings the race straight back.',
    ],
    solutionNotes:
      'One private lock guards the nightly counts, the bookings and the id counter, and `book` holds it from the count to the last update, so the check-then-act is one atomic step. `cancel` checks the status and frees the nights under the same lock, so a booking is refunded once. The overbooking limit is only a bigger sellable count per type, worked out once in the constructor.',
    openFirst: 'hotelbooking/service/Hotel.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'hotel-booking',
  number: 22,
  title: 'Hotel booking',
  tier: 2,
  styles: ['OOD'],
  minutes: 45,
  prompt: 'Design the booking system for a hotel. Guests look for rooms on the nights they want, book one, and sometimes cancel.',
  askTheInterviewer: [
    {
      q: 'Do guests book a particular room, or a room of a type?',
      answer: 'A room type for a range of nights. Which room number they get is settled at check-in, outside this round.',
      importance: 'mustAsk',
      why: 'It decides the whole inventory model: a count of rooms sold per type and night, instead of a calendar for every room. Booking by type is far less code and answers every search with arithmetic.',
    },
    {
      q: 'Is the check-out day one of the nights of a stay?',
      answer: 'No. A stay from the 24th to the 27th is the nights of the 24th, 25th and 26th, and the next guest can check in on the 27th.',
      importance: 'mustAsk',
      why: 'It makes a stay a [[half-open-interval|half-open interval]]. Get it wrong and every back-to-back booking is refused, or one night is sold twice.',
    },
    {
      q: 'How is a stay priced?',
      answer: 'A rate per night for each room type, for now. Weekend and seasonal prices are already being discussed.',
      importance: 'mustAsk',
      why: '"For now" marks pricing as a [[variation-point|variation point]], so a `PricingPolicy` interface earns its place, and money stays in `long` cents.',
    },
    {
      q: 'What does a guest get back when they cancel?',
      answer: 'It depends on the rate they booked. Some rates refund everything before the check-in day; strict rates refund half up to a week ahead, then nothing.',
      importance: 'mustAsk',
      why: 'A second rule that varies, so a second interface, `CancellationPolicy`. The refund depends on the date, which calls for an injected [[clock]].',
    },
    {
      q: 'Can several desks, and the website, book at the same time?',
      answer: 'Yes. Three front desks and the website all sell the same rooms at once.',
      importance: 'mustAsk',
      why: 'It makes the nightly counts [[shared-mutable-state|shared mutable state]]. Skip this question and you can design a hotel that sells its last room to two guests.',
    },
    {
      q: 'Does the hotel ever sell more rooms than it has?',
      answer: 'A few, yes. The manager sets an overbooking limit, because some guests always cancel, but never beyond it.',
      importance: 'useful',
      why: 'It changes one number in the inventory rule, the rooms that may be sold per night, and it raises the stakes of the race: the limit must hold under every interleaving.',
    },
    {
      q: 'What should a search show for each room type?',
      answer: 'How many rooms are left for the whole stay and the price of the whole stay. Leave out types that are full on any night.',
      importance: 'useful',
      why: 'It defines `RoomOffer` as a small [[value-object|value object]] and says "rooms left" means the smallest number free on any one night.',
    },
    {
      q: 'Can a guest book a stay that starts in the past?',
      answer: 'No. A stay starts today or later.',
      importance: 'useful',
      why: 'One guard clause, but it needs today from the injected clock, so tests can pin the date.',
    },
    {
      q: 'Can one booking hold several rooms?',
      answer: 'Not today. One booking is one room of one type, and a family books twice.',
      importance: 'useful',
      why: 'It keeps `book` to one type and one count per night. Several rooms per booking would make every check and refund work on a list.',
    },
    {
      q: 'Do we take the payment?',
      answer: 'No. The hotel records the price and the refund, and another system moves the money.',
      importance: 'useful',
      why: 'It takes payment out of the round: a refund is a number on a `Cancellation`, not a call to a bank.',
    },
    {
      q: 'Do bookings need to survive a restart?',
      answer: 'No. Keep everything in memory for this round.',
      importance: 'useful',
      why: 'It lets the hotel keep its counts and bookings in maps instead of a repository and a database.',
    },
    {
      q: 'What should the confirmation email say?',
      answer: 'Another team writes the emails.',
      importance: 'irrelevant',
      why: 'Your design ends at returning a `Booking`. Whatever the email says, no class changes.',
    },
    {
      q: 'Should the search results show photos of the rooms?',
      answer: 'That is up to the website.',
      importance: 'irrelevant',
      why: 'Photos are presentation, and nothing in the booking model depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Search a stay and list each room type with a room free on every night, how many are left, and the price of the whole stay.',
        'Book one room of a type for a stay of whole nights, and refuse the booking when any night is full.',
        "Cancel a booking, refund what its cancellation policy allows for today's date, and sell its nights again.",
        'Sell up to an overbooking limit of extra rooms of each type on each night, and never more.',
        'Let several desks book and cancel at the same time without selling past the limit or refunding a booking twice.',
      ],
      nonFunctional: [
        'Extensible: new pricing and cancellation rules plug in without editing `Hotel`.',
        'Thread-safe: every public method of `Hotel` can be called from several desk threads at once.',
        'In-memory storage only, with dates from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Assigning room numbers, and checking guests in and out at the desk.',
        'Taking payment, and sending confirmation emails.',
        'Several hotels in one system, and keeping bookings across restarts.',
      ],
    },
    useCases: [
      'A guest searches the nights of a stay and sees every room type that is free, with the rooms left and the price of the whole stay.',
      'A guest books a double for three nights and gets a booking id and the price agreed at that moment.',
      'A guest cancels, the hotel refunds what the policy allows for that day, and the nights go back on sale.',
      'Three desks sell the last rooms of a busy night at the same moment, and no night is sold past its limit.',
    ],
    api: [
      {
        signature: 'Hotel(Map<RoomType, Integer> rooms, int overbookingLimit, PricingPolicy pricing, CancellationPolicy cancellation, Clock clock)',
        description: 'Builds the hotel from its room counts and its two rules. Throws IllegalArgumentException for a negative count or limit, and NullPointerException for a missing collaborator.',
      },
      {
        signature: 'List<RoomOffer> search(Stay stay)',
        description: 'Each room type with a room left on every night of the stay, in RoomType order, with the rooms left and the price. Throws IllegalArgumentException for a stay in the past.',
      },
      {
        signature: 'Booking book(String guest, RoomType type, Stay stay)',
        description: 'Takes one room of the type for every night and returns the confirmed booking. Throws NoAvailabilityException when any night is full, and is safe to call from any desk.',
      },
      {
        signature: 'Cancellation cancel(String bookingId)',
        description: "Frees the booking's nights and returns the refund its policy allows today. Throws BookingNotFoundException, or IllegalStateException for a cancelled booking or a stay that is over.",
      },
      {
        signature: 'Optional<Booking> findBooking(String bookingId)',
        description: 'The booking as it stands now, confirmed or cancelled, or empty for an unknown id.',
      },
      {
        signature: 'long priceCents(RoomType type, Stay stay)',
        description: "PricingPolicy's one method: the price of the whole stay in one room of the type, in cents.",
      },
      {
        signature: 'long refundCents(Booking booking, LocalDate today)',
        description: "CancellationPolicy's one method: how much of the price comes back if the booking is cancelled today.",
      },
    ],
    entities: [
      { name: 'Hotel', why: 'The service every desk calls. It owns the rooms sold per type and night, and one lock guards it.' },
      { name: 'Stay', why: 'The nights from check-in up to check-out, which the record lists for the counts.' },
      { name: 'RoomType', why: 'The closed set of room kinds the hotel sells, an enum that keys every count.' },
      { name: 'Booking', why: 'One guest, one room type, one stay and the price agreed; an immutable record with a status.' },
      { name: 'BookingStatus', why: 'Confirmed or cancelled: whether the booking still holds its nights.' },
      { name: 'RoomOffer', why: 'One line of a search result: a type, the rooms left and the price of the stay.' },
      { name: 'Cancellation', why: 'What a cancel gave back: the booking id and the refund in cents.' },
      { name: 'PricingPolicy', why: 'The variation point for prices; NightlyRates is the rule today.' },
      { name: 'CancellationPolicy', why: 'The variation point for refunds; flexible and strict rules plug in here.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Two rules vary on their own schedules: how a stay is priced and how a cancellation is refunded. Each sits behind a one-method interface, `PricingPolicy` and `CancellationPolicy`, injected into `Hotel`, so a new rate plan is a new class and the hotel never changes.',
      },
      {
        pattern: 'Value Object',
        why: '`Stay`, `Booking`, `RoomOffer` and `Cancellation` are immutable [[record|records]]. A cancel puts a new `Booking` in the map instead of changing the old one, so a desk holding the old one never sees half a change.',
      },
      {
        pattern: 'Dependency Injection',
        why: '`Hotel` receives both policies and its clock through the constructor, and `Main` is the [[composition-root|composition root]] that chooses them. The racing tests inject a gated pricing rule the same way.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`Stay.of("2026-12-24", "2026-12-27")` reads like the dates a guest types, and the compact constructor still refuses a check-out that is not after the check-in.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One hotel today is not a rule of the domain, and a static instance would carry bookings from one test into the next. Each racing test needs a fresh hotel with its own gated policy, so `Main` creates the hotel and passes it on.',
      },
      {
        pattern: 'State',
        why: 'A booking has two statuses and one way between them, and only `cancel` cares. An enum and one guard clause say it all; the State pattern pays when each state behaves differently in several methods.',
      },
      {
        pattern: 'Decorator',
        why: 'None of the three parts stacks rules. The weekend-surcharge extension does: `WeekendSurcharge` wraps any `PricingPolicy` and adds to its price.',
      },
      {
        pattern: 'Repository',
        why: 'Bookings live only as long as the hotel, in maps that change together with the counts under one lock. If other services had to search bookings, a `BookingRepository` would be the next step.',
      },
    ],
    sequence: bookSequence,
    solution,
    solutionNotes: {
      'hotelbooking/service/Hotel.java:28': 'A private lock object, not `this`, so no code outside the hotel can take it and stall the desks.',
      'hotelbooking/service/Hotel.java:33': 'The counts, the bookings and the id counter change together, so one lock guards all three. With a lock per map, a desk could see a booking whose nights are not counted yet.',
      'hotelbooking/service/Hotel.java:49': 'The [[overbooking]] limit is worked out once: a type sells its rooms plus the limit, and a type with no rooms sells none.',
      'hotelbooking/service/Hotel.java:77': 'The whole check-then-act sits in one synchronized block: counting the rooms left, pricing, taking the id and recording the nights.',
      'hotelbooking/service/Hotel.java:81': 'Pricing runs inside the lock here because it sits between the check and the record. A pure rule could also run before the lock, but never between two separately locked blocks.',
      'hotelbooking/service/Hotel.java:82': 'The id counter shares the lock, so two desks never hand out the same booking id, and a refused booking uses none.',
      'hotelbooking/service/Hotel.java:92': 'The status check and the update share one lock, so two desks cancelling the same booking get one refund and one IllegalStateException.',
      'hotelbooking/service/Hotel.java:105': "The hotel checks the policy's answer. A buggy rule can fail a cancel, but it can never refund more than the guest paid.",
      'hotelbooking/service/Hotel.java:134': 'The rooms left for a stay is the smallest number free on any of its nights, which is why the limit holds for each night separately.',
      'hotelbooking/model/Stay.java:28': '`datesUntil` stops before the check-out date, so the stay is half-open and a guest can check in on the day another checks out.',
      'hotelbooking/model/Booking.java:24': 'A cancel builds a new record instead of changing this one, so a booking never changes under a desk that is reading it.',
      'hotelbooking/strategy/StrictCancellation.java:14': 'Integer division rounds half of an odd price down to the cent, and exactly seven days ahead still counts as a week.',
      'hotelbooking/Main.java:50': 'One single room with an overbooking limit of one: of six guests, exactly two may book.',
      'hotelbooking/Main.java:65': '`invokeAll` returns only when every desk has finished, so the summary line never depends on timing.',
    },
    demoOutput: demoOutput('hotel-booking-p3'),
    concurrency: `**What is shared.** The rooms sold per type and night, the bookings and the id counter. Every desk reads and changes them, and one \`book\` is a [[check-then-act]]: count the rooms left on each night of the stay, then record the booking. Two desks that both count before either records will both see the last room free, and that is the [[race-condition|race]] the part 3 tests force by holding each desk inside the pricing call.

**What guards it.** One private lock object inside \`Hotel\`. \`book\` holds it from the count to the last update, so counting and recording are one atomic step, and \`cancel\` holds it from the status check to freeing the nights, so a booking is refunded once. \`search\` and \`findBooking\` take the same lock, so they never see a booking whose nights are not counted yet.

**Why one lock for the whole hotel.** [[lock-granularity|Lock granularity]] trades simplicity against desks working in parallel. A booking takes microseconds, and a few desks book a few times a minute, so one lock costs nothing you could measure. A lock per night would fight the stay itself, which spans several nights, so every booking would need several locks taken in a fixed [[lock-ordering|order]] to avoid [[deadlock]].

**When to split it.** Every booking touches exactly one room type, so a lock per type is the natural split if desks ever wait, and the lock-per-room-type extension shows it. Pricing reads no shared state, so it may move before the lock, but splitting \`book\` into a locked check and a separately locked update brings the race straight back. With a database, the same rule becomes one transaction per booking, or [[optimistic-locking|optimistic locking]] with a version per night.`,
    edgeCases: [
      'A stay that starts on the day another checks out: the nights are half-open, so the 27th is free for the next guest.',
      'A room type that is full on one night of the stay is left out of the search, even if every other night has rooms.',
      'A refused booking changes no count and uses no booking id, so the next booking still gets the next number.',
      'A flexible booking cancelled on its check-in day refunds nothing, but its nights still go back on sale.',
      'A cancel on or after the check-out date: IllegalStateException, and the booking stays CONFIRMED.',
      'A cancellation policy that answers more than the price, or less than zero: IllegalStateException, and nothing changes.',
      'A room type with no rooms is never sold, whatever the overbooking limit.',
      'Strict cancellation exactly seven days before check-in still refunds half; six days ahead refunds nothing.',
    ],
    testsExplained: [
      {
        test: 'two guests race for the last room: one books it and the other is refused',
        proves: 'Counting and recording are one atomic step. The test holds both desks inside the pricing call, after they counted, so only a lock around the whole of `book` lets the second desk see the room taken.',
      },
      {
        test: 'four guests race for three sellable rooms: three book and one is refused',
        proves: 'The overbooking limit holds under a race, and the ids B1 to B3 show that no id is handed out twice or wasted on the refused guest.',
      },
      {
        test: 'two desks cancel the same booking at once: one refund, and the other is refused',
        proves: 'The status check and the update in `cancel` share one lock, so one booking can never be refunded twice.',
      },
      {
        test: 'guests racing for different nights of the one room all get it',
        proves: 'The guard serializes desks without refusing anyone wrongly: stays that share no night all fit in one room.',
      },
      {
        test: 'a stay may start on the day another one checks out',
        proves: 'A stay is half-open: the check-out date is not one of its nights.',
      },
      {
        test: 'the limit applies to each night separately',
        proves: 'Rooms left is worked out per night, so two overlapping stays can fill the middle night while the first night still has a room.',
      },
      {
        test: 'a refund larger than the price is refused, and the booking stays confirmed',
        proves: "The hotel checks a plug-in's answer instead of trusting it, and a refused cancel leaves no trace.",
      },
      {
        test: 'Hotel depends only on the PricingPolicy and CancellationPolicy interfaces, never on a concrete rule',
        proves: 'An ArchUnit rule shows that `Hotel` never names a concrete policy, so new rate plans plug in without editing it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if Friday and Saturday nights cost 25% more?',
        change:
          'Add one class, `WeekendSurcharge`, that implements `PricingPolicy` and wraps another: it asks the wrapped rule for each night on its own and adds 25% to the Friday and Saturday nights. Wrapping an object of the same interface to add behavior is the [[decorator-pattern|Decorator pattern]], so the surcharge works on top of any rate plan. `Main` builds it around `NightlyRates`, and `Hotel` does not change, which is the [[open-closed-principle|Open/Closed Principle]] at work.',
        before: pickFiles(solution, ['hotelbooking/Main.java']),
        after: unitFiles(`${EXT}/ext-weekend-surcharge`, { only: ['WeekendSurcharge.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a big hotel finds its desks waiting on the one lock?',
        change:
          'Every booking touches exactly one room type, so give each type its own lock in an `EnumMap`. `book` and the nightly counts of a type use that type\'s lock, the bookings move to a `ConcurrentHashMap`, and the id counter becomes an `AtomicLong`, because desks selling different types no longer share a lock. `cancel` looks the booking up, then takes the lock of its type and checks the status again inside it. The racing tests still pass, and a new test shows a desk selling a double finishing while another desk is stuck pricing a single.',
        before: pickFiles(solution, ['hotelbooking/service/Hotel.java']),
        after: unitFiles(`${EXT}/ext-lock-per-room-type`, { only: ['Hotel.java', 'RoomTypeLocksTest.java'] }),
      },
    ],
    complexity: [
      { operation: 'book, for a stay of N nights', time: 'O(N): one count lookup and one update per night', space: 'O(N) for the list of nights' },
      { operation: 'search, with T room types', time: 'O(T × N)', space: 'O(T) for the offers' },
      { operation: 'cancel', time: 'O(N): one update per night', space: 'O(N)' },
      { operation: 'findBooking', time: 'O(1) on average: one hash map lookup', space: 'O(1)' },
    ],
    mistakes: [
      'Treating a stay as a closed range that includes the check-out day. A guest checking in on the day another checks out is then refused, or the overlap check needs off-by-one fixes everywhere.',
      'Giving every room its own list of booked date ranges and scanning for overlaps, when guests book types. A count per type and night answers every question with arithmetic.',
      'Locking the check and the update in two separate synchronized blocks, often to move pricing out of the lock. Two desks then both pass the check before either records.',
      'Swapping `HashMap` for `ConcurrentHashMap` and the counter for an `AtomicLong`, then calling the hotel thread-safe. Each piece is safe alone, but "is a room left? then take it" spans several calls.',
      'A setter that changes a booking\'s status in place, so a desk reading the booking can see it half cancelled. Replace the immutable record instead.',
      'Money as `double` dollars, or today from `LocalDate.now()` with no clock. Use `long` cents and an injected `Clock`, or the refund tests cannot pin the date.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Search, book and cancel work, with an enum for room types and a record for the stay.',
          'Full nights and bad input fail with named exceptions, and money is kept in cents.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Counts per type and night instead of per-room calendars, and a half-open stay asked about up front.',
          'Pricing and refunds behind injected interfaces, and the check-then-act in `book` guarded by one lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why one lock is the right size, where pricing may sit relative to it, and when a lock per room type pays.',
          'Checks the policy\'s answers, makes cancel safe against a double refund, and maps the design onto database transactions.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two guests at two desks want the last single room for the same nights. What happens?',
      a: "Both desks call `book`, but only one can hold the hotel's lock. The first counts one room left, prices the stay and records the booking inside the lock; the second then counts zero and gets `NoAvailabilityException`. Without the lock both would count the room as free before either recorded it, and the racing test shows exactly that.",
    },
    {
      q: 'How would you add weekend or seasonal prices?',
      a: 'Write another `PricingPolicy`, such as a `WeekendSurcharge` that wraps the nightly rates and prices each night on its own, then wire it in `Main`. `Hotel` does not change, because it only knows the interface.',
    },
    {
      q: 'How would you give guests actual room numbers?',
      a: 'Keep selling by type, and assign a room at check-in: a `RoomAssigner` picks a free room of the booked type for the stay. Assigning at booking time instead would mean a calendar per room and moving guests around to fit later bookings.',
    },
    {
      q: 'Why not a lock per night, so different nights book in parallel?',
      a: 'A stay spans several nights, so every booking would need several locks at once, taken in date order to avoid deadlock, and a cancel the same. A lock per room type is a cleaner split, because a booking touches exactly one type.',
    },
    {
      q: 'How would you add a waitlist for a sold-out night?',
      a: 'Let the hotel tell listeners when a cancel frees nights, which is the Observer pattern, and have a `Waitlist` offer the room to the first guest waiting for those nights. Collect the freed nights inside the lock but notify after releasing it, so a slow listener never stalls the desks.',
    },
    {
      q: 'What changes if bookings live in a database?',
      a: 'The lock becomes a transaction: count and insert in one transaction per booking, with a row per type and night and a check that the sold count stays under the limit. Optimistic locking with a version on each night row works too, retrying when another booking wins.',
    },
    {
      q: 'How would each room type get its own overbooking limit?',
      a: 'Take a map of limits instead of one number, and add each type\'s limit to its room count in the constructor. Nothing else changes, because every check already works on the sellable count per type.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Search, book and cancel follow the rules: half-open stays, rooms left per night, refunds by policy, and refusals that change nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the whole check-then-act in `book` and in `cancel`, so the limit holds and no booking is refunded twice.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Pricing and refunds sit behind `PricingPolicy` and `CancellationPolicy`, injected into the hotel.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy where the rules vary, and no Singleton or State pattern where an enum and a guard do.', weight: 10, lessonId: 'strategy' },
    { area: 'responsibilities', item: '`Hotel` owns the counts and the bookings; `Stay` owns its nights, and the policies own their rules.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Past stays, blank names, unknown ids and bad refunds fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state: bookings and stays are immutable records, and the counts are private.', weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests pin the date with a manual clock and force the race with a gated policy, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
