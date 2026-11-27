import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('service-layer-book');

export const serviceLayerBookExercise: Exercise = {
  id: 'service-layer-book',
  kind: 'kata',
  title: 'Conduct the booking use case in BookingService.book()',
  minutes: 15,
  openFirst: 'dailygrind/bookings/BookingService.java',
  lessonId: 'service-layer',
  brief: `Daily Grind's upstairs tables are booked through \`BookingService\`, whose \`book\` method is still empty. Every rule it needs already lives somewhere else: \`Table.fits\` and \`FloorPlan.bestTableFor\` own the seating rule, and a \`DepositPolicy\` owns the deposit. Your job is the conducting.

Write \`book(customer, partySize, start)\` so that it, in this order:

1. rejects a \`start\` that is not after the current time with \`IllegalArgumentException\`, reading the time from the injected \`Clock\` with \`LocalDateTime.now(clock)\`;
2. collects the numbers of the tables already booked that evening, from \`bookings.findByDate(start.toLocalDate())\`;
3. asks \`floorPlan.bestTableFor(partySize, taken)\` for a table, and throws \`NoTableFreeException\` when it finds none;
4. asks the deposit policy for the deposit;
5. builds the \`Booking\` with \`bookings.nextId()\`, saves it, and calls \`notifier.bookingConfirmed(booking)\`;
6. returns the booking.

When a booking fails, nothing may be saved and nobody may be told. Design checks confirm that the service asks the floor plan rather than comparing seats itself, and that it keeps no state of its own. Leave \`Table\` and \`FloorPlan\` as they are.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.bookings.Main',
  hints: [
    'Start with the guard: `if (!start.isAfter(LocalDateTime.now(clock))) throw new IllegalArgumentException(...)`. Checking first means a bad request changes nothing.',
    'The taken tables are `bookings.findByDate(start.toLocalDate()).stream().map(Booking::tableNumber).collect(Collectors.toSet())`. Pass that set to `floorPlan.bestTableFor(partySize, taken)` and finish with `.orElseThrow(() -> new NoTableFreeException(partySize))`.',
    'Then `long depositCents = deposits.depositCents(partySize);`, `new Booking(bookings.nextId(), customer, partySize, table.number(), start, depositCents)`, `bookings.save(booking)`, `notifier.bookingConfirmed(booking)`, and return it. Save and notify come last, after every check has passed.',
  ],
  solutionNotes: `The finished method reads like a score: check the time, find the taken tables, ask the floor plan, ask the deposit policy, then build, save, confirm and return. Each line is a cue to an object that owns the decision. The service never compares seats or computes a deposit, so when the seating rule or the deposit changes, \`BookingService\` does not.

The order matters as much as the cues. Both ways a booking can fail, a time in the past and no free table, are discovered before anything is saved or sent, so a failed booking leaves no trace. The time comes from the injected clock, which is how the tests can say "it is Friday noon". All five fields are final collaborators, so one \`BookingService\` can serve every till at once, with each booking's details in local variables.`,
  testLessons: {
    'dailygrind.bookings.BookingServiceTest': 'service-layer',
    'dailygrind.bookings.BookingServiceHiddenTest': 'service-layer',
    'dailygrind.bookings.ServiceDesignTest': 'service-layer',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'BookingService',
        kind: 'class',
        x: 2,
        y: 1,
        fields: [
          { visibility: '-', name: 'floorPlan', type: 'FloorPlan', isFinal: true },
          { visibility: '-', name: 'bookings', type: 'BookingRepository', isFinal: true },
          { visibility: '-', name: 'deposits', type: 'DepositPolicy', isFinal: true },
          { visibility: '-', name: 'notifier', type: 'Notifier', isFinal: true },
          { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'book', params: 'customer, partySize, start', returns: 'Booking' }],
      },
      {
        id: 'plan',
        name: 'FloorPlan',
        kind: 'class',
        x: 58,
        y: 0,
        fields: [{ visibility: '-', name: 'tables', type: 'List<Table>', isFinal: true }],
        methods: [{ visibility: '+', name: 'bestTableFor', params: 'partySize, taken', returns: 'Optional<Table>' }],
      },
      {
        id: 'table',
        name: 'Table',
        kind: 'record',
        x: 58,
        y: 16,
        fields: [
          { visibility: '-', name: 'number', type: 'int', isFinal: true },
          { visibility: '-', name: 'seats', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'fits', params: 'partySize: int', returns: 'boolean' }],
      },
      {
        id: 'policy',
        name: 'DepositPolicy',
        kind: 'interface',
        x: 2,
        y: 26,
        fields: [],
        methods: [{ visibility: '+', name: 'depositCents', params: 'partySize: int', returns: 'long', isAbstract: true }],
      },
      {
        id: 'notifier',
        name: 'Notifier',
        kind: 'interface',
        x: 40,
        y: 34,
        fields: [],
        methods: [{ visibility: '+', name: 'bookingConfirmed', params: 'booking: Booking', returns: 'void', isAbstract: true }],
      },
    ],
    relations: [
      { id: 's-plan', from: 'service', to: 'plan', kind: 'association', navigable: true, label: 'floorPlan' },
      { id: 'plan-table', from: 'plan', to: 'table', kind: 'aggregation', label: 'tables', toMultiplicity: '*' },
      { id: 's-policy', from: 'service', to: 'policy', kind: 'association', navigable: true, label: 'deposits' },
      { id: 's-notifier', from: 'service', to: 'notifier', kind: 'association', navigable: true, label: 'notifier' },
    ],
  },
};

export default serviceLayerBookExercise;
