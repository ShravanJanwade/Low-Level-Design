import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('optimistic-pessimistic-seat-versions');

export const optimisticPessimisticSeatVersionsExercise: Exercise = {
  id: 'optimistic-pessimistic-seat-versions',
  kind: 'concurrency',
  title: 'Book seats optimistically, with versions',
  minutes: 15,
  openFirst: 'dailygrind/seating/ShowSeats.java',
  lessonId: 'optimistic-pessimistic',
  brief: `Daily Grind sells seats for its evening shows without locking anything. \`ShowSeats\` keeps the current \`Seats\`, an immutable seat map with a version number, in an \`AtomicReference\`. But it never checks a version: \`book\` ignores the version the customer saw, and \`bookChosen\` writes with a plain \`set\`, so a customer who takes a while to choose can wipe out a booking made in the meantime. Press Run to see Ana's pick erase Ben's seat.

Make \`ShowSeats\` optimistic:

- \`book(expectedVersion, seat, customer)\` books only if the seat map is still at \`expectedVersion\`; otherwise it throws \`StaleVersionException\` and changes nothing. A taken seat still throws \`SeatTakenException\`;
- \`bookChosen(customer, chooser)\` asks the chooser for a seat on the latest map and books it with \`compareAndSet\`. If another booking got in first, it reads the new map and asks the chooser again, until its booking lands;
- a sold-out show's exception from the chooser passes straight through;
- no booking ever waits for a lock, and no booking is ever lost.

\`Seats\`, \`SeatChooser\` and both exceptions are finished; change only \`ShowSeats\`, and keep its fields private and final. The tests tagged \`concurrency\` pause one customer in the middle of choosing and run 50 times.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.seating.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'In `book`, read the current map once into a local variable, `seen`. If `seen.version()` is not `expectedVersion`, throw `new StaleVersionException(expectedVersion, seen.version())` before changing anything. Then build `seen.with(seat, customer)`, which also rejects a taken seat.',
    'Never write with `set`. `current.compareAndSet(seen, next)` swaps in `next` only if the map is still the very object you read, and returns false if anyone booked in between. In `book`, a false result means the version moved on, so throw `StaleVersionException` there too.',
    'Wrap `bookChosen` in a `while (true)` loop: read `seen`, ask `chooser.choose(seen)` for a seat, build `seen.with(seat, customer)`, and return the seat if `compareAndSet(seen, next)` succeeds. On failure, loop: the chooser runs again on the fresh map, so it can pick a seat that is still free.',
  ],
  solutionNotes: `\`book\` is the check for a person's choice. The customer picked a seat while looking at one version of the map, so the booking is accepted only if the map is still at that version; anything else throws \`StaleVersionException\`, and the app shows the new map. The version check alone is not enough, because another booking could land between the check and the write, so the write is a \`compareAndSet\` from the map that was read, and a failed swap also throws.

\`bookChosen\` has no person to ask, so it retries. Each attempt reads the latest map, lets the chooser pick from it, and tries a \`compareAndSet\`; if another booking got in first, the next attempt starts from the fresh map, where the chooser can see Ben's seat and pick another one. Reusing the old pick, or writing with \`set\`, would put a stale map back and lose Ben's booking. Nothing is locked, so a customer who takes a long time to choose never holds anyone up.`,
  testLessons: {
    'dailygrind.seating.ShowSeatsTest': 'optimistic-pessimistic',
    'dailygrind.seating.ShowSeatsHiddenTest': 'optimistic-pessimistic',
    'dailygrind.seating.SeatsDesignTest': 'optimistic-pessimistic',
  },
  diagram: {
    classes: [
      {
        id: 'showSeats',
        name: 'ShowSeats',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'current', type: 'AtomicReference<Seats>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'current', params: '', returns: 'Seats' },
          { visibility: '+', name: 'book', params: 'expectedVersion, seat, customer', returns: 'Seats' },
          { visibility: '+', name: 'bookChosen', params: 'customer, chooser', returns: 'int' },
        ],
      },
      {
        id: 'seats',
        name: 'Seats',
        kind: 'record',
        x: 60,
        y: 2,
        fields: [
          { visibility: '-', name: 'version', type: 'long', isFinal: true },
          { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
          { visibility: '-', name: 'holders', type: 'Map<Integer, String>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'with', params: 'seat, customer', returns: 'Seats' },
          { visibility: '+', name: 'firstFree', params: '', returns: 'int' },
        ],
      },
      {
        id: 'chooser',
        name: 'SeatChooser',
        kind: 'interface',
        x: 2,
        y: 24,
        fields: [],
        methods: [{ visibility: '+', name: 'choose', params: 'seats: Seats', returns: 'int', isAbstract: true }],
      },
    ],
    relations: [
      { id: 'r-current', from: 'showSeats', to: 'seats', kind: 'association', navigable: true, label: 'current', toMultiplicity: '1' },
      { id: 'r-chooser', from: 'showSeats', to: 'chooser', kind: 'dependency', label: 'asks' },
    ],
  },
};

export default optimisticPessimisticSeatVersionsExercise;
