import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('testing-design-parking-fees');

export const testingDesignParkingFeesExercise: Exercise = {
  id: 'testing-design-parking-fees',
  kind: 'kata',
  title: 'Write tests for a parking-fee calculator',
  minutes: 15,
  openFirst: 'dailygrind/parking/ParkingFeeCalculatorTest.java',
  lessonId: 'testing-design',
  brief: `Daily Grind's customer car park charges by the stay, and its fee calculator has no tests. This time your job is the tests, not the code. Write them in \`ParkingFeeCalculatorTest\`, one behavior per test, so that they would catch any of these rules breaking:

- a stay of up to 60 minutes, exactly 60 included, is free;
- after that, each started hour costs 200 cents: 61 minutes costs 200, exactly 120 costs 200, and 121 costs 400;
- a stay never costs more than 1,000 cents;
- a negative stay throws \`IllegalArgumentException\`.

Get the calculator from \`ParkingFees.calculator()\` in every test, and give each test a \`@DisplayName\` that states its behavior. The visible checks run your tests against the real calculator, where every one must pass. The hidden checks run them against five broken calculators, each with one rule broken, and each broken one must make at least one of your tests fail. Leave \`ParkingFees.java\` and \`StandardParkingFees.java\` exactly as they are, because the checks rely on them.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.parking.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Start from the example test: arrange (get the calculator), act (one call to `feeCents`), assert (one expected value). Copy that shape for each rule in the brief, and give each test a `@DisplayName` that states the rule, such as "a stay of exactly one hour is still free".',
    'Test the boundaries, not only the middle of each rule: exactly 60 minutes and 61 minutes, exactly 120 and 121. Bugs gather at the edges, and two of the broken calculators differ from the real one only there.',
    'For the cap, pick a stay long enough that the hourly price would pass 1,000 cents, such as 8 hours. For the negative stay, use `assertThrows(IllegalArgumentException.class, () -> calculator.feeCents(Duration.ofMinutes(-5)))`.',
  ],
  solutionNotes: `Seven small tests cover the rules, and most of them sit on a boundary: 30 and 60 minutes are free, 61 costs 200, exactly 120 still costs 200, 121 costs 400, 8 hours hits the 1,000-cent cap, and a negative stay throws. Each test arranges, acts once and asserts one thing, and its display name says which rule failed when it goes red.

The hidden checks are mutation testing done by hand: each broken calculator is a mutant with one rule changed, and a good suite makes every mutant fail at least one test. They can swap calculators only because your tests talk to the \`ParkingFeeCalculator\` interface through \`ParkingFees.calculator()\`, which is a seam. Tests that wrote \`new StandardParkingFees()\` could check only that one class.`,
  testLessons: {
    'dailygrind.parking.SuiteCheckTest': 'testing-design',
    'dailygrind.parking.MutationCheckTest': 'testing-design',
    'dailygrind.parking.TestDesignCheckTest': 'testing-design',
  },
  diagram: {
    classes: [
      {
        id: 'tests',
        name: 'ParkingFeeCalculatorTest',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '~', name: 'shortStayIsFree', params: '', returns: 'void' },
          { visibility: '~', name: 'oneHourIsFree', params: '', returns: 'void' },
        ],
      },
      {
        id: 'fees',
        name: 'ParkingFees',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [],
        methods: [{ visibility: '+', name: 'calculator', params: '', returns: 'ParkingFeeCalculator', isStatic: true }],
      },
      {
        id: 'calculator',
        name: 'ParkingFeeCalculator',
        kind: 'interface',
        x: 50,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'feeCents', params: 'stay: Duration', returns: 'long', isAbstract: true }],
      },
      {
        id: 'standard',
        name: 'StandardParkingFees',
        kind: 'class',
        x: 50,
        y: 22,
        fields: [],
        methods: [{ visibility: '+', name: 'feeCents', params: 'stay: Duration', returns: 'long' }],
      },
    ],
    relations: [
      { id: 'r-tests-fees', from: 'tests', to: 'fees', kind: 'dependency', label: 'calculator()' },
      { id: 'r-tests-calculator', from: 'tests', to: 'calculator', kind: 'dependency', label: 'feeCents(...)' },
      { id: 'r-standard', from: 'standard', to: 'calculator', kind: 'realization' },
      { id: 'r-fees-standard', from: 'fees', to: 'standard', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default testingDesignParkingFeesExercise;
