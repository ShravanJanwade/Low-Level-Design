import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('design-by-contract-account');

export const designByContractAccountExercise: Exercise = {
  id: 'design-by-contract-account',
  kind: 'kata',
  title: 'Add invariant checks to Account',
  minutes: 20,
  openFirst: 'dailygrind/accounts/Account.java',
  lessonId: 'design-by-contract',
  brief: `Offices order Daily Grind catering on account and pay at the end of the month. \`Account\` does the arithmetic and nothing else: a company can run past its credit limit, overpay into a negative balance, or close while it still owes money. Give it a contract.

The invariant: the company has a name, the amount owed is between 0 and the limit, and a closed account owes nothing.

- implement the private \`checkInvariant()\`: throw \`IllegalStateException\` when any of the three rules is broken;
- add preconditions to the constructor and to \`charge\`, \`pay\`, \`changeLimit\` and \`close\`. Throw \`IllegalArgumentException\` for a bad value: a blank name, a negative limit, an amount of zero or less, a charge over the credit left, a payment over what is owed, or a limit below what is owed. Throw \`IllegalStateException\` for a call at the wrong time: any change to a closed account, or closing while money is owed;
- check before you change anything, so a refused call leaves the account exactly as it was;
- call \`checkInvariant()\` at the end of the constructor and of every method that changes the account.

Keep the field names \`owedCents\`, \`limitCents\` and \`closed\`: the design checks break an account on purpose, through those fields, to see whether your invariant check notices.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.accounts.Main',
  hints: [
    'Start with `checkInvariant()`: three `if` statements, one per rule, each throwing `IllegalStateException` with a message that names the broken rule. Call it as the last line of the constructor and of the four methods that change the account.',
    'Most methods share two preconditions, so write two small private helpers: `requireOpen()` throws `IllegalStateException` for a closed account, and `requirePositive(long cents)` throws `IllegalArgumentException` for zero or less. Call them in the first lines of each method.',
    'Then add the checks that need the current numbers: `charge` refuses more than `availableCents()`, `pay` refuses more than `owedCents`, `changeLimit` refuses a limit below `owedCents`, and `close` refuses while `owedCents > 0`. Every check goes before the line that changes a field.',
  ],
  solutionNotes: `Each method now opens with its preconditions and changes the account only after every check passes, so a refused call leaves nothing half done. Bad values are \`IllegalArgumentException\`; calls at the wrong time, such as anything on a closed account, are \`IllegalStateException\`. The caller can tell from the exception which side of the contract it broke.

\`checkInvariant()\` is the safety net. With complete preconditions it never fires today, but if someone later adds a \`refund\` method and forgets a check, the invariant check fails at once, in that method, instead of letting a negative balance reach the monthly invoice. The design checks proved the net works by breaking an account through reflection.`,
  testLessons: {
    'dailygrind.accounts.AccountTest': 'design-by-contract',
    'dailygrind.accounts.AccountHiddenTest': 'design-by-contract',
    'dailygrind.accounts.AccountContractDesignTest': 'design-by-contract',
  },
  diagram: {
    classes: [
      {
        id: 'account',
        name: 'Account',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'company', type: 'String', isFinal: true },
          { visibility: '-', name: 'limitCents', type: 'long' },
          { visibility: '-', name: 'owedCents', type: 'long' },
          { visibility: '-', name: 'closed', type: 'boolean' },
        ],
        methods: [
          { visibility: '+', name: 'charge', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'pay', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'changeLimit', params: 'newLimitCents: long', returns: 'void' },
          { visibility: '+', name: 'close', params: '', returns: 'void' },
          { visibility: '+', name: 'availableCents', params: '', returns: 'long' },
          { visibility: '-', name: 'checkInvariant', params: '', returns: 'void' },
        ],
      },
    ],
    relations: [],
  },
};

export default designByContractAccountExercise;
