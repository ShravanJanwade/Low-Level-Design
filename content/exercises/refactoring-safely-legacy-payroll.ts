import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('refactoring-safely-legacy-payroll');

export const refactoringSafelyLegacyPayrollExercise: Exercise = {
  id: 'refactoring-safely-legacy-payroll',
  kind: 'refactor',
  title: 'Refactor legacy payroll with every test green',
  minutes: 15,
  openFirst: 'dailygrind/payroll/Payroll.java',
  lessonId: 'refactoring-safely',
  brief: `Daily Grind's pay rules are the oldest code in the café. \`Payroll.weeklyPayCents\` is one dense loop of bare numbers, and \`Payslip\` holds a pasted copy of it. Characterization tests already pin what both do today, including the odd rule that the weekend bonus stops after eight hours. Every test passes now, so keep it that way after each step:

- extract the rules into a new class, \`PayRules\`, with a no-argument constructor and a public method \`long weeklyPayCents(List<Shift> shifts)\`;
- inside it, give the numbers names (the hourly rate, the regular hours, the weekend bonus) and split the loop into small methods;
- make \`Payroll\` and \`Payslip\` delegate to \`PayRules\`, and delete the pasted copy;
- keep every public method's signature, and change no behavior, odd parts included.

Work in small steps, and run the tests after every one. If a step turns them red, undo it and take a smaller one.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.payroll.Main',
  hints: [
    'Start inside `Payroll`, with the tests green. Extract the body of the loop into a private method, `shiftPayCents(Shift shift)`, and run the tests. Then replace the bare numbers with named constants, such as `HOURLY_CENTS = 1500`, one at a time, running the tests after each.',
    'Create `PayRules` and move `weeklyPayCents` and its private helpers into it. Then make `Payroll.weeklyPayCents` return `rules.weeklyPayCents(shifts)`, using a `private final PayRules rules = new PayRules();` field, and run the tests again.',
    'Point `Payslip` at `PayRules` for the total, keep its own loop only to add up the hours, and delete its copy of the rules. Keep `Math.min(hours, REGULAR_HOURS)` for the weekend bonus: a characterization test pins that the bonus stops after eight hours.',
  ],
  solutionNotes: `The rules now live in one class, \`PayRules\`, with names that explain them: \`HOURLY_CENTS\`, \`REGULAR_HOURS\`, \`WEEKEND_BONUS_CENTS\`, and small methods for the base pay and the weekend bonus. \`Payroll\` and \`Payslip\` delegate to it, so the next pay rise is one constant in one file instead of two hunts through two loops.

The important part is what did not change: not one test. The public methods kept their signatures, and the odd weekend rule survived, written down this time in a comment and a constant. If the café decides the bonus should cover overtime too, that is a behavior change, made later, on its own, together with the characterization test that pins today's rule.`,
  testLessons: {
    'dailygrind.payroll.PayCharacterizationTest': 'refactoring-safely',
    'dailygrind.payroll.PayCharacterizationHiddenTest': 'refactoring-safely',
    'dailygrind.payroll.RefactoringDesignTest': 'refactoring-safely',
  },
  diagram: {
    classes: [
      {
        id: 'payroll',
        name: 'Payroll',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'rules', type: 'PayRules', isFinal: true }],
        methods: [{ visibility: '+', name: 'weeklyPayCents', params: 'shifts: List<Shift>', returns: 'long' }],
      },
      {
        id: 'payslip',
        name: 'Payslip',
        kind: 'class',
        x: 50,
        y: 2,
        fields: [{ visibility: '-', name: 'rules', type: 'PayRules', isFinal: true }],
        methods: [{ visibility: '+', name: 'summary', params: 'barista: String, shifts: List<Shift>', returns: 'String' }],
      },
      {
        id: 'rules',
        name: 'PayRules',
        kind: 'class',
        x: 20,
        y: 22,
        fields: [
          { visibility: '-', name: 'HOURLY_CENTS', type: 'long', isStatic: true, isFinal: true },
          { visibility: '-', name: 'REGULAR_HOURS', type: 'int', isStatic: true, isFinal: true },
          { visibility: '-', name: 'WEEKEND_BONUS_CENTS', type: 'long', isStatic: true, isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'weeklyPayCents', params: 'shifts: List<Shift>', returns: 'long' },
          { visibility: '-', name: 'basePayCents', params: 'hours: int', returns: 'long' },
          { visibility: '-', name: 'weekendBonusCents', params: 'shift: Shift', returns: 'long' },
        ],
      },
      {
        id: 'shift',
        name: 'Shift',
        kind: 'record',
        x: 76,
        y: 24,
        fields: [
          { visibility: '-', name: 'hours', type: 'int', isFinal: true },
          { visibility: '-', name: 'weekend', type: 'boolean', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-payroll', from: 'payroll', to: 'rules', kind: 'association', navigable: true, label: 'rules', toMultiplicity: '1' },
      { id: 'r-payslip', from: 'payslip', to: 'rules', kind: 'association', navigable: true, label: 'rules', toMultiplicity: '1' },
      { id: 'r-shift', from: 'rules', to: 'shift', kind: 'dependency', label: 'reads' },
    ],
  },
};

export default refactoringSafelyLegacyPayrollExercise;
