import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('classes-objects-bank-account');

export const classesObjectsBankAccountExercise: Exercise = {
  id: 'classes-objects-bank-account',
  kind: 'kata',
  title: 'Model a bank account',
  minutes: 15,
  openFirst: 'dailygrind/bank/BankAccount.java',
  lessonId: 'classes-objects',
  brief: `Daily Grind keeps its takings in a bank account, and the café's software needs a \`BankAccount\` class. Finish it:

- \`BankAccount(String owner, long openingCents)\` refuses a negative opening balance with an \`IllegalArgumentException\`, and a missing owner with \`Objects.requireNonNull\`;
- \`BankAccount(String owner)\` opens at 0 cents by chaining to the other constructor with \`this(...)\`;
- \`deposit(long cents)\` adds money, and \`withdraw(long cents)\` takes it out;
- both refuse amounts of 0 or less, and \`withdraw\` refuses more than the balance. Each refusal throws an \`IllegalArgumentException\` and leaves the balance unchanged.

One field in the starter is \`static\`. Run the tests, and the failures will show you why that is a bug.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.bank.Main',
  hints: [
    "Run the tests and read the one named \"two accounts keep separate balances\". Why would opening Maya's account change the café's balance?",
    '`balanceCents` is `static`, so every account shares one balance. Make it a plain instance field, `private long balanceCents;`, then write the short constructor as `this(owner, 0);`.',
    'Start `deposit` and `withdraw` with a guard clause: `if (cents <= 0)`, throw an `IllegalArgumentException`. In `withdraw`, also throw when `cents > balanceCents`, before you change the balance.',
  ],
  solutionNotes: `The starter's \`static long balanceCents\` was the trap: every \`BankAccount\` object shared one balance, so opening a second account overwrote the first. As an instance field, each account carries its own.

The short constructor is one line, \`this(owner, 0)\`, so the checks in the full constructor run for every account. \`deposit\` and \`withdraw\` share a private \`requirePositive\` guard, and \`withdraw\` checks the balance before it changes anything, so a refused withdrawal leaves the account exactly as it was. Lesson 1.11 replaces the \`IllegalArgumentException\` for insufficient funds with a custom exception.`,
  testLessons: {
    'dailygrind.bank.BankAccountTest': 'classes-objects',
    'dailygrind.bank.BankAccountHiddenTest': 'classes-objects',
    'dailygrind.bank.BankAccountDesignTest': 'classes-objects',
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
          { visibility: '-', name: 'owner', type: 'String', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'BankAccount', params: 'owner: String, openingCents: long', returns: '' },
          { visibility: '+', name: 'BankAccount', params: 'owner: String', returns: '' },
          { visibility: '+', name: 'deposit', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'withdraw', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
          { visibility: '+', name: 'owner', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [],
  },
};

export default classesObjectsBankAccountExercise;
