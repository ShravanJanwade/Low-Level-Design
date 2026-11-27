import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('atomics-cas-order-numbers');

export const atomicsCasOrderNumbersExercise: Exercise = {
  id: 'atomics-cas-order-numbers',
  kind: 'concurrency',
  title: 'Hand out pickup numbers without a lock',
  minutes: 15,
  openFirst: 'dailygrind/orders/OrderNumbers.java',
  lessonId: 'atomics-cas',
  brief: `Daily Grind's pickup screen calls orders by number: #1, #2, #3, starting again at #1 every morning. \`OrderNumbers\` hands the numbers out to every till. It is correct, but \`next()\` is \`synchronized\`, so a till whose thread stalls inside it holds up every other till until it wakes. Press Run: the numbers are right. The waiting is what the tests catch.

Make \`OrderNumbers\` lock-free:

- \`next()\` returns today's next number: 1 for the first order of the day, then 2, 3 and so on, with no number handed out twice or skipped, however many tills ask at once;
- the first order on a new day, by the injected \`Clock\`, is number 1 again;
- a till that stalls halfway through \`next()\` never holds up the others, and when it wakes it takes the next free number, never one already handed out;
- no method is \`synchronized\`, no field is a lock, and every field is private and final.

Keep the date and the last number together in one immutable record inside an \`AtomicReference\`, and swap it with \`compareAndSet\`. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Replace the two mutable fields with `private final AtomicReference<Day> current`, where `Day` is a small private record holding a date and the last number handed out on it. Create the first one in the constructor, with today\'s date and 0.',
    'In `next()`, loop: read `current.get()`, ask the clock for today\'s date, and build the next `Day`: the same date with the number plus one, or today with 1 when the date has changed. Then call `current.compareAndSet(seen, next)`; if it returns false, another till got in first, so go round again.',
    '`compareAndSet` compares references with `==`, so pass the very object `get()` returned, never a copy. The loop can also be written as `current.updateAndGet(seen -> seen.next(LocalDate.now(clock)))`, which retries for you; that is why the function you pass must have no side effects.',
  ],
  solutionNotes: `\`OrderNumbers\` keeps today's date and the last number in one immutable \`Day\` record, held by an \`AtomicReference\`. Both values change together in a single \`compareAndSet\`, so no till can ever see a new date with an old number, or the other way round.

\`next()\` reads the current \`Day\`, asks the clock for today's date and builds the next \`Day\`. The \`compareAndSet\` succeeds only if no other till swapped in a new \`Day\` since this one looked; if one did, nothing is written and the loop reads again.

No till holds anything while it works, so a till that stalls halfway can never make another one wait. When it wakes, its first \`compareAndSet\` fails, and the retry takes the next free number.`,
  testLessons: {
    'dailygrind.orders.OrderNumbersTest': 'atomics-cas',
    'dailygrind.orders.OrderNumbersHiddenTest': 'atomics-cas',
    'dailygrind.orders.NumbersDesignTest': 'atomics-cas',
  },
  diagram: {
    classes: [
      {
        id: 'numbers',
        name: 'OrderNumbers',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
          { visibility: '-', name: 'current', type: 'AtomicReference<Day>', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'next', params: '', returns: 'OrderNumber' }],
      },
      {
        id: 'day',
        name: 'Day',
        kind: 'record',
        x: 50,
        y: 2,
        fields: [
          { visibility: '-', name: 'date', type: 'LocalDate', isFinal: true },
          { visibility: '-', name: 'last', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '~', name: 'next', params: 'today: LocalDate', returns: 'Day' }],
      },
      {
        id: 'number',
        name: 'OrderNumber',
        kind: 'record',
        x: 2,
        y: 22,
        fields: [
          { visibility: '-', name: 'day', type: 'LocalDate', isFinal: true },
          { visibility: '-', name: 'number', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'toString', params: '', returns: 'String' }],
      },
    ],
    relations: [
      { id: 'r-current', from: 'numbers', to: 'day', kind: 'association', navigable: true, label: 'current', toMultiplicity: '1' },
      { id: 'r-creates', from: 'numbers', to: 'number', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default atomicsCasOrderNumbersExercise;
