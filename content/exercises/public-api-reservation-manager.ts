import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('public-api-reservation-manager');

export const publicApiReservationManagerExercise: Exercise = {
  id: 'public-api-reservation-manager',
  kind: 'refactor',
  title: 'Redesign the ReservationManager API',
  minutes: 15,
  openFirst: 'dailygrind/reservations/ReservationManager.java',
  lessonId: 'public-api',
  brief: `Daily Grind's \`ReservationManager\` works, but its API is a minefield: \`process(name, size, time, cancel)\` books or cancels depending on a boolean and reports failure with \`false\`, \`get(name)\` returns null, \`check(time)\` quietly deletes earlier bookings, and \`getAll()\` hands out the internal map.

Implement the new API, whose methods are already declared:

- \`book(name, partySize, time)\`: a command; throws \`IllegalStateException\` if the name already has a booking or no table is free in that slot;
- \`cancel(name)\`: a command; throws \`IllegalArgumentException\` if there is no booking for that name;
- \`findByName(name)\`: a query returning \`Optional<Reservation>\`;
- \`freeTablesAt(time)\`: a query that changes nothing;
- \`reservations()\`: every booking, earliest first, in a list callers cannot change.

Then update \`Main\` and delete the four old methods. Each booking holds one table for its time slot.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.reservations.Main',
  hints: [
    'Start with the queries. `findByName` is `Optional.ofNullable(byName.get(name))`, and `freeTablesAt` is the number of tables minus the bookings in that slot, which the private `tablesTakenAt` already counts. Neither may change the map.',
    'Commands return void and throw when they cannot do their job. In `book`, create the `Reservation` first, so its own checks run, then throw `IllegalStateException` for a name that is already booked or a full slot; in `cancel`, throw `IllegalArgumentException` when `remove` returns null.',
    'For `reservations()`, stream the values, sort with `Comparator.comparing(Reservation::time).thenComparing(Reservation::name)`, and finish with `toList()`, which returns an unmodifiable list. Then rewrite `Main` with the new methods and delete `process`, `get`, `check` and `getAll`.',
  ],
  solutionNotes: `Each public method now does one thing, and its signature says which kind of thing. \`book\` and \`cancel\` are commands: they return nothing and throw when they cannot do their job, so a failure can never be silently ignored the way \`false\` could. \`findByName\`, \`freeTablesAt\` and \`reservations\` are queries: they answer without changing anything, and the hidden tests ask them twice to make sure.

Not finding a booking is a normal answer, so \`findByName\` returns an \`Optional\` instead of null. \`reservations()\` returns an unmodifiable list, so the map stays private. The design checks confirm the result: no boolean flags, no bare \`Reservation\` that might be null, commands that return void, and no map handed out.`,
  testLessons: {
    'dailygrind.reservations.ReservationApiTest': 'public-api',
    'dailygrind.reservations.ReservationApiHiddenTest': 'public-api',
    'dailygrind.reservations.ApiDesignTest': 'public-api',
  },
  diagram: {
    classes: [
      {
        id: 'manager',
        name: 'ReservationManager',
        kind: 'class',
        x: 3,
        y: 2,
        fields: [
          { visibility: '-', name: 'tables', type: 'int', isFinal: true },
          { visibility: '-', name: 'byName', type: 'Map<String, Reservation>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'book', params: 'name: String, partySize: int, time: LocalTime', returns: 'void' },
          { visibility: '+', name: 'cancel', params: 'name: String', returns: 'void' },
          { visibility: '+', name: 'findByName', params: 'name: String', returns: 'Optional<Reservation>' },
          { visibility: '+', name: 'freeTablesAt', params: 'time: LocalTime', returns: 'int' },
          { visibility: '+', name: 'reservations', params: '', returns: 'List<Reservation>' },
        ],
      },
      {
        id: 'reservation',
        name: 'Reservation',
        kind: 'record',
        x: 2,
        y: 26,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'partySize', type: 'int', isFinal: true },
          { visibility: '-', name: 'time', type: 'LocalTime', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [{ id: 'r-bookings', from: 'manager', to: 'reservation', kind: 'association', navigable: true, label: 'byName', toMultiplicity: '*' }],
  },
};

export default publicApiReservationManagerExercise;
