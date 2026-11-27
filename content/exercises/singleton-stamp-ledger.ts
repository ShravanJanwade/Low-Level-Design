import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('singleton-stamp-ledger');

export const singletonStampLedgerExercise: Exercise = {
  id: 'singleton-stamp-ledger',
  kind: 'concurrency',
  title: 'Make the stamp ledger safe for tills that start together',
  minutes: 15,
  openFirst: 'dailygrind/loyalty/StampLedger.java',
  lessonId: 'singleton',
  brief: `Daily Grind's \`StampLedger\` records loyalty stamps, and there must be exactly one: a stamp written to a second ledger is lost. The ledger loads the saved stamp cards the first time a till asks for it, which takes a moment. When the register and the kiosk ask at the same moment, \`getInstance()\` can build two ledgers.

- make \`getInstance()\` safe when many threads call it at once, so exactly one ledger is ever built;
- keep it lazy: the slow load runs only when a till first asks for the ledger;
- use a \`synchronized\` method, the holder idiom or an enum, and keep \`getInstance()\`, \`addStamp\` and \`stamps\` working as they do now.

The concurrency tests start 16 tills together, 50 times over, and fail if the tills ever get two different ledgers or lose a stamp.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  repeatRuns: bundle.meta.repeat?.runs,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.loyalty.Main',
  hints: [
    'Find the two lines that race: the `if (instance == null)` check and the assignment under it. Two tills can both pass the check before either one assigns, so both build a ledger.',
    'The quickest fix is one word: declare `public static synchronized StampLedger getInstance()`. Only one till at a time can be inside the method, so the second one finds the ledger already built.',
    'To avoid a lock on every call, use the holder idiom: add `private static final class Holder { private static final StampLedger INSTANCE = new StampLedger(); }`, return `Holder.INSTANCE` from `getInstance()`, and delete the old `instance` field. Java runs that initializer once, on first use, and makes other threads wait for it.',
  ],
  solutionNotes: `The starter's \`getInstance()\` is a check-then-act race: the null check and the assignment are two steps, and the slow load makes the gap between them wide. Sixteen tills released together all see null, and most of them build a ledger of their own, so their stamps land in ledgers nobody reads again.

The solution uses the holder idiom. The ledger lives in a \`static final\` field of a nested \`Holder\` class, and Java initializes a class exactly once, on first use, while other threads wait. So the ledger is still built lazily, by the first \`getInstance()\` call, and every later call just reads a final field with no lock. A \`synchronized\` method or an enum with one constant passes the same tests; double-checked locking does too, but only with \`volatile\` on the field.

Notice what the tests had to do: clear the static field by reflection before each run, so every run starts from a morning with no ledger. That is the testing cost of a singleton, and it is why the lesson prefers one instance created at startup and passed to the tills that need it.`,
  testLessons: {
    'dailygrind.loyalty.StampLedgerTest': 'singleton',
    'dailygrind.loyalty.StampLedgerHiddenTest': 'singleton',
    'dailygrind.loyalty.StampLedgerDesignTest': 'singleton',
  },
  diagram: {
    classes: [
      {
        id: 'ledger',
        name: 'StampLedger',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'stamps', type: 'Map<String, Integer>', isFinal: true }],
        methods: [
          { visibility: '-', name: 'StampLedger', params: '', returns: '' },
          { visibility: '+', name: 'getInstance', params: '', returns: 'StampLedger', isStatic: true },
          { visibility: '+', name: 'addStamp', params: 'customer: String', returns: 'void' },
          { visibility: '+', name: 'stamps', params: 'customer: String', returns: 'int' },
        ],
      },
      {
        id: 'holder',
        name: 'Holder',
        kind: 'class',
        x: 50,
        y: 4,
        fields: [{ visibility: '-', name: 'INSTANCE', type: 'StampLedger', isStatic: true, isFinal: true }],
        methods: [],
      },
    ],
    relations: [{ id: 'holds', from: 'holder', to: 'ledger', kind: 'association', navigable: true, label: 'INSTANCE', toMultiplicity: '1' }],
  },
};

export default singletonStampLedgerExercise;
