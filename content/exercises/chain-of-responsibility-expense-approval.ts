import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('chain-of-responsibility-expense-approval');

export const chainOfResponsibilityExpenseApprovalExercise: Exercise = {
  id: 'chain-of-responsibility-expense-approval',
  kind: 'kata',
  title: 'Build an expense approval chain',
  minutes: 12,
  openFirst: 'dailygrind/expenses/Approver.java',
  lessonId: 'chain-of-responsibility',
  brief: `Every Daily Grind expense needs approval, and who can approve it depends on the amount. \`Approver\` is the handler base class: an approver either answers in \`review\` or calls \`passOn\`, which rejects the expense when nobody is left. Build the chain:

- create \`ShiftLead\`, \`StoreManager\` and \`RegionalManager\` in \`dailygrind.expenses\`, each extending \`Approver\`;
- the shift lead approves up to $50 (5,000 cents), but never equipment; the store manager approves anything up to $500; the regional manager anything up to $5,000. Each limit includes its own amount;
- each answers with \`"Approved by the shift lead"\`, \`"Approved by the store manager"\` or \`"Approved by the regional manager"\`, and passes anything else on;
- make \`ApprovalChain.standard()\` link them in that order and return the shift lead. No approver may name another approver;
- leave \`Approver.java\`, \`Expense.java\` and \`Category.java\` as they are.

Use **Add class** in the file tree for each approver, then run the tests.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.expenses.Main',
  hints: [
    'Each approver is a small class: `public final class StoreManager extends Approver`, a `private static final long LIMIT_CENTS = 50_000;`, and an overridden `review(Expense expense)`.',
    'In `review`, answer when the expense is yours, for example `if (expense.amountCents() <= LIMIT_CENTS) return "Approved by the store manager";`, and otherwise `return passOn(expense);`. The shift lead also checks `expense.category() != Category.EQUIPMENT`.',
    'In `ApprovalChain.standard()`, create the head with `Approver head = new ShiftLead();`, link the rest with `head.then(new StoreManager()).then(new RegionalManager());`, and return `head`. Anything over $5,000 falls off the end, where `passOn` rejects it.',
  ],
  solutionNotes: `Each approver answers one question: is this expense mine? If not, it calls \`passOn\` and never asks who comes next. That is why no approver mentions another, and why \`ApprovalChain\` is the only place that knows the order: a new level, say an area manager between the store and the region, is one class plus one link.

The end of the chain is decided once, in \`Approver.passOn\`: an expense nobody can approve is rejected with its amount, instead of vanishing. The equipment rule shows a handler's freedom: the shift lead passes equipment on whatever it costs, and nothing else in the chain had to change for that.`,
  testLessons: {
    'dailygrind.expenses.ApprovalTest': 'chain-of-responsibility',
    'dailygrind.expenses.ApprovalHiddenTest': 'chain-of-responsibility',
    'dailygrind.expenses.ApproverDesignTest': 'chain-of-responsibility',
  },
  diagram: {
    classes: [
      {
        id: 'approver',
        name: 'Approver',
        kind: 'abstract',
        x: 26,
        y: 2,
        fields: [{ visibility: '-', name: 'next', type: 'Approver' }],
        methods: [
          { visibility: '+', name: 'then', params: 'next: Approver', returns: 'Approver' },
          { visibility: '+', name: 'review', params: 'expense: Expense', returns: 'String', isAbstract: true },
          { visibility: '#', name: 'passOn', params: 'expense: Expense', returns: 'String' },
        ],
      },
      { id: 'lead', name: 'ShiftLead', kind: 'class', x: 2, y: 22, fields: [], methods: [] },
      { id: 'store', name: 'StoreManager', kind: 'class', x: 26, y: 22, fields: [], methods: [] },
      { id: 'regional', name: 'RegionalManager', kind: 'class', x: 50, y: 22, fields: [], methods: [] },
      {
        id: 'chain',
        name: 'ApprovalChain',
        kind: 'class',
        x: 70,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'standard', params: '', returns: 'Approver', isStatic: true }],
      },
    ],
    relations: [
      { id: 'r-lead', from: 'lead', to: 'approver', kind: 'inheritance' },
      { id: 'r-store', from: 'store', to: 'approver', kind: 'inheritance' },
      { id: 'r-regional', from: 'regional', to: 'approver', kind: 'inheritance' },
      { id: 'builds', from: 'chain', to: 'approver', kind: 'dependency', label: 'links' },
    ],
  },
};

export default chainOfResponsibilityExpenseApprovalExercise;
