import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('sealed-payment-result');

export const sealedPaymentResultExercise: Exercise = {
  id: 'sealed-payment-result',
  kind: 'refactor',
  title: 'Model PaymentResult as a sealed hierarchy',
  minutes: 15,
  openFirst: 'dailygrind/terminal/PaymentResult.java',
  lessonId: 'sealed-pattern-matching',
  brief: `Daily Grind's card terminal returns a \`PaymentResult\` with a status string and a nullable field for every outcome. Model it as a sealed hierarchy instead:

- make \`PaymentResult\` a \`sealed interface\` that permits exactly \`Approved\`, \`Declined\` and \`Pending\`, with the methods \`long amountCents()\` and \`boolean canBrew()\`;
- write three records that implement it: \`Approved(long amountCents, String receiptId)\`, \`Declined(long amountCents, String reason)\` and \`Pending(long amountCents, String reference)\`, each with its own \`canBrew()\`;
- in each compact constructor, reject a negative amount with \`IllegalArgumentException\` and a null text component with \`Objects.requireNonNull\`;
- make \`CardTerminal\` return the records, and make \`Receipts\` tell them apart with \`instanceof\` patterns instead of status strings.

The behavior tests already pass. Keep them green while the design checks turn green.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.terminal.Main',
  hints: [
    'Start with the records. `public record Approved(long amountCents, String receiptId) implements PaymentResult { ... }` gets an `amountCents()` accessor for free, and that accessor implements the interface method.',
    'Change `PaymentResult` to `public sealed interface PaymentResult permits Approved, Declined, Pending` with `long amountCents();` and `boolean canBrew();`, then replace each `new PaymentResult(...)` in `CardTerminal` with the matching record.',
    'In `Receipts`, replace each status check with a type pattern, such as `if (result instanceof Declined declined) { return "Declined: " + declined.reason(); }`, and end the method with `throw new IllegalStateException(...)`.',
  ],
  solutionNotes: `The sealed interface turns "one of three outcomes" into something the compiler knows. Each record holds only its own data, so an approval can no longer lack a receipt id or carry a decline reason, and the compact constructors reject bad values at the door.

\`canBrew()\` lives on each record, so a fourth outcome would not compile until it answers. \`Receipts\` uses \`instanceof\` patterns; Java 17 does not check that chain for missing cases, so it ends with a throw. With Java 21 you would write a pattern \`switch\` with no default and let the compiler check it.`,
  testLessons: {
    'dailygrind.terminal.PaymentResultTest': 'sealed-pattern-matching',
    'dailygrind.terminal.PaymentResultHiddenTest': 'sealed-pattern-matching',
    'dailygrind.terminal.PaymentResultDesignTest': 'sealed-pattern-matching',
  },
  diagram: {
    classes: [
      {
        id: 'result',
        name: 'PaymentResult',
        kind: 'interface',
        x: 30,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'amountCents', params: '', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'canBrew', params: '', returns: 'boolean', isAbstract: true },
        ],
      },
      {
        id: 'approved',
        name: 'Approved',
        kind: 'record',
        x: 2,
        y: 24,
        fields: [
          { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'receiptId', type: 'String', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'canBrew', params: '', returns: 'boolean' }],
      },
      {
        id: 'declined',
        name: 'Declined',
        kind: 'record',
        x: 30,
        y: 24,
        fields: [
          { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'reason', type: 'String', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'canBrew', params: '', returns: 'boolean' }],
      },
      {
        id: 'pending',
        name: 'Pending',
        kind: 'record',
        x: 58,
        y: 24,
        fields: [
          { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'reference', type: 'String', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'canBrew', params: '', returns: 'boolean' }],
      },
    ],
    relations: [
      { id: 'r-approved', from: 'approved', to: 'result', kind: 'realization' },
      { id: 'r-declined', from: 'declined', to: 'result', kind: 'realization' },
      { id: 'r-pending', from: 'pending', to: 'result', kind: 'realization' },
    ],
  },
};

export default sealedPaymentResultExercise;
