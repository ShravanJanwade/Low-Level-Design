import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('small-methods-flatten-pyramid');

export const smallMethodsFlattenPyramidExercise: Exercise = {
  id: 'small-methods-flatten-pyramid',
  kind: 'refactor',
  title: 'Flatten a nested if pyramid',
  minutes: 15,
  openFirst: 'dailygrind/refunds/RefundDesk.java',
  lessonId: 'small-methods',
  brief: `Daily Grind's \`RefundDesk.refund\` works, but it is a five-level pyramid: the refund itself sits at the bottom, and each refusal hangs off an \`else\` far below the check it answers. Refactor it without changing what it does:

- turn each check into a guard clause that returns as soon as it fails, so the refund ends the method at the left margin;
- extract the checks into small methods named for what they check, such as \`isTooOld(sale)\` or \`problemWith(sale, request)\`;
- keep the checks in the same order and every message exactly as it is.

The behavior tests pass now and must keep passing. The design checks read the compiled \`RefundDesk\` with javap, the disassembler in the Java Development Kit (JDK), and fail while any method nests its ifs more than 2 deep or spans more than 15 lines.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.refunds.Main',
  hints: [
    'Start at the outermost check. `if (sale != null) { ...everything... } else { return-the-refusal }` becomes `if (sale == null) { return "Refused: no sale with receipt " + request.receipt(); }`, and the rest of the method moves one level left. Run the tests after each check.',
    'Invert each condition carefully, and test the boundaries: the opposite of `age.compareTo(REFUND_WINDOW) <= 0` is `> 0`, and the opposite of `amount > 0 && amount <= total` is `amount <= 0 || amount > total`. Once a check returns, the `answer` variable is no longer needed.',
    'The flat method is still about 20 lines. Move the four checks after the lookup into `private Optional<String> problemWith(Sale sale, RefundRequest request)`, which returns the reason for a refusal or `Optional.empty()`, and give long conditions their own boolean methods, such as `isTooOld(sale)` and `needsManager(request)`.',
  ],
  solutionNotes: `\`refund\` now reads like a recipe: find the sale, ask what is wrong with the request, refuse if anything is, otherwise refund. Each check is a guard clause that returns on the line after its condition, so a reader never has to match an \`else\` to an \`if\` twenty lines away, and a new rule is one more guard rather than one more level.

The checks live in \`problemWith\`, and the longer conditions have names of their own: \`isTooOld\`, \`isWithinTotal\` and \`needsManager\` say what the comparisons only imply. The design checks confirm the shape on the compiled class: no method nests deeper than 2, and none spans more than 15 lines, while the unchanged behavior tests prove nothing else moved.`,
  testLessons: {
    'dailygrind.refunds.RefundDeskTest': 'small-methods',
    'dailygrind.refunds.RefundDeskHiddenTest': 'small-methods',
    'dailygrind.refunds.FlatMethodsDesignTest': 'small-methods',
  },
  diagram: {
    classes: [
      {
        id: 'desk',
        name: 'RefundDesk',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'sales', type: 'Map<String, Sale>', isFinal: true },
          { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'record', params: 'sale: Sale', returns: 'void' },
          { visibility: '+', name: 'refund', params: 'request: RefundRequest', returns: 'String' },
          { visibility: '-', name: 'problemWith', params: 'sale: Sale, request: RefundRequest', returns: 'Optional<String>' },
          { visibility: '-', name: 'isTooOld', params: 'sale: Sale', returns: 'boolean' },
        ],
      },
      {
        id: 'sale',
        name: 'Sale',
        kind: 'class',
        x: 2,
        y: 24,
        fields: [
          { visibility: '-', name: 'receipt', type: 'String', isFinal: true },
          { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'refunded', type: 'boolean' },
        ],
        methods: [
          { visibility: '+', name: 'isRefunded', params: '', returns: 'boolean' },
          { visibility: '+', name: 'markRefunded', params: '', returns: 'void' },
        ],
      },
      {
        id: 'request',
        name: 'RefundRequest',
        kind: 'record',
        x: 44,
        y: 24,
        fields: [
          { visibility: '-', name: 'receipt', type: 'String', isFinal: true },
          { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
          { visibility: '-', name: 'managerApproved', type: 'boolean', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-sales', from: 'desk', to: 'sale', kind: 'association', navigable: true, label: 'sales', toMultiplicity: '*', fromSide: 'bottom', toSide: 'right' },
      { id: 'r-request', from: 'desk', to: 'request', kind: 'dependency', label: 'refund()' },
    ],
  },
};

export default smallMethodsFlattenPyramidExercise;
