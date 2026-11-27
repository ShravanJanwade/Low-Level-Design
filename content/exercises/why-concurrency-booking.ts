import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('why-concurrency-booking');

export const whyConcurrencyBookingExercise: Exercise = {
  id: 'why-concurrency-booking',
  kind: 'concurrency',
  title: 'Spot the shared state in a booking service',
  minutes: 15,
  openFirst: 'dailygrind/workshops/BookingService.java',
  lessonId: 'why-concurrency',
  brief: `Daily Grind sells seats for its latte-art workshop through the app, and one \`BookingService\` handles every customer's request, each on its own thread. It works one booking at a time. Press Run: Maya and Sam tap "book seat A1" at the same moment, the card provider takes a moment to answer, and both of them get the seat.

Make the service safe for many customers at once:

- first, spot the shared mutable state: which fields are reached by every request and also change? Leave the fields that never change as they are;
- two customers booking the same seat at the same moment: exactly one gets it, and the other gets \`SeatTakenException\`;
- two customers booking different seats at the same moment both succeed, with different references;
- \`bookingFor\` and \`takingsCents\` always agree with the bookings made, and a declined card still books nothing.

The simplest tool is enough: \`synchronized\` methods, so that checking the seat, taking a reference and recording the booking happen as one step. \`PaymentGateway\`, \`Booking\` and \`SeatTakenException\` are written for you; leave them as they are. The tests tagged \`concurrency\` run 50 times, and they hold the card provider at a gate until both customers are in place, so the race shows up on every run until it is fixed.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.workshops.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Sort the fields into two groups. `seats`, `priceCents` and `payments` are set once in the constructor and never change, so threads can share them freely. `bookings`, `nextNumber` and `takingsCents` change on every booking, and every request reaches them: that is the shared mutable state.',
    'The bug is a gap: `book` checks the seat and reads `nextNumber`, then calls the card provider, and only afterwards records the booking. Another customer’s thread can run in that gap, see the seat still free, and read the same number.',
    'Add `synchronized` to `book`, `bookingFor` and `takingsCents`. Then only one thread at a time runs any of them on this service, so the check, the reference and the update become one step, and readers always see finished bookings.',
  ],
  solutionNotes: `The shared mutable state is the \`bookings\` map, \`nextNumber\` and \`takingsCents\`: one service serves every request, and each booking changes all three. The seat list, the price and the gateway never change after the constructor, so they need no lock. Making \`book\` \`synchronized\` turns the check, the reference and the update into one critical section; making \`bookingFor\` and \`takingsCents\` \`synchronized\` too means a reader never sees a half-recorded booking or an old total.

That is a correct entry-level answer, and it has a cost the tests show: while one customer's card is being charged, every other booking waits, even for a different seat. A mid-level answer keeps the critical section short. Claim the seat and the reference under the lock, charge the card outside it, then record the booking, and give the seat back if the charge fails. The hidden test with a declined card checks that last part for either design.`,
  testLessons: {
    'dailygrind.workshops.BookingServiceTest': 'why-concurrency',
    'dailygrind.workshops.BookingServiceHiddenTest': 'why-concurrency',
    'dailygrind.workshops.SharedStateDesignTest': 'why-concurrency',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'BookingService',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'seats', type: 'List<String>', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'payments', type: 'PaymentGateway', isFinal: true },
          { visibility: '-', name: 'bookings', type: 'Map<String, Booking>', isFinal: true },
          { visibility: '-', name: 'nextNumber', type: 'int' },
          { visibility: '-', name: 'takingsCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'book', params: 'seat, customer', returns: 'Booking' },
          { visibility: '+', name: 'bookingFor', params: 'seat: String', returns: 'Optional<Booking>' },
          { visibility: '+', name: 'takingsCents', params: '', returns: 'long' },
        ],
      },
      {
        id: 'gateway',
        name: 'PaymentGateway',
        kind: 'interface',
        x: 56,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'charge', params: 'customer, amountCents, reference', returns: 'void', isAbstract: true }],
      },
      {
        id: 'booking',
        name: 'Booking',
        kind: 'record',
        x: 56,
        y: 20,
        fields: [
          { visibility: '+', name: 'reference', type: 'String' },
          { visibility: '+', name: 'seat', type: 'String' },
          { visibility: '+', name: 'customer', type: 'String' },
          { visibility: '+', name: 'priceCents', type: 'long' },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-payments', from: 'service', to: 'gateway', kind: 'association', navigable: true, label: 'payments', toMultiplicity: '1' },
      { id: 'r-bookings', from: 'service', to: 'booking', kind: 'association', navigable: true, label: 'bookings', toMultiplicity: '*' },
    ],
  },
};

export default whyConcurrencyBookingExercise;
