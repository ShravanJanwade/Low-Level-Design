import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('synchronized-bank-account');

export const synchronizedBankAccountExercise: Exercise = {
  id: 'synchronized-bank-account',
  kind: 'concurrency',
  title: 'Make BankAccount thread-safe',
  minutes: 15,
  openFirst: 'dailygrind/bank/BankAccount.java',
  lessonId: 'synchronized',
  brief: `Daily Grind's \`BankAccount\` takes deposits from four tills while the office pays suppliers, and nothing in it is synchronized. Deposits are lost, two withdrawals can both pass the balance check, and the statement list can drop lines. Press Run a few times and compare the balance with what was deposited.

Make \`BankAccount\` thread-safe:

- \`deposit\` and \`withdraw\` never lose an update, and \`withdraw\` checks and takes the money as one step, so the balance never goes below zero;
- every successful change adds exactly one statement line, and \`statement()\` returns a copy that matches the balance;
- \`balanceCents()\` and \`statement()\` take the same lock as the changes;
- the audit trail is slow: call \`audit.report(...)\` only after the lock is released, so other tills are not stuck behind it.

Guard the balance and the statement with one lock: \`synchronized\` on the account (methods or \`synchronized (this)\` blocks), or one private final lock object. Keep every field private. The tests tagged \`concurrency\` run 50 times, so a race that slips through once still fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.bank.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Mark `balanceCents()` and `statement()` `synchronized`. Reads need the lock too: it is what makes the other threads’ writes visible, and it stops a reader from seeing half of a change.',
    'In `deposit`, put the balance update and the `statement.add(...)` inside one `synchronized (this) { ... }` block. In `withdraw`, the balance check goes inside the same block as the update, so no other thread can change the balance in between.',
    'Build the statement line before the block, keep it in a local variable, and call `audit.report(line)` after the block ends. The lock is released at the closing brace, so a slow report no longer holds up the other tills.',
  ],
  solutionNotes: `One lock, the account itself, guards both the balance and the statement, because they must change together: a deposit that updated the balance but not yet the statement would let \`statement()\` disagree with \`balanceCents()\`. \`withdraw\` checks the balance and takes the money inside the same \`synchronized (this)\` block, so two withdrawals can never both pass the check for the last few cents.

The audit call is the reason for blocks instead of whole synchronized methods. The change happens under the lock, the line is kept in a local variable, and \`audit.report(line)\` runs after the closing brace, when the lock is already free. Reads are synchronized too: \`statement()\` copies the list under the lock, so the copy never shows half of a change, and \`balanceCents()\` sees every write made before the last unlock.`,
  testLessons: {
    'dailygrind.bank.BankAccountTest': 'synchronized',
    'dailygrind.bank.BankAccountHiddenTest': 'synchronized',
    'dailygrind.bank.AccountDesignTest': 'synchronized',
  },
  diagram: {
    classes: [
      {
        id: 'account',
        name: 'BankAccount',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'audit', type: 'AuditTrail', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
          { visibility: '-', name: 'statement', type: 'List<String>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'deposit', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'withdraw', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
          { visibility: '+', name: 'statement', params: '', returns: 'List<String>' },
        ],
      },
      {
        id: 'audit',
        name: 'AuditTrail',
        kind: 'interface',
        x: 46,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'report', params: 'change: String', returns: 'void', isAbstract: true }],
      },
      {
        id: 'funds',
        name: 'InsufficientFundsException',
        kind: 'class',
        x: 46,
        y: 18,
        fields: [],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-audit', from: 'account', to: 'audit', kind: 'association', navigable: true, label: 'audit', toMultiplicity: '1' },
      { id: 'r-throws', from: 'account', to: 'funds', kind: 'dependency', label: 'throws' },
    ],
  },
};

export default synchronizedBankAccountExercise;
