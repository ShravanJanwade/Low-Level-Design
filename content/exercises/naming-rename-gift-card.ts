import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('naming-rename-gift-card');

export const namingRenameGiftCardExercise: Exercise = {
  id: 'naming-rename-gift-card',
  kind: 'refactor',
  title: 'Rename a cryptic class until its tests read like sentences',
  minutes: 15,
  openFirst: 'dailygrind/giftcards/GcData.java',
  lessonId: 'naming',
  brief: `Daily Grind sells gift cards, and the class behind them works, but nobody can read it: \`GcData\` with fields \`c\`, \`b\` and \`n\`, and methods \`add\`, \`sub\` and \`chk\`. The tests are already written in the café's own words. Rename the code until it speaks the same language:

- rename the class \`GcData\` to \`GiftCard\`: use Rename on \`GcData.java\` in the file tree, which renames the class and its constructor inside the file, then update \`Main\`, which still uses the old name;
- rename the fields \`c\`, \`b\` and \`n\` to \`code\`, \`balanceCents\` and \`paymentCount\`;
- rename \`add\` to \`topUp\`, \`sub\` to \`pay\` and \`chk\` to \`canCover\`, and the getters \`getC\`, \`getB\` and \`getN\` to \`code()\`, \`balanceCents()\` and \`paymentCount()\`;
- replace both bare \`50_000\` literals with one constant, \`MAX_BALANCE_CENTS\`;
- update \`Main\`, and give the parameters names that say what they hold, such as \`cents\` instead of \`amt\`.

Change no behavior: every rule and every exception stays exactly as it is. Rewriting the cryptic exception messages and Javadoc is a welcome extra.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.giftcards.Main',
  hints: [
    'Start with the class. Rename `GcData.java` to `GiftCard` from the file tree (the pencil next to the file): that renames the class and its constructor inside the file. Then update `Main`, which still says `GcData`. The tests find the class by name, so they start running as soon as it compiles.',
    'Rename one member at a time and keep the code compiling: a field (`b` becomes `balanceCents`), then every line that uses it. In an integrated development environment (IDE), the rename refactoring does all the uses for you; here, search for each old name.',
    'Add `static final long MAX_BALANCE_CENTS = 50_000;` at the top of the class and use it in both checks. Then run the design checks: they list any old field or method name that is still there.',
  ],
  solutionNotes: `Nothing about the behavior changed, yet the class now explains itself: \`card.pay(450)\`, \`card.canCover(3_000)\` and \`card.balanceCents()\` read like the sentences in the tests' display names. The two bare \`50_000\` literals became one named constant, \`MAX_BALANCE_CENTS\`, so the rule is stated once and the next person to change it edits one line.

The solution also gives the repeated "more than zero" check a name, \`requirePositive\`, and rewrites the exception messages so a failure says what went wrong. Names that reveal intent, one word per idea (the card *pays*, it does not *sub*), and no abbreviations: that is the whole exercise.`,
  testLessons: {
    'dailygrind.giftcards.GiftCardTest': 'naming',
    'dailygrind.giftcards.GiftCardHiddenTest': 'naming',
    'dailygrind.giftcards.NamingDesignTest': 'naming',
  },
  diagram: {
    classes: [
      {
        id: 'gift-card',
        name: 'GiftCard',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '~', name: 'MAX_BALANCE_CENTS', type: 'long', isStatic: true, isFinal: true },
          { visibility: '-', name: 'code', type: 'String', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
          { visibility: '-', name: 'paymentCount', type: 'int' },
        ],
        methods: [
          { visibility: '+', name: 'topUp', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'pay', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'canCover', params: 'cents: long', returns: 'boolean' },
          { visibility: '+', name: 'code', params: '', returns: 'String' },
          { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
          { visibility: '+', name: 'paymentCount', params: '', returns: 'int' },
        ],
      },
      {
        id: 'main',
        name: 'Main',
        kind: 'class',
        x: 44,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'main', params: 'args: String[]', returns: 'void', isStatic: true }],
      },
    ],
    relations: [{ id: 'r-main-card', from: 'main', to: 'gift-card', kind: 'dependency', label: 'creates and pays' }],
  },
};

export default namingRenameGiftCardExercise;
